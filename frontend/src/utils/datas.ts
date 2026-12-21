/** "2026-12-20" -> "20/12/2026" (sem passar por Date, para não sofrer com fuso). */
export function formatarData(iso: string | null | undefined): string {
  if (!iso) return "—";
  const [ano, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${ano}`;
}

/** Data de hoje no fuso local, no formato aceito por <input type="date">. */
export function hojeIso(): string {
  return new Date().toLocaleDateString("en-CA");
}

/** Instante ISO (UTC) -> "20/12/2026 14:35" no fuso local. */
export function formatarDataHora(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}
