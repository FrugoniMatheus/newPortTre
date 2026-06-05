import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { NavController } from '@ionic/angular/standalone';
import { BehaviorSubject } from 'rxjs';

import { SESSION_STORAGE_KEY } from '../constants/session.constants';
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

interface SessionUsuario {
  id: number;
  nome: string;
  usuario: string;
  situacao: SituacaoRegistro;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly usuarioSubject = new BehaviorSubject<Usuario | null>(null);

  readonly usuario$ = this.usuarioSubject.asObservable();

  constructor(
    private readonly databaseService: DatabaseService,
    private readonly router: Router,
    private readonly navController: NavController
  ) {
    this.restoreSession();
  }

  async login(usuario: string, senha: string): Promise<boolean> {
    this.clearSession();

    const rows = await this.databaseService.select<UsuarioRow>(
      `SELECT id, nome, usuario, senha, situacao
       FROM usuarios
       WHERE usuario = ? AND senha = ? AND situacao = ?`,
      [usuario.trim(), senha, SituacaoRegistro.ATIVO]
    );

    if (rows.length === 0) {
      return false;
    }

    const row = rows[0];
    const usuarioLogado: Usuario = {
      id: row.id,
      nome: row.nome,
      usuario: row.usuario,
      senha: row.senha,
      situacao: row.situacao as SituacaoRegistro,
    };

    this.setUsuarioLogado(usuarioLogado);
    this.saveSession(usuarioLogado);
    return true;
  }

  async logout(): Promise<void> {
    this.clearSession();
    await this.navController.navigateRoot('/login');
  }

  isAuthenticated(): boolean {
    return this.usuarioSubject.value !== null;
  }

  getUsuarioLogado(): Usuario | null {
    return this.usuarioSubject.value;
  }

  async validateSession(): Promise<boolean> {
    const usuario = this.getUsuarioLogado();

    if (!usuario?.id) {
      return false;
    }

    const rows = await this.databaseService.select<{ id: number }>(
      `SELECT id FROM usuarios WHERE id = ? AND situacao = ?`,
      [usuario.id, SituacaoRegistro.ATIVO]
    );

    return rows.length > 0;
  }

  private clearSession(): void {
    this.setUsuarioLogado(null);
    localStorage.removeItem(SESSION_STORAGE_KEY);
  }

  private setUsuarioLogado(usuario: Usuario | null): void {
    this.usuarioSubject.next(usuario);
  }

  private saveSession(usuario: Usuario): void {
    if (!usuario.id) {
      return;
    }

    const session: SessionUsuario = {
      id: usuario.id,
      nome: usuario.nome,
      usuario: usuario.usuario,
      situacao: usuario.situacao,
    };

    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  }

  private restoreSession(): void {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) {
      return;
    }

    try {
      const session = JSON.parse(raw) as SessionUsuario;
      this.setUsuarioLogado({
        id: session.id,
        nome: session.nome,
        usuario: session.usuario,
        senha: '',
        situacao: session.situacao,
      });
    } catch {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  }
}
