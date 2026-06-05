import { Injectable } from '@angular/core';

import { formatarDataHoraAtual } from '../../shared/utils/date.util';
import { FormaPagamento } from '../enums/forma-pagamento.enum';
import { RecebimentoSituacao } from '../enums/recebimento-situacao.enum';
import { SituacaoRegistro } from '../enums/situacao-registro.enum';
import { VendaStatus } from '../enums/venda-status.enum';
import { Recebimento } from '../models/recebimento.model';
import { DatabaseService } from './database.service';

export interface RecebimentoFiltro {
  situacao?: RecebimentoSituacao;
}

interface RecebimentoRow {
  id: number;
  venda_id: number;
  valor: number;
  forma_pagamento: string | null;
  situacao: string;
  data_recebimento: string | null;
  venda_status?: string;
  data_venda?: string;
  cliente_id?: number;
  cliente_nome?: string;
}

@Injectable({
  providedIn: 'root',
})
export class RecebimentoService {
  constructor(private readonly databaseService: DatabaseService) {}

  async criarPendente(vendaId: number, valor: number): Promise<number> {
    return this.databaseService.runSql(
      `INSERT INTO recebimentos (venda_id, valor, situacao)
       VALUES (?, ?, ?)`,
      [vendaId, valor, RecebimentoSituacao.PENDENTE]
    );
  }

  async cancelarPorVenda(vendaId: number): Promise<void> {
    await this.databaseService.executeSql(
      `UPDATE recebimentos SET situacao = ? WHERE venda_id = ?`,
      [RecebimentoSituacao.CANCELADO, vendaId]
    );
  }

  async getAll(filtro?: RecebimentoFiltro): Promise<Recebimento[]> {
    const situacao = filtro?.situacao ?? null;

    const rows = await this.databaseService.select<RecebimentoRow>(
      `SELECT r.id, r.venda_id, r.valor, r.forma_pagamento, r.situacao, r.data_recebimento,
              v.status AS venda_status, v.data_venda,
              c.id AS cliente_id, c.nome AS cliente_nome
       FROM recebimentos r
       INNER JOIN vendas v ON v.id = r.venda_id
       INNER JOIN clientes c ON c.id = v.cliente_id
       WHERE (? IS NULL OR r.situacao = ?)
       ORDER BY r.id DESC`,
      [situacao, situacao]
    );

    return rows.map((row) => this.mapRow(row));
  }

  async getById(id: number): Promise<Recebimento | null> {
    const rows = await this.databaseService.select<RecebimentoRow>(
      `SELECT r.id, r.venda_id, r.valor, r.forma_pagamento, r.situacao, r.data_recebimento,
              v.status AS venda_status, v.data_venda,
              c.id AS cliente_id, c.nome AS cliente_nome
       FROM recebimentos r
       INNER JOIN vendas v ON v.id = r.venda_id
       INNER JOIN clientes c ON c.id = v.cliente_id
       WHERE r.id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return null;
    }

    return this.mapRow(rows[0]);
  }

  async getByVendaId(vendaId: number): Promise<Recebimento | null> {
    const rows = await this.databaseService.select<RecebimentoRow>(
      `SELECT r.id, r.venda_id, r.valor, r.forma_pagamento, r.situacao, r.data_recebimento,
              v.status AS venda_status, v.data_venda,
              c.id AS cliente_id, c.nome AS cliente_nome
       FROM recebimentos r
       INNER JOIN vendas v ON v.id = r.venda_id
       INNER JOIN clientes c ON c.id = v.cliente_id
       WHERE r.venda_id = ?`,
      [vendaId]
    );

    if (rows.length === 0) {
      return null;
    }

    return this.mapRow(rows[0]);
  }

  async registrarRecebimento(
    id: number,
    formaPagamento: FormaPagamento
  ): Promise<void> {
    const recebimento = await this.getById(id);

    if (!recebimento) {
      throw new Error('Recebimento não encontrado.');
    }

    if (recebimento.situacao !== RecebimentoSituacao.PENDENTE) {
      throw new Error('Apenas recebimentos pendentes podem ser registrados.');
    }

    await this.databaseService.executeSql(
      `UPDATE recebimentos
       SET forma_pagamento = ?, situacao = ?, data_recebimento = ?
       WHERE id = ?`,
      [
        formaPagamento,
        RecebimentoSituacao.RECEBIDO,
        formatarDataHoraAtual(),
        id,
      ]
    );
  }

  async alterarFormaPagamento(
    id: number,
    formaPagamento: FormaPagamento
  ): Promise<void> {
    const recebimento = await this.getById(id);

    if (!recebimento) {
      throw new Error('Recebimento não encontrado.');
    }

    if (recebimento.situacao === RecebimentoSituacao.CANCELADO) {
      throw new Error('Não é possível alterar um recebimento cancelado.');
    }

    await this.databaseService.executeSql(
      `UPDATE recebimentos SET forma_pagamento = ? WHERE id = ?`,
      [formaPagamento, id]
    );
  }

  async podeExcluir(id: number): Promise<boolean> {
    const recebimento = await this.getById(id);

    if (!recebimento?.venda?.status) {
      return false;
    }

    const status = recebimento.venda.status;

    return (
      status === VendaStatus.CANCELADA || status === VendaStatus.ABERTA
    );
  }

  async excluir(id: number): Promise<void> {
    const podeExcluir = await this.podeExcluir(id);

    if (!podeExcluir) {
      throw new Error(
        'Exclusão permitida apenas quando a venda estiver cancelada ou reaberta.'
      );
    }

    await this.databaseService.executeSql(
      `DELETE FROM recebimentos WHERE id = ?`,
      [id]
    );
  }

  private mapRow(row: RecebimentoRow): Recebimento {
    return {
      id: row.id,
      vendaId: row.venda_id,
      valor: Number(row.valor),
      formaPagamento: row.forma_pagamento
        ? (row.forma_pagamento as FormaPagamento)
        : undefined,
      situacao: row.situacao as Recebimento['situacao'],
      dataRecebimento: row.data_recebimento ?? undefined,
      venda: {
        id: row.venda_id,
        clienteId: row.cliente_id ?? 0,
        usuarioId: 0,
        dataVenda: row.data_venda ?? '',
        valorTotal: Number(row.valor),
        status: (row.venda_status ?? '') as VendaStatus,
      },
      cliente: row.cliente_nome
        ? {
            id: row.cliente_id,
            nome: row.cliente_nome,
            telefone: '',
            situacao: SituacaoRegistro.ATIVO,
          }
        : undefined,
    };
  }
}
