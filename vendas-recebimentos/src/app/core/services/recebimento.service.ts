import { Injectable } from '@angular/core';

import { RecebimentoSituacao } from '../enums/recebimento-situacao.enum';
import { Recebimento } from '../models/recebimento.model';
import { DatabaseService } from './database.service';

interface RecebimentoRow {
  id: number;
  venda_id: number;
  valor: number;
  forma_pagamento: string | null;
  situacao: string;
  data_recebimento: string | null;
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

  async getByVendaId(vendaId: number): Promise<Recebimento | null> {
    const rows = await this.databaseService.select<RecebimentoRow>(
      `SELECT id, venda_id, valor, forma_pagamento, situacao, data_recebimento
       FROM recebimentos
       WHERE venda_id = ?`,
      [vendaId]
    );

    if (rows.length === 0) {
      return null;
    }

    return this.mapRow(rows[0]);
  }

  private mapRow(row: RecebimentoRow): Recebimento {
    return {
      id: row.id,
      vendaId: row.venda_id,
      valor: Number(row.valor),
      situacao: row.situacao as Recebimento['situacao'],
      dataRecebimento: row.data_recebimento ?? undefined,
    };
  }
}
