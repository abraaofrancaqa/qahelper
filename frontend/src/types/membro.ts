import type { TomBadge } from "../components/Badge";

export type PapelMembro = "QA" | "QA_AUTOMATION" | "DEV" | "TECH_LEAD" | "PO_PM" | "STAKEHOLDER";

export const PAPEIS: { valor: PapelMembro; rotulo: string; tom: TomBadge }[] = [
  { valor: "QA", rotulo: "QA", tom: "teal" },
  { valor: "QA_AUTOMATION", rotulo: "QA Automation", tom: "primary" },
  { valor: "DEV", rotulo: "Dev", tom: "violet" },
  { valor: "TECH_LEAD", rotulo: "Tech Lead", tom: "neutral" },
  { valor: "PO_PM", rotulo: "PO/PM", tom: "neutral" },
  { valor: "STAKEHOLDER", rotulo: "Stakeholder", tom: "neutral" },
];

export const infoDoPapel = (p: PapelMembro) => PAPEIS.find((x) => x.valor === p)!;

export type StatusMembroFiltro = "ativos" | "inativos" | "todos";

export interface Membro {
  id: number;
  nome: string;
  email: string | null;
  papel: PapelMembro;
  frenteAtuacao: string | null;
  observacoesMd: string | null;
  ativo: boolean;
  criadoEm: string;
  atualizadoEm: string;
}

export interface MembroPayload {
  nome: string;
  email: string | null;
  papel: PapelMembro;
  frenteAtuacao: string | null;
  observacoesMd: string | null;
}

export interface MembroForm {
  nome: string;
  email: string;
  papel: PapelMembro | "";
  frenteAtuacao: string;
  observacoesMd: string;
}

export interface MembroDependencias {
  membroId: number;
  total: number;
  itens: { nome: string; quantidade: number }[];
}
