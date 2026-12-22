import type { AtividadeResumo } from "./atividade";
import type { PontoAtencaoResumo } from "./pontoAtencao";

export interface DailyResumo {
  id: string;
  dataReferencia: string; // YYYY-MM-DD
  sistemaId: string | null;
  sistemaSigla: string | null;
  versaoId: string | null;
  versaoCodigo: string | null;
  atualizadoEm: string;
}

export interface Daily extends DailyResumo {
  sistemaNome: string | null;
  conteudoMd: string;
  atividades: AtividadeResumo[];
  pontosAtencao: PontoAtencaoResumo[];
  criadoEm: string;
}

export interface DailyPayload {
  dataReferencia: string;
  sistemaId: string | null;
  versaoId: string | null;
  conteudoMd: string;
  atividadesIds: string[];
  pontosAtencaoIds: string[];
}
