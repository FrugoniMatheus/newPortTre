import { Injectable } from '@angular/core';

import { formatarDataHoraAtual } from '../../shared/utils/date.util';
import { VendaStatus } from '../enums/venda-status.enum';
import { ItemVenda } from '../models/item-venda.model';
import { Venda } from '../models/venda.model';
import { DatabaseService } from './database.service';
import { ProdutoService } from './produto.service';
import { RecebimentoService } from './recebimento.service';

interface VendaRow {
  id: number;
  cliente_id: number;
  usuario_id: number;
  data_venda: string;
  valor_total: number;
  status: string;
  cliente_nome?: string;
}

interface ItemVendaRow {
  id: number;
  venda_id: number;
  produto_id: number;
  quantidade: number;
  valor_unitario: number;
  subtotal: number;
  produto_nome?: string;
}

@Injectable({
  providedIn: 'root',
})
export class VendaService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly produtoService: ProdutoService,
    private readonly recebimentoService: RecebimentoService
  ) {}

  async getAll(): Promise<Venda[]> {
    const rows = await this.databaseService.select<VendaRow>(
      `SELECT v.id, v.cliente_id, v.usuario_id, v.data_venda, v.valor_total, v.status,
              c.nome AS cliente_nome
       FROM vendas v
       INNER JOIN clientes c ON c.id = v.cliente_id
       ORDER BY v.data_venda DESC`
    );

    return rows.map((row) => this.mapVendaRow(row));
  }

  async getById(id: number): Promise<Venda | null> {
    const rows = await this.databaseService.select<VendaRow>(
      `SELECT v.id, v.cliente_id, v.usuario_id, v.data_venda, v.valor_total, v.status,
              c.nome AS cliente_nome
       FROM vendas v
       INNER JOIN clientes c ON c.id = v.cliente_id
       WHERE v.id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return null;
    }

    const venda = this.mapVendaRow(rows[0]);
    venda.itens = await this.getItensByVendaId(id);
    return venda;
  }

  async criar(clienteId: number, usuarioId: number): Promise<number> {
    return this.databaseService.runSql(
      `INSERT INTO vendas (cliente_id, usuario_id, data_venda, valor_total, status)
       VALUES (?, ?, ?, ?, ?)`,
      [clienteId, usuarioId, formatarDataHoraAtual(), 0, VendaStatus.ABERTA]
    );
  }

  async adicionarItem(
    vendaId: number,
    produtoId: number,
    quantidade: number
  ): Promise<void> {
    const venda = await this.getById(vendaId);
    if (!venda || venda.status !== VendaStatus.ABERTA) {
      throw new Error('Venda não está aberta para alteração.');
    }

    const produto = await this.produtoService.getById(produtoId);
    if (!produto) {
      throw new Error('Produto não encontrado.');
    }

    if (quantidade <= 0) {
      throw new Error('Quantidade deve ser maior que zero.');
    }

    if (quantidade > produto.quantidadeEstoque) {
      throw new Error('Estoque insuficiente para este produto.');
    }

    const subtotal = quantidade * produto.valor;

    await this.databaseService.runSql(
      `INSERT INTO itens_venda (venda_id, produto_id, quantidade, valor_unitario, subtotal)
       VALUES (?, ?, ?, ?, ?)`,
      [vendaId, produtoId, quantidade, produto.valor, subtotal]
    );

    await this.recalcularTotal(vendaId);
  }

  async removerItem(itemId: number): Promise<void> {
    const item = await this.getItemById(itemId);
    if (!item?.vendaId) {
      throw new Error('Item não encontrado.');
    }

    const venda = await this.getById(item.vendaId);
    if (!venda || venda.status !== VendaStatus.ABERTA) {
      throw new Error('Venda não está aberta para alteração.');
    }

    await this.databaseService.executeSql(
      `DELETE FROM itens_venda WHERE id = ?`,
      [itemId]
    );

    await this.recalcularTotal(item.vendaId);
  }

  async alterarQuantidade(itemId: number, quantidade: number): Promise<void> {
    const item = await this.getItemById(itemId);
    if (!item?.vendaId) {
      throw new Error('Item não encontrado.');
    }

    const venda = await this.getById(item.vendaId);
    if (!venda || venda.status !== VendaStatus.ABERTA) {
      throw new Error('Venda não está aberta para alteração.');
    }

    if (quantidade <= 0) {
      throw new Error('Quantidade deve ser maior que zero.');
    }

    const produto = await this.produtoService.getById(item.produtoId);
    if (!produto) {
      throw new Error('Produto não encontrado.');
    }

    if (quantidade > produto.quantidadeEstoque) {
      throw new Error('Estoque insuficiente para este produto.');
    }

    const subtotal = quantidade * item.valorUnitario;

    await this.databaseService.executeSql(
      `UPDATE itens_venda SET quantidade = ?, subtotal = ? WHERE id = ?`,
      [quantidade, subtotal, itemId]
    );

    await this.recalcularTotal(item.vendaId);
  }

  async concluir(vendaId: number): Promise<void> {
    const venda = await this.getById(vendaId);
    if (!venda || venda.status !== VendaStatus.ABERTA) {
      throw new Error('Apenas vendas abertas podem ser concluídas.');
    }

    if (!venda.itens || venda.itens.length === 0) {
      throw new Error('A venda deve possuir pelo menos um item.');
    }

    for (const item of venda.itens) {
      const produto = await this.produtoService.getById(item.produtoId);
      if (!produto || item.quantidade > produto.quantidadeEstoque) {
        throw new Error(`Estoque insuficiente para o produto ${produto?.nome ?? item.produtoId}.`);
      }
    }

    for (const item of venda.itens) {
      await this.databaseService.executeSql(
        `UPDATE produtos
         SET quantidade_estoque = quantidade_estoque - ?
         WHERE id = ?`,
        [item.quantidade, item.produtoId]
      );
    }

    await this.databaseService.executeSql(
      `UPDATE vendas SET status = ? WHERE id = ?`,
      [VendaStatus.CONCLUIDA, vendaId]
    );

    await this.recebimentoService.criarPendente(vendaId, venda.valorTotal);
  }

  async cancelar(vendaId: number): Promise<void> {
    const venda = await this.getById(vendaId);
    if (!venda) {
      throw new Error('Venda não encontrada.');
    }

    if (venda.status === VendaStatus.CANCELADA) {
      throw new Error('Venda já está cancelada.');
    }

    if (venda.status === VendaStatus.CONCLUIDA && venda.itens) {
      for (const item of venda.itens) {
        await this.databaseService.executeSql(
          `UPDATE produtos
           SET quantidade_estoque = quantidade_estoque + ?
           WHERE id = ?`,
          [item.quantidade, item.produtoId]
        );
      }

      await this.recebimentoService.cancelarPorVenda(vendaId);
    }

    await this.databaseService.executeSql(
      `UPDATE vendas SET status = ? WHERE id = ?`,
      [VendaStatus.CANCELADA, vendaId]
    );
  }

  calcularTotal(itens: ItemVenda[]): number {
    return itens.reduce((total, item) => total + item.subtotal, 0);
  }

  private async getItensByVendaId(vendaId: number): Promise<ItemVenda[]> {
    const rows = await this.databaseService.select<ItemVendaRow>(
      `SELECT i.id, i.venda_id, i.produto_id, i.quantidade, i.valor_unitario, i.subtotal,
              p.nome AS produto_nome
       FROM itens_venda i
       INNER JOIN produtos p ON p.id = i.produto_id
       WHERE i.venda_id = ?
       ORDER BY i.id`,
      [vendaId]
    );

    return rows.map((row) => this.mapItemRow(row));
  }

  private async getItemById(itemId: number): Promise<ItemVenda | null> {
    const rows = await this.databaseService.select<ItemVendaRow>(
      `SELECT id, venda_id, produto_id, quantidade, valor_unitario, subtotal
       FROM itens_venda
       WHERE id = ?`,
      [itemId]
    );

    if (rows.length === 0) {
      return null;
    }

    return this.mapItemRow(rows[0]);
  }

  private async recalcularTotal(vendaId: number): Promise<void> {
    const itens = await this.getItensByVendaId(vendaId);
    const total = this.calcularTotal(itens);

    await this.databaseService.executeSql(
      `UPDATE vendas SET valor_total = ? WHERE id = ?`,
      [total, vendaId]
    );
  }

  private mapVendaRow(row: VendaRow): Venda {
    return {
      id: row.id,
      clienteId: row.cliente_id,
      usuarioId: row.usuario_id,
      dataVenda: row.data_venda,
      valorTotal: Number(row.valor_total),
      status: row.status as VendaStatus,
      cliente: row.cliente_nome
        ? { nome: row.cliente_nome } as Venda['cliente']
        : undefined,
    };
  }

  private mapItemRow(row: ItemVendaRow): ItemVenda {
    return {
      id: row.id,
      vendaId: row.venda_id,
      produtoId: row.produto_id,
      quantidade: Number(row.quantidade),
      valorUnitario: Number(row.valor_unitario),
      subtotal: Number(row.subtotal),
      produto: row.produto_nome
        ? { nome: row.produto_nome } as ItemVenda['produto']
        : undefined,
    };
  }
}
