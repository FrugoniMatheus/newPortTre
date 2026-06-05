import { Injectable } from '@angular/core';

import { SituacaoRegistro } from '../enums/situacao-registro.enum';
import { Cliente } from '../models/cliente.model';
import { DatabaseService } from './database.service';

interface ClienteRow {
  id: number;
  nome: string;
  cpf_cnpj: string | null;
  telefone: string;
  email: string | null;
  endereco: string | null;
  situacao: string;
}

@Injectable({
  providedIn: 'root',
})
export class ClienteService {
  constructor(private readonly databaseService: DatabaseService) {}

  async getAll(): Promise<Cliente[]> {
    const rows = await this.databaseService.select<ClienteRow>(
      `SELECT id, nome, cpf_cnpj, telefone, email, endereco, situacao
       FROM clientes
       ORDER BY nome COLLATE NOCASE`
    );

    return rows.map((row) => this.mapRow(row));
  }

  async getById(id: number): Promise<Cliente | null> {
    const rows = await this.databaseService.select<ClienteRow>(
      `SELECT id, nome, cpf_cnpj, telefone, email, endereco, situacao
       FROM clientes
       WHERE id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return null;
    }

    return this.mapRow(rows[0]);
  }

  async getAtivos(): Promise<Cliente[]> {
    const rows = await this.databaseService.select<ClienteRow>(
      `SELECT id, nome, cpf_cnpj, telefone, email, endereco, situacao
       FROM clientes
       WHERE situacao = ?
       ORDER BY nome COLLATE NOCASE`,
      [SituacaoRegistro.ATIVO]
    );

    return rows.map((row) => this.mapRow(row));
  }

  async search(nome: string): Promise<Cliente[]> {
    const termo = nome.trim();
    if (!termo) {
      return this.getAll();
    }

    const rows = await this.databaseService.select<ClienteRow>(
      `SELECT id, nome, cpf_cnpj, telefone, email, endereco, situacao
       FROM clientes
       WHERE nome LIKE ?
       ORDER BY nome COLLATE NOCASE`,
      [`%${termo}%`]
    );

    return rows.map((row) => this.mapRow(row));
  }

  async insert(cliente: Cliente): Promise<number> {
    return this.databaseService.runSql(
      `INSERT INTO clientes (nome, cpf_cnpj, telefone, email, endereco, situacao)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        cliente.nome,
        cliente.cpfCnpj ?? null,
        cliente.telefone,
        cliente.email ?? null,
        cliente.endereco ?? null,
        cliente.situacao,
      ]
    );
  }

  async update(cliente: Cliente): Promise<void> {
    if (!cliente.id) {
      throw new Error('ID do cliente é obrigatório para atualização.');
    }

    await this.databaseService.executeSql(
      `UPDATE clientes
       SET nome = ?, cpf_cnpj = ?, telefone = ?, email = ?, endereco = ?, situacao = ?
       WHERE id = ?`,
      [
        cliente.nome,
        cliente.cpfCnpj ?? null,
        cliente.telefone,
        cliente.email ?? null,
        cliente.endereco ?? null,
        cliente.situacao,
        cliente.id,
      ]
    );
  }

  async inativar(id: number): Promise<void> {
    await this.databaseService.executeSql(
      `UPDATE clientes SET situacao = ? WHERE id = ?`,
      [SituacaoRegistro.INATIVO, id]
    );
  }

  private mapRow(row: ClienteRow): Cliente {
    return {
      id: row.id,
      nome: row.nome,
      cpfCnpj: row.cpf_cnpj ?? undefined,
      telefone: row.telefone,
      email: row.email ?? undefined,
      endereco: row.endereco ?? undefined,
      situacao: row.situacao as SituacaoRegistro,
    };
  }
}
