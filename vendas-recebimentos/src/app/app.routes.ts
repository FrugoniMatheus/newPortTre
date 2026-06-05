import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';
import { loginGuard } from './core/guards/login.guard';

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

  // ── Recebimentos ──────────────────────────────────────────────
  {
    path: 'recebimentos/:id',
    loadComponent: () =>
      import('./pages/recebimentos/recebimento-form/recebimento-form.page').then(
        (m) => m.RecebimentoFormPage
      ),
    canActivate: [authGuard],
  },
  {
    path: 'recebimentos',
    loadComponent: () =>
      import('./pages/recebimentos/recebimento-list/recebimento-list.page').then(
        (m) => m.RecebimentoListPage
      ),
    canActivate: [authGuard],
  },

  // ── Relatórios ────────────────────────────────────────────────
  {
    path: 'relatorios/contas-receber',
    loadComponent: () =>
      import('./pages/relatorios/contas-receber/contas-receber.page').then(
        (m) => m.ContasReceberPage
      ),
    canActivate: [authGuard],
  },
  {
    path: 'relatorios/vendas-nao-concluidas',
    loadComponent: () =>
      import('./pages/relatorios/vendas-nao-concluidas/vendas-nao-concluidas.page').then(
        (m) => m.VendasNaoConcluidasPage
      ),
    canActivate: [authGuard],
  },
  {
    path: 'relatorios/vendas-mes',
    loadComponent: () =>
      import('./pages/relatorios/vendas-mes/vendas-mes.page').then(
        (m) => m.VendasMesPage
      ),
    canActivate: [authGuard],
  },
  {
    path: 'relatorios/valores-pendentes',
    loadComponent: () =>
      import('./pages/relatorios/valores-pendentes/valores-pendentes.page').then(
        (m) => m.ValoresPendentesPage
      ),
    canActivate: [authGuard],
  },
  {
    path: 'relatorios/produtos-faltantes',
    loadComponent: () =>
      import('./pages/relatorios/produtos-faltantes/produtos-faltantes.page').then(
        (m) => m.ProdutosFaltantesPage
      ),
    canActivate: [authGuard],
  },
  {
    path: 'relatorios/produtos-proximos-fim',
    loadComponent: () =>
      import('./pages/relatorios/produtos-proximos-fim/produtos-proximos-fim.page').then(
        (m) => m.ProdutosProximosFimPage
      ),
    canActivate: [authGuard],
  },
  {
    path: 'relatorios',
    loadComponent: () =>
      import('./pages/relatorios/relatorio-menu/relatorio-menu.page').then(
        (m) => m.RelatorioMenuPage
      ),
    canActivate: [authGuard],
  },

  // ── Fallback ──────────────────────────────────────────────────
  {
    path: '**',
    redirectTo: 'login',
  },
];
