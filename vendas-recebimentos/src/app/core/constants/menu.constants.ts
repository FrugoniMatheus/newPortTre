import { MenuItem } from '../models/menu-item.model';

export const MENU_PRINCIPAL: MenuItem[] = [
  {
    titulo: 'Usuários',
    rota: '/usuarios',
    icone: 'people-outline',
    descricao: 'Gerenciar usuários do sistema',
  },
  {
    titulo: 'Clientes',
    rota: '/clientes',
    icone: 'person-outline',
    descricao: 'Cadastro de clientes',
  },
  {
    titulo: 'Produtos',
    rota: '/produtos',
    icone: 'cube-outline',
    descricao: 'Cadastro de produtos e estoque',
  },
  {
    titulo: 'Vendas',
    rota: '/vendas',
    icone: 'cart-outline',
    descricao: 'Controle de vendas',
    subitens: [
      {
        titulo: 'Listar Vendas',
        rota: '/vendas',
        icone: 'list-outline',
      },
      {
        titulo: 'Nova Venda',
        rota: '/vendas/nova',
        icone: 'add-circle-outline',
      },
    ],
  },
  {
    titulo: 'Receber',
    rota: '/recebimentos',
    icone: 'cash-outline',
    descricao: 'Controle de recebimentos',
  },
  {
    titulo: 'Relatórios',
    rota: '/relatorios',
    icone: 'bar-chart-outline',
    descricao: 'Relatórios gerenciais',
  },
];
