import { SituacaoRegistro } from '../enums/situacao-registro.enum';

export interface Usuario {
  id?: number;
  nome: string;
  usuario: string;
  senha: string;
  situacao: SituacaoRegistro;
}
