import { Produto } from './produto.model';

export interface ItemVenda {
  id?: number;
  vendaId?: number;
  produtoId: number;
  quantidade: number;
  valorUnitario: number;
  subtotal: number;
  produto?: Produto;
}
