import { Injectable } from '@angular/core';

import { SituacaoRegistro } from '../enums/situacao-registro.enum';
import { DatabaseService } from './database.service';

const ADMIN_NOME = 'Administrador';
const ADMIN_USUARIO = 'admin';
const ADMIN_SENHA = 'admin';

@Injectable({
  providedIn: 'root',
})
export class InitService {
  constructor(private readonly databaseService: DatabaseService) {}

  async initializeApp(): Promise<void> {
    try {
      await this.databaseService.initializeDatabase();
      await this.seedAdminUser();
    } catch (error) {
      console.error('Erro na inicialização do aplicativo:', error);
      throw error;
    }
  }

  private async seedAdminUser(): Promise<void> {
    const result = await this.databaseService.select<{ total: number }>(
      'SELECT COUNT(*) AS total FROM usuarios'
    );

    const total = Number(result[0]?.total ?? 0);
    if (total > 0) {
      return;
    }

    await this.databaseService.executeSql(
      `INSERT INTO usuarios (nome, usuario, senha, situacao)
       VALUES (?, ?, ?, ?)`,
      [ADMIN_NOME, ADMIN_USUARIO, ADMIN_SENHA, SituacaoRegistro.ATIVO]
    );
  }
}
