export type TipoAplicacao = "WEB" | "MOBILE" | "API" | "DESKTOP" | "INTEGRACAO";

export const TIPOS: { valor: TipoAplicacao; rotulo: string }[] = [
  { valor: "WEB", rotulo: "Web" },
  { valor: "MOBILE", rotulo: "Mobile" },
  { valor: "API", rotulo: "API" },
  { valor: "DESKTOP", rotulo: "Desktop" },
  { valor: "INTEGRACAO", rotulo: "Integração" },
];

export const rotuloDoTipo = (t: TipoAplicacao) => TIPOS.find((x) => x.valor === t)?.rotulo ?? t;

export type StatusFiltro = "ativos" | "inativos" | "todos";

export interface Sistema {
  id: string;
  nome: string;
  sigla: string;
  tipoAplicacao: TipoAplicacao;
  repositorioUrl: string | null;
  descricaoMd: string | null;
  ativo: boolean;
  criadoEm: string;
  atualizadoEm: string;
}

export interface SistemaPayload {
  nome: string;
  sigla: string;
  tipoAplicacao: TipoAplicacao;
  repositorioUrl: string | null;
  descricaoMd: string | null;
}

export interface SistemaForm {
  nome: string;
  sigla: string;
  tipoAplicacao: TipoAplicacao | "";
  repositorioUrl: string;
  descricaoMd: string;
}

export interface Dependencias {
  sistemaId: string;
  total: number;
  itens: { nome: string; quantidade: number }[];
}
