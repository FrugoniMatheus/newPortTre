import { Injectable } from '@angular/core';

import { SituacaoRegistro } from '../enums/situacao-registro.enum';
import { Usuario } from '../models/usuario.model';
import { DatabaseService } from './database.service';

interface UsuarioRow {
  id: number;
  nome: string;
  usuario: string;
  senha: string;
  situacao: string;
}

@Injectable({
  providedIn: 'root',
})
export class UsuarioService {
  constructor(private readonly databaseService: DatabaseService) {}

  async getAll(): Promise<Usuario[]> {
    const rows = await this.databaseService.select<UsuarioRow>(
      `SELECT id, nome, usuario, senha, situacao
       FROM usuarios
       ORDER BY nome COLLATE NOCASE`
    );

    return rows.map((row) => this.mapRow(row));
  }

  async getById(id: number): Promise<Usuario | null> {
    const rows = await this.databaseService.select<UsuarioRow>(
      `SELECT id, nome, usuario, senha, situacao
       FROM usuarios
       WHERE id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return null;
    }

    return this.mapRow(rows[0]);
  }

  async search(nome: string): Promise<Usuario[]> {
    const termo = nome.trim();
    if (!termo) {
      return this.getAll();
    }

    const rows = await this.databaseService.select<UsuarioRow>(
      `SELECT id, nome, usuario, senha, situacao
       FROM usuarios
       WHERE nome LIKE ?
       ORDER BY nome COLLATE NOCASE`,
      [`%${termo}%`]
    );

    return rows.map((row) => this.mapRow(row));
  }

  async insert(usuario: Usuario): Promise<number> {
    return this.databaseService.runSql(
      `INSERT INTO usuarios (nome, usuario, senha, situacao)
       VALUES (?, ?, ?, ?)`,
      [usuario.nome, usuario.usuario, usuario.senha, usuario.situacao]
    );
  }

  async update(usuario: Usuario): Promise<void> {
    if (!usuario.id) {
      throw new Error('ID do usuário é obrigatório para atualização.');
    }

    await this.databaseService.executeSql(
      `UPDATE usuarios
       SET nome = ?, usuario = ?, senha = ?, situacao = ?
       WHERE id = ?`,
      [
        usuario.nome,
        usuario.usuario,
        usuario.senha,
        usuario.situacao,
        usuario.id,
      ]
    );
  }

  async inativar(id: number): Promise<void> {
    await this.databaseService.executeSql(
      `UPDATE usuarios SET situacao = ? WHERE id = ?`,
      [SituacaoRegistro.INATIVO, id]
    );
  }

  private mapRow(row: UsuarioRow): Usuario {
    return {
      id: row.id,
      nome: row.nome,
      usuario: row.usuario,
      senha: row.senha,
      situacao: row.situacao as SituacaoRegistro,
    };
  }
}
