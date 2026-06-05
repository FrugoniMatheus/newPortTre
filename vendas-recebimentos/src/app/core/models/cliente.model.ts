import { SituacaoRegistro } from '../enums/situacao-registro.enum';

export interface Cliente {
  id?: number;
  nome: string;
  cpfCnpj?: string;
  telefone: string;
  email?: string;
  endereco?: string;
  situacao: SituacaoRegistro;
}
