export interface MenuItem {
  titulo: string;
  rota: string;
  icone: string;
  descricao?: string;
  subitens?: MenuItem[];
}
