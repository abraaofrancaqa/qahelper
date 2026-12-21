export function mensagemDe(e: unknown): string {
  return e instanceof Error ? e.message : "Erro inesperado";
}
