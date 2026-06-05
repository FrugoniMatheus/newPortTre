import { VendaStatus } from '../enums/venda-status.enum';
import { Cliente } from './cliente.model';
import { ItemVenda } from './item-venda.model';

export interface Venda {
  id?: number;
  clienteId: number;
  usuarioId: number;
  dataVenda: string;
  valorTotal: number;
  status: VendaStatus;
  itens?: ItemVenda[];
  cliente?: Cliente;
}
