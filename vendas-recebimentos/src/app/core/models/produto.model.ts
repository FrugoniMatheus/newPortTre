import { SituacaoRegistro } from '../enums/situacao-registro.enum';

export interface Produto {
  id?: number;
  codigo?: string;
  nome: string;
  descricao?: string;
  valor: number;
  quantidadeEstoque: number;
  estoqueMinimo: number;
  situacao: SituacaoRegistro;
}
