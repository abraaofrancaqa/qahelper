import type { TomBadge } from "../components/Badge";

export type StatusAtividade = "A_FAZER" | "EM_ANDAMENTO" | "BLOQUEADA" | "FINALIZADA";
export type PrioridadeAtividade = "BAIXA" | "MEDIA" | "ALTA" | "CRITICA";

export const STATUS_ATIVIDADE: { valor: StatusAtividade; rotulo: string; tom: TomBadge }[] = [
  { valor: "A_FAZER", rotulo: "A fazer", tom: "neutral" },
  { valor: "EM_ANDAMENTO", rotulo: "Em andamento", tom: "violet" },
  { valor: "BLOQUEADA", rotulo: "Bloqueada", tom: "danger" },
  { valor: "FINALIZADA", rotulo: "Finalizada", tom: "ok" },
];

export const PRIORIDADES: { valor: PrioridadeAtividade; rotulo: string; tom: TomBadge }[] = [
  { valor: "BAIXA", rotulo: "Baixa", tom: "neutral" },
  { valor: "MEDIA", rotulo: "Média", tom: "teal" },
  { valor: "ALTA", rotulo: "Alta", tom: "primary" },
  { valor: "CRITICA", rotulo: "Crítica", tom: "danger" },
];

export const infoDoStatus = (s: StatusAtividade) => STATUS_ATIVIDADE.find((x) => x.valor === s)!;
export const infoDaPrioridade = (p: PrioridadeAtividade) => PRIORIDADES.find((x) => x.valor === p)!;

export interface Atividade {
  id: string;
  titulo: string;
  membroId: number;
  membroNome: string;
  sistemaId: string | null;
  sistemaSigla: string | null;
  versaoId: string | null;
  versaoCodigo: string | null;
  status: StatusAtividade;
  prioridade: PrioridadeAtividade;
  descricaoMd: string | null;
  dataConclusao: string | null;
  criadoEm: string;
  atualizadoEm: string;
}

export interface AtividadePayload {
  titulo: string;
  membroId: number;
  sistemaId: string | null;
  versaoId: string | null;
  status: StatusAtividade;
  prioridade: PrioridadeAtividade;
  descricaoMd: string | null;
}

export interface AtividadeResumo {
  id: string;
  titulo: string;
  sistemaSigla: string | null;
  dataConclusao: string | null;
}
