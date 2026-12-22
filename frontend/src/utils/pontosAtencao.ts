import { infoDaSeveridade, type SeveridadePonto } from "../types/pontoAtencao";

/** Linha inserida na daily: "- ⚠ [CRÍTICA] Título (SIGLA)". */
export function linhaDoPonto(p: { titulo: string; severidade: SeveridadePonto; sistemaSigla: string | null }): string {
  return `- ⚠ [${infoDaSeveridade(p.severidade).maiusculo}] ${p.titulo}${p.sistemaSigla ? ` (${p.sistemaSigla})` : ""}`;
}
