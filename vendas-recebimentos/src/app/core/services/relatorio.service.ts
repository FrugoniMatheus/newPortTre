import { Injectable } from '@angular/core';

import { RecebimentoSituacao } from '../enums/recebimento-situacao.enum';
import { VendaStatus } from '../enums/venda-status.enum';
import { DatabaseService } from './database.service';

export interface ContaReceberItem {
  cliente: string;
  vendaId: number;
  valor: number;
  data: string;
  situacao: RecebimentoSituacao;
}

export interface VendaNaoConcluidaItem {
  id: number;
  cliente: string;
  dataVenda: string;
  valorTotal: number;
  status: VendaStatus;
}

export interface VendasMesResult {
  quantidadeVendas: number;
  valorTotal: number;
}

export interface ValoresPendentesResult {
  totalPendente: number;
  totalRecebido: number;
  saldoAberto: number;
}

export interface ProdutoFaltanteItem {
  id: number;
  nome: string;
  quantidadeEstoque: number;
  estoqueMinimo: number;
  quantidadeReposicao: number;
}

export interface ProdutoProximoFimItem {
  id: number;
  nome: string;
  quantidadeEstoque: number;
  estoqueMinimo: number;
}

interface ContaReceberRow {
  cliente_nome: string;
  venda_id: number;
  valor: number;
  data_venda: string;
  situacao: string;
}

interface VendaNaoConcluidaRow {
  id: number;
  cliente_nome: string;
  data_venda: string;
  valor_total: number;
  status: string;
}

interface VendasMesRow {
  quantidade_vendas: number;
  valor_total: number | null;
}

interface ValoresPendentesRow {
  total: number | null;
}

interface ProdutoRow {
  id: number;
  nome: string;
  quantidade_estoque: number;
  estoque_minimo: number;
}

@Injectable({
  providedIn: 'root',
})
export class RelatorioService {
  constructor(private readonly databaseService: DatabaseService) {}

  async getContasReceber(
    situacao?: RecebimentoSituacao
  ): Promise<ContaReceberItem[]> {
    const rows = await this.databaseService.select<ContaReceberRow>(
      `SELECT c.nome AS cliente_nome, v.id AS venda_id, r.valor, v.data_venda, r.situacao
       FROM recebimentos r
       INNER JOIN vendas v ON v.id = r.venda_id
       INNER JOIN clientes c ON c.id = v.cliente_id
       WHERE (? IS NULL OR r.situacao = ?)
       ORDER BY v.data_venda DESC`,
      [situacao ?? null, situacao ?? null]
    );

    return rows.map((row) => ({
      cliente: row.cliente_nome,
      vendaId: row.venda_id,
      valor: Number(row.valor),
      data: row.data_venda,
      situacao: row.situacao as RecebimentoSituacao,
    }));
  }

  async getVendasNaoConcluidas(): Promise<VendaNaoConcluidaItem[]> {
    const rows = await this.databaseService.select<VendaNaoConcluidaRow>(
      `SELECT v.id, c.nome AS cliente_nome, v.data_venda, v.valor_total, v.status
       FROM vendas v
       INNER JOIN clientes c ON c.id = v.cliente_id
       WHERE v.status IN (?, ?)
       ORDER BY v.data_venda DESC`,
      [VendaStatus.ABERTA, VendaStatus.CANCELADA]
    );

    return rows.map((row) => ({
      id: row.id,
      cliente: row.cliente_nome,
      dataVenda: row.data_venda,
      valorTotal: Number(row.valor_total),
      status: row.status as VendaStatus,
    }));
  }

  async getVendasMes(mes: number, ano: number): Promise<VendasMesResult> {
    const mesFormatado = String(mes).padStart(2, '0');
    const anoFormatado = String(ano);

    const rows = await this.databaseService.select<VendasMesRow>(
      `SELECT COUNT(*) AS quantidade_vendas, SUM(valor_total) AS valor_total
       FROM vendas
       WHERE status = ?
       AND strftime('%m', data_venda) = ?
       AND strftime('%Y', data_venda) = ?`,
      [VendaStatus.CONCLUIDA, mesFormatado, anoFormatado]
    );

    const row = rows[0];

    return {
      quantidadeVendas: Number(row?.quantidade_vendas ?? 0),
      valorTotal: Number(row?.valor_total ?? 0),
    };
  }

  async getValoresPendentes(): Promise<ValoresPendentesResult> {
    const [pendenteRows, recebidoRows] = await Promise.all([
      this.databaseService.select<ValoresPendentesRow>(
        `SELECT SUM(valor) AS total
         FROM recebimentos
         WHERE situacao = ?`,
        [RecebimentoSituacao.PENDENTE]
      ),
      this.databaseService.select<ValoresPendentesRow>(
        `SELECT SUM(valor) AS total
         FROM recebimentos
         WHERE situacao = ?`,
        [RecebimentoSituacao.RECEBIDO]
      ),
    ]);

    const totalPendente = Number(pendenteRows[0]?.total ?? 0);
    const totalRecebido = Number(recebidoRows[0]?.total ?? 0);

    return {
      totalPendente,
      totalRecebido,
      saldoAberto: totalPendente,
    };
  }

  async getProdutosFaltantes(): Promise<ProdutoFaltanteItem[]> {
    const rows = await this.databaseService.select<ProdutoRow>(
      `SELECT id, nome, quantidade_estoque, estoque_minimo
       FROM produtos
       WHERE situacao = 'ATIVO'
       AND quantidade_estoque < estoque_minimo
       ORDER BY quantidade_estoque ASC`
    );

    return rows.map((row) => ({
      id: row.id,
      nome: row.nome,
      quantidadeEstoque: Number(row.quantidade_estoque),
      estoqueMinimo: Number(row.estoque_minimo),
      quantidadeReposicao:
        Number(row.estoque_minimo) - Number(row.quantidade_estoque),
    }));
  }

  async getProdutosProximosFim(): Promise<ProdutoProximoFimItem[]> {
    const rows = await this.databaseService.select<ProdutoRow>(
      `SELECT id, nome, quantidade_estoque, estoque_minimo
       FROM produtos
       WHERE situacao = 'ATIVO'
       AND quantidade_estoque <= estoque_minimo + 5
       ORDER BY quantidade_estoque ASC`
    );

    return rows.map((row) => ({
      id: row.id,
      nome: row.nome,
      quantidadeEstoque: Number(row.quantidade_estoque),
      estoqueMinimo: Number(row.estoque_minimo),
    }));
  }
}
