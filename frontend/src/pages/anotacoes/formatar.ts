/** Instante ISO (UTC) -> "21/12/2026 14:35" no fuso local. */
export function formatarDataHoraDaily(iso: string): string {
  return new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}
