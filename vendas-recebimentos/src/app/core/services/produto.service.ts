import { Injectable } from '@angular/core';

import { SituacaoRegistro } from '../enums/situacao-registro.enum';
import { Produto } from '../models/produto.model';
import { DatabaseService } from './database.service';

interface ProdutoRow {
  id: number;
  codigo: string | null;
  nome: string;
  descricao: string | null;
  valor: number;
  quantidade_estoque: number;
  estoque_minimo: number;
  situacao: string;
}

@Injectable({
  providedIn: 'root',
})
export class ProdutoService {
  constructor(private readonly databaseService: DatabaseService) {}

  async getAll(): Promise<Produto[]> {
    const rows = await this.databaseService.select<ProdutoRow>(
      `SELECT id, codigo, nome, descricao, valor, quantidade_estoque, estoque_minimo, situacao
       FROM produtos
       ORDER BY nome COLLATE NOCASE`
    );

    return rows.map((row) => this.mapRow(row));
  }

  async getById(id: number): Promise<Produto | null> {
    const rows = await this.databaseService.select<ProdutoRow>(
      `SELECT id, codigo, nome, descricao, valor, quantidade_estoque, estoque_minimo, situacao
       FROM produtos
       WHERE id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return null;
    }

    return this.mapRow(rows[0]);
  }

  async getAtivos(): Promise<Produto[]> {
    const rows = await this.databaseService.select<ProdutoRow>(
      `SELECT id, codigo, nome, descricao, valor, quantidade_estoque, estoque_minimo, situacao
       FROM produtos
       WHERE situacao = ?
       ORDER BY nome COLLATE NOCASE`,
      [SituacaoRegistro.ATIVO]
    );

    return rows.map((row) => this.mapRow(row));
  }

  async search(nome: string): Promise<Produto[]> {
    const termo = nome.trim();
    if (!termo) {
      return this.getAll();
    }

    const rows = await this.databaseService.select<ProdutoRow>(
      `SELECT id, codigo, nome, descricao, valor, quantidade_estoque, estoque_minimo, situacao
       FROM produtos
       WHERE nome LIKE ?
       ORDER BY nome COLLATE NOCASE`,
      [`%${termo}%`]
    );

    return rows.map((row) => this.mapRow(row));
  }

  async insert(produto: Produto): Promise<number> {
    return this.databaseService.runSql(
      `INSERT INTO produtos (
         codigo, nome, descricao, valor, quantidade_estoque, estoque_minimo, situacao
       ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        produto.codigo ?? null,
        produto.nome,
        produto.descricao ?? null,
        produto.valor,
        produto.quantidadeEstoque,
        produto.estoqueMinimo,
        produto.situacao,
      ]
    );
  }

  async update(produto: Produto): Promise<void> {
    if (!produto.id) {
      throw new Error('ID do produto é obrigatório para atualização.');
    }

    await this.databaseService.executeSql(
      `UPDATE produtos
       SET codigo = ?, nome = ?, descricao = ?, valor = ?,
           quantidade_estoque = ?, estoque_minimo = ?, situacao = ?
       WHERE id = ?`,
      [
        produto.codigo ?? null,
        produto.nome,
        produto.descricao ?? null,
        produto.valor,
        produto.quantidadeEstoque,
        produto.estoqueMinimo,
        produto.situacao,
        produto.id,
      ]
    );
  }

  async inativar(id: number): Promise<void> {
    await this.databaseService.executeSql(
      `UPDATE produtos SET situacao = ? WHERE id = ?`,
      [SituacaoRegistro.INATIVO, id]
    );
  }

  private mapRow(row: ProdutoRow): Produto {
    return {
      id: row.id,
      codigo: row.codigo ?? undefined,
      nome: row.nome,
      descricao: row.descricao ?? undefined,
      valor: Number(row.valor),
      quantidadeEstoque: Number(row.quantidade_estoque),
      estoqueMinimo: Number(row.estoque_minimo),
      situacao: row.situacao as SituacaoRegistro,
    };
  }
}
