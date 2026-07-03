export type StatusLivro = 'Disponível' | 'Emprestado' | 'Indisponível';
export type StatusEmprestimo = 'Solicitado' | 'Emprestado' | 'Devolvido' | 'Cancelado' | 'Extensão_Solicitada';

export interface Profile {
  id: string;
  nome: string;
  avatar_url?: string;
  created_at: string;
}

export interface Livro {
  id: string;
  owner_id: string;
  titulo: string;
  autor: string;
  ano_publicacao?: number;
  edicao?: string;
  capa_url?: string;
  descricao?: string;
  resumo?: string;
  status: StatusLivro;
  created_at: string;
  updated_at: string;
  owner?: Profile; // Para joins
}

export interface Emprestimo {
  id: string;
  livro_id: string;
  leitor_id: string;
  proprietario_id: string;
  status: StatusEmprestimo;
  notas_negociacao?: string;
  data_prevista_devolucao?: string;
  data_devolucao_real?: string;
  created_at: string;
  updated_at: string;
  livro?: Livro;
  leitor?: Profile;
  proprietario?: Profile;
}

export interface Avaliacao {
  id: string;
  emprestimo_id: string;
  livro_id: string;
  leitor_id: string;
  nota: number;
  resenha?: string;
  created_at: string;
}
