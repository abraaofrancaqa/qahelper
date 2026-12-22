import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import { Badge } from "../../components/Badge";
import { chavesDoCaminho, type NoAno } from "../../utils/daily";

interface Props {
  arvore: NoAno[];
  selecionadoId: string | null;
  dataSelecionada: string | null;
  onSelecionar: (id: string) => void;
}

/** Histórico em blocos aninhados: ANO → MÊS (MM - Nome) → DIA (DD-MM-YYYY). */
export function DailyArvore({ arvore, selecionadoId, dataSelecionada, onSelecionar }: Props) {
  const [abertos, setAbertos] = useState<Set<string>>(new Set());

  // Abre o ano e o mês mais recentes quando a árvore carrega.
  useEffect(() => {
    if (arvore.length === 0) return;
    const ano = arvore[0];
    setAbertos((a) => (a.size > 0 ? a : new Set([ano.chave, ano.meses[0].chave])));
  }, [arvore]);

  // Garante que o registro selecionado esteja visível.
  useEffect(() => {
    if (!dataSelecionada) return;
    setAbertos((a) => new Set([...a, ...chavesDoCaminho(dataSelecionada)]));
  }, [dataSelecionada]);

  const alternar = (chave: string) =>
    setAbertos((a) => {
      const n = new Set(a);
      if (n.has(chave)) n.delete(chave);
      else n.add(chave);
      return n;
    });

  const cabecalho = "flex w-full items-center gap-1 rounded-md px-2 py-1.5 text-left text-sm hover:bg-white/5";

  return (
    <ul className="space-y-0.5">
      {arvore.map((ano) => {
        const anoAberto = abertos.has(ano.chave);
        return (
          <li key={ano.chave}>
            <button type="button" className={`${cabecalho} font-medium text-white`} aria-expanded={anoAberto} onClick={() => alternar(ano.chave)}>
              <ChevronRight className={`h-3.5 w-3.5 shrink-0 transition-transform ${anoAberto ? "rotate-90" : ""}`} />
              {ano.rotulo}
              <span className="ml-auto text-xs text-neutral-500">{ano.total}</span>
            </button>

            {anoAberto && (
              <ul className="ml-3 space-y-0.5 border-l border-line pl-2">
                {ano.meses.map((mes) => {
                  const mesAberto = abertos.has(mes.chave);
                  return (
                    <li key={mes.chave}>
                      <button type="button" className={`${cabecalho} text-neutral-200`} aria-expanded={mesAberto} onClick={() => alternar(mes.chave)}>
                        <ChevronRight className={`h-3.5 w-3.5 shrink-0 transition-transform ${mesAberto ? "rotate-90" : ""}`} />
                        {mes.rotulo}
                        <span className="ml-auto text-xs text-neutral-500">{mes.total}</span>
                      </button>

                      {mesAberto && (
                        <ul className="ml-3 space-y-0.5 border-l border-line pl-2">
                          {mes.dias.flatMap((dia) =>
                            dia.registros.map((r) => {
                              const ativo = r.id === selecionadoId;
                              return (
                                <li key={r.id}>
                                  <button
                                    type="button"
                                    onClick={() => onSelecionar(r.id)}
                                    aria-current={ativo ? "true" : undefined}
                                    className={`flex w-full items-center gap-2 rounded-md border px-2 py-1.5 text-left text-sm transition-colors ${
                                      ativo
                                        ? "border-primary/70 bg-primary/15 text-white"
                                        : "border-transparent text-neutral-300 hover:bg-white/5"
                                    }`}
                                  >
                                    <span className="font-mono text-xs">{dia.rotulo}</span>
                                    {r.sistemaSigla && <Badge tom="primary">{r.sistemaSigla}</Badge>}
                                    {r.versaoCodigo && <span className="truncate text-xs text-neutral-500">v{r.versaoCodigo}</span>}
                                  </button>
                                </li>
                              );
                            }),
                          )}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
}
