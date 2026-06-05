export interface RelatorioMenuItem {
  titulo: string;
  rota: string;
  icone: string;
  descricao: string;
}

export const RELATORIO_MENU: RelatorioMenuItem[] = [
  {
    titulo: 'Contas a Receber',
    rota: '/relatorios/contas-receber',
    icone: 'wallet-outline',
    descricao: 'Valores pendentes e recebidos por cliente',
  },
  {
    titulo: 'Vendas Não Concluídas',
    rota: '/relatorios/vendas-nao-concluidas',
    icone: 'alert-circle-outline',
    descricao: 'Vendas abertas e canceladas',
  },
  {
    titulo: 'Vendas do Mês',
    rota: '/relatorios/vendas-mes',
    icone: 'calendar-outline',
    descricao: 'Quantidade e valor total por período',
  },
  {
    titulo: 'Valores Pendentes',
    rota: '/relatorios/valores-pendentes',
    icone: 'cash-outline',
    descricao: 'Resumo financeiro de recebimentos',
  },
  {
    titulo: 'Produtos Faltantes',
    rota: '/relatorios/produtos-faltantes',
    icone: 'remove-circle-outline',
    descricao: 'Estoque abaixo do mínimo',
  },
  {
    titulo: 'Produtos Próximos do Fim',
    rota: '/relatorios/produtos-proximos-fim',
    icone: 'warning-outline',
    descricao: 'Estoque próximo do limite mínimo',
  },
];
