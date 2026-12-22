import type { Daily, DailyResumo } from "../types/daily";

const MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

/** "2026-12-21" -> "21-12-2026" (formato dos blocos de dia). */
export function dataDaily(iso: string): string {
  const [ano, mes, dia] = iso.split("-");
  return `${dia}-${mes}-${ano}`;
}

/** Data de hoje no fuso local, para <input type="date">. */
export function hojeLocal(): string {
  return new Date().toLocaleDateString("en-CA");
}

export interface NoDia {
  chave: string;
  rotulo: string; // DD-MM-YYYY
  registros: DailyResumo[];
}

export interface NoMes {
  chave: string;
  rotulo: string; // MM - Nome
  dias: NoDia[];
  total: number;
}

export interface NoAno {
  chave: string;
  rotulo: string; // YYYY
  meses: NoMes[];
  total: number;
}

/** Agrupa os registros em ANO → MÊS ("MM - Nome") → DIA ("DD-MM-YYYY"), do mais recente ao mais antigo. */
export function montarArvore(registros: DailyResumo[]): NoAno[] {
  const anos = new Map<string, Map<string, Map<string, DailyResumo[]>>>();

  for (const r of registros) {
    const [ano, mes] = r.dataReferencia.split("-");
    if (!anos.has(ano)) anos.set(ano, new Map());
    const meses = anos.get(ano)!;
    if (!meses.has(mes)) meses.set(mes, new Map());
    const dias = meses.get(mes)!;
    if (!dias.has(r.dataReferencia)) dias.set(r.dataReferencia, []);
    dias.get(r.dataReferencia)!.push(r);
  }

  return [...anos.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([ano, meses]) => {
      const nosMes = [...meses.entries()]
        .sort(([a], [b]) => b.localeCompare(a))
        .map(([mes, dias]) => {
          const nosDia = [...dias.entries()]
            .sort(([a], [b]) => b.localeCompare(a))
            .map(([iso, regs]) => ({ chave: `d:${iso}`, rotulo: dataDaily(iso), registros: regs }));
          return {
            chave: `m:${ano}-${mes}`,
            rotulo: `${mes} - ${MESES[Number(mes) - 1] ?? mes}`,
            dias: nosDia,
            total: nosDia.reduce((n, d) => n + d.registros.length, 0),
          };
        });
      return {
        chave: `a:${ano}`,
        rotulo: ano,
        meses: nosMes,
        total: nosMes.reduce((n, m) => n + m.total, 0),
      };
    });
}

/** Chaves de ano e mês que precisam estar abertas para o registro aparecer. */
export function chavesDoCaminho(iso: string): string[] {
  const [ano, mes] = iso.split("-");
  return [`a:${ano}`, `m:${ano}-${mes}`];
}

/** Texto enviado à área de transferência: cabeçalho com data/sistema/versão + o Markdown da daily. */
export function textoParaCopiar(
  dados: { dataReferencia: string; sistemaSigla: string | null; versaoCodigo: string | null; conteudoMd: string },
): string {
  const contexto = [dados.sistemaSigla, dados.versaoCodigo ? `v${dados.versaoCodigo}` : null].filter(Boolean).join(" ");
  const cabecalho = `Daily ${dataDaily(dados.dataReferencia)}${contexto ? ` · ${contexto}` : ""}`;
  return `${cabecalho}\n\n${dados.conteudoMd.trimEnd()}\n`;
}
