export interface AnotacaoAvulsa {
  id: string;
  titulo: string;
  sistemaId: string | null;
  sistemaNome: string | null;
  sistemaSigla: string | null;
  tags: string[];
  conteudoMd: string;
  fixada: boolean;
  criadoEm: string;
  atualizadoEm: string;
}

export interface AnotacaoAvulsaPayload {
  titulo: string;
  sistemaId: string | null;
  tags: string[];
  conteudoMd: string;
  fixada: boolean;
}

export interface TagContagem {
  tag: string;
  quantidade: number;
}
