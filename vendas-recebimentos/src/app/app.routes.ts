import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';
import { loginGuard } from './core/guards/login.guard';

const placeholder = () =>
  import('./pages/placeholder/placeholder.page').then((m) => m.PlaceholderPage);

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },

  // ── Autenticação ──────────────────────────────────────────────
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login.page').then((m) => m.LoginPage),
    canActivate: [loginGuard],
  },

  // ── Menu Principal ────────────────────────────────────────────
  {
    path: 'home',
    loadComponent: () =>
      import('./pages/home/home.page').then((m) => m.HomePage),
    canActivate: [authGuard],
  },

  // ── Usuários ──────────────────────────────────────────────────
  {
    path: 'usuarios/novo',
    loadComponent: () =>
      import('./pages/usuarios/usuario-form/usuario-form.page').then(
        (m) => m.UsuarioFormPage
      ),
    canActivate: [authGuard],
  },
  {
    path: 'usuarios/:id',
    loadComponent: () =>
      import('./pages/usuarios/usuario-form/usuario-form.page').then(
        (m) => m.UsuarioFormPage
      ),
    canActivate: [authGuard],
  },
  {
    path: 'usuarios',
    loadComponent: () =>
      import('./pages/usuarios/usuario-list/usuario-list.page').then(
        (m) => m.UsuarioListPage
      ),
    canActivate: [authGuard],
  },

  // ── Clientes ──────────────────────────────────────────────────
  {
    path: 'clientes/novo',
    loadComponent: () =>
      import('./pages/clientes/cliente-form/cliente-form.page').then(
        (m) => m.ClienteFormPage
      ),
    canActivate: [authGuard],
  },
  {
    path: 'clientes/:id',
    loadComponent: () =>
      import('./pages/clientes/cliente-form/cliente-form.page').then(
        (m) => m.ClienteFormPage
      ),
    canActivate: [authGuard],
  },
  {
    path: 'clientes',
    loadComponent: () =>
      import('./pages/clientes/cliente-list/cliente-list.page').then(
        (m) => m.ClienteListPage
      ),
    canActivate: [authGuard],
  },

  // ── Produtos ──────────────────────────────────────────────────
  {
    path: 'produtos/novo',
    loadComponent: () =>
      import('./pages/produtos/produto-form/produto-form.page').then(
        (m) => m.ProdutoFormPage
      ),
    canActivate: [authGuard],
  },
  {
    path: 'produtos/:id',
    loadComponent: () =>
      import('./pages/produtos/produto-form/produto-form.page').then(
        (m) => m.ProdutoFormPage
      ),
    canActivate: [authGuard],
  },
  {
    path: 'produtos',
    loadComponent: () =>
      import('./pages/produtos/produto-list/produto-list.page').then(
        (m) => m.ProdutoListPage
      ),
    canActivate: [authGuard],
  },

  // ── Vendas ────────────────────────────────────────────────────
  {
    path: 'vendas/nova',
    loadComponent: () =>
      import('./pages/vendas/venda-form/venda-form.page').then(
        (m) => m.VendaFormPage
      ),
    canActivate: [authGuard],
  },
  {
    path: 'vendas/:id',
    loadComponent: () =>
      import('./pages/vendas/venda-detalhe/venda-detalhe.page').then(
        (m) => m.VendaDetalhePage
      ),
    canActivate: [authGuard],
  },
  {
    path: 'vendas',
    loadComponent: () =>
      import('./pages/vendas/venda-list/venda-list.page').then(
        (m) => m.VendaListPage
      ),
    canActivate: [authGuard],
  },

  // ── Recebimentos (Fase 8) ─────────────────────────────────────
  {
    path: 'recebimentos/:id',
    loadComponent: placeholder,
    canActivate: [authGuard],
    data: { titulo: 'Recebimento', descricao: 'Registro de recebimentos — Fase 8.' },
  },
  {
    path: 'recebimentos',
    loadComponent: placeholder,
    canActivate: [authGuard],
    data: { titulo: 'Recebimentos', descricao: 'Listagem de recebimentos — Fase 8.' },
  },

  // ── Relatórios (Fase 9) ───────────────────────────────────────
  // Rotas específicas antes da rota genérica /relatorios
  {
    path: 'relatorios/contas-receber',
    loadComponent: placeholder,
    canActivate: [authGuard],
    data: { titulo: 'Contas a Receber', descricao: 'Relatório — Fase 9.' },
  },
  {
    path: 'relatorios/vendas-nao-concluidas',
    loadComponent: placeholder,
    canActivate: [authGuard],
    data: { titulo: 'Vendas Não Concluídas', descricao: 'Relatório — Fase 9.' },
  },
  {
    path: 'relatorios/vendas-mes',
    loadComponent: placeholder,
    canActivate: [authGuard],
    data: { titulo: 'Vendas do Mês', descricao: 'Relatório — Fase 9.' },
  },
  {
    path: 'relatorios/valores-pendentes',
    loadComponent: placeholder,
    canActivate: [authGuard],
    data: { titulo: 'Valores Pendentes', descricao: 'Relatório — Fase 9.' },
  },
  {
    path: 'relatorios/produtos-faltantes',
    loadComponent: placeholder,
    canActivate: [authGuard],
    data: { titulo: 'Produtos Faltantes', descricao: 'Relatório — Fase 9.' },
  },
  {
    path: 'relatorios/produtos-proximos-fim',
    loadComponent: placeholder,
    canActivate: [authGuard],
    data: { titulo: 'Produtos Próximos do Fim', descricao: 'Relatório — Fase 9.' },
  },
  {
    path: 'relatorios',
    loadComponent: placeholder,
    canActivate: [authGuard],
    data: { titulo: 'Relatórios', descricao: 'Menu de relatórios — Fase 9.' },
  },

  // ── Fallback ──────────────────────────────────────────────────
  {
    path: '**',
    redirectTo: 'login',
  },
];
