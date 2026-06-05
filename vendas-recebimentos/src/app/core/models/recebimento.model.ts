import { FormaPagamento } from '../enums/forma-pagamento.enum';
import { RecebimentoSituacao } from '../enums/recebimento-situacao.enum';
import { Cliente } from './cliente.model';
import { Venda } from './venda.model';

export interface Recebimento {
  id?: number;
  vendaId: number;
  valor: number;
  formaPagamento?: FormaPagamento;
  situacao: RecebimentoSituacao;
  dataRecebimento?: string;
  venda?: Venda;
  cliente?: Cliente;
}
