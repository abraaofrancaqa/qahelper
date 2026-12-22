import type { TomBadge } from "../components/Badge";

export type SeveridadePonto = "ATENCAO" | "ALTA" | "CRITICA";
export type StatusPonto = "ABERTO" | "EM_TRATAMENTO" | "RESOLVIDO" | "DESCARTADO";

export const SEVERIDADES: { valor: SeveridadePonto; rotulo: string; maiusculo: string; tom: TomBadge }[] = [
  { valor: "CRITICA", rotulo: "Crítica", maiusculo: "CRÍTICA", tom: "danger" },
  { valor: "ALTA", rotulo: "Alta", maiusculo: "ALTA", tom: "violet" },
  { valor: "ATENCAO", rotulo: "Atenção", maiusculo: "ATENÇÃO", tom: "teal" },
];

export const STATUS_PONTO: { valor: StatusPonto; rotulo: string; tom: TomBadge }[] = [
  { valor: "ABERTO", rotulo: "Aberto", tom: "primary" },
  { valor: "EM_TRATAMENTO", rotulo: "Em tratamento", tom: "violet" },
  { valor: "RESOLVIDO", rotulo: "Resolvido", tom: "ok" },
  { valor: "DESCARTADO", rotulo: "Descartado", tom: "neutral" },
];

export const infoDaSeveridade = (s: SeveridadePonto) => SEVERIDADES.find((x) => x.valor === s)!;
export const infoDoStatusPonto = (s: StatusPonto) => STATUS_PONTO.find((x) => x.valor === s)!;

export interface PontoAtencao {
  id: string;
  titulo: string;
  sistemaId: string | null;
  sistemaSigla: string | null;
  versaoId: string | null;
  versaoCodigo: string | null;
  ambienteId: string | null;
  ambienteCodigo: string | null;
  responsavelId: number | null;
  responsavelNome: string | null;
  severidade: SeveridadePonto;
  status: StatusPonto;
  origemAtividadeId: string | null;
  origemAtividadeTitulo: string | null;
  detalhesMd: string;
  criadoEm: string;
  atualizadoEm: string;
}

export interface PontoAtencaoResumo {
  id: string;
  titulo: string;
  severidade: SeveridadePonto;
  status: StatusPonto;
  sistemaSigla: string | null;
}

export interface PontoAtencaoPayload {
  titulo: string;
  sistemaId: string | null;
  versaoId: string | null;
  ambienteId: string | null;
  responsavelId: number | null;
  severidade: SeveridadePonto;
  status: StatusPonto;
  origemAtividadeId: string | null;
  detalhesMd: string;
}

export interface PontoRapidoPayload {
  titulo: string;
  detalhesMd: string;
  responsavelId: number | null;
  sistemaId: string | null;
  versaoId: string | null;
  gerarAtividade: boolean;
}

/** Valores iniciais ao abrir o formulário a partir de outro contexto (ex.: escalar uma atividade). */
export interface PontoPrefill {
  titulo?: string;
  sistemaId?: string | null;
  versaoId?: string | null;
  responsavelId?: number | null;
  severidade?: SeveridadePonto;
  origemAtividade?: { id: string; titulo: string } | null;
}
