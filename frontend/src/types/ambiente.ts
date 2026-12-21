import type { TomBadge } from "../components/Badge";

export type TipoAmbiente = "DEV" | "HMG" | "SANDBOX" | "PRD";

export const TIPOS_AMBIENTE: { valor: TipoAmbiente; rotulo: string; tom: TomBadge; codigoSugerido: string }[] = [
  { valor: "DEV", rotulo: "DEV", tom: "primary", codigoSugerido: "DEV" },
  { valor: "HMG", rotulo: "HMG", tom: "violet", codigoSugerido: "HMG" },
  { valor: "SANDBOX", rotulo: "Sandbox", tom: "teal", codigoSugerido: "SBX" },
  { valor: "PRD", rotulo: "PRD", tom: "danger", codigoSugerido: "PRD" },
];

export const infoDoTipo = (t: TipoAmbiente) => TIPOS_AMBIENTE.find((x) => x.valor === t)!;

export type StatusAmbienteFiltro = "ativos" | "inativos" | "todos";

export interface Ambiente {
  id: string;
  sistemaId: string;
  sistemaNome: string;
  sistemaSigla: string;
  nome: string;
  codigo: string;
  tipo: TipoAmbiente;
  baseUrl: string | null;
  descricaoMd: string | null;
  ativo: boolean;
  criadoEm: string;
  atualizadoEm: string;
}

export interface AmbientePayload {
  sistemaId: string;
  nome: string;
  codigo: string;
  tipo: TipoAmbiente;
  baseUrl: string | null;
  descricaoMd: string | null;
}

export interface AmbienteForm {
  sistemaId: string;
  nome: string;
  codigo: string;
  tipo: TipoAmbiente | "";
  baseUrl: string;
  descricaoMd: string;
}

export interface AmbienteDependencias {
  ambienteId: string;
  total: number;
  itens: { nome: string; quantidade: number }[];
}
