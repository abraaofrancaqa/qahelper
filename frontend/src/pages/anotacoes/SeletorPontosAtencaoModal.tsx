import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { Badge } from "../../components/Badge";
import { Modal } from "../../components/Modal";
import { useDebounce } from "../../hooks/useDebounce";
import { listarPontosAbertos } from "../../services/pontosAtencaoApi";
import { infoDaSeveridade, infoDoStatusPonto, type PontoAtencao } from "../../types/pontoAtencao";
import { mensagemDe } from "../../utils/erros";

interface Props {
  jaVinculados: string[];
  onFechar: () => void;
  onInserir: (pontos: PontoAtencao[]) => void;
}

/** Seletor do botão "Pontos de atenção": ABERTO / EM_TRATAMENTO, da maior para a menor severidade. */
export function SeletorPontosAtencaoModal({ jaVinculados, onFechar, onInserir }: Props) {
  const [busca, setBusca] = useState("");
  const buscaDebounced = useDebounce(busca, 300);
  const [lista, setLista] = useState<PontoAtencao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [selecionados, setSelecionados] = useState<Map<string, PontoAtencao>>(new Map());

  useEffect(() => {
    let cancelado = false;
    setCarregando(true);
    listarPontosAbertos({ busca: buscaDebounced })
      .then((d) => {
        if (cancelado) return;
        setLista(d);
        setErro(null);
      })
      .catch((e) => !cancelado && setErro(mensagemDe(e)))
      .finally(() => !cancelado && setCarregando(false));
    return () => {
      cancelado = true;
    };
  }, [buscaDebounced]);

  function alternar(p: PontoAtencao) {
    setSelecionados((atual) => {
      const novo = new Map(atual);
      if (novo.has(p.id)) novo.delete(p.id);
      else novo.set(p.id, p);
      return novo;
    });
  }

  return (
    <Modal titulo="Inserir pontos de atenção" onFechar={onFechar} largura="lg">
      <div className="space-y-3 px-5 py-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-neutral-500" />
          <input
            className="w-full rounded-md border border-line bg-base py-2 pl-9 pr-3 text-sm text-neutral-100 placeholder:text-neutral-500"
            placeholder="Buscar pelo título"
            aria-label="Buscar pontos de atenção abertos"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            autoFocus
          />
        </div>

        <div className="max-h-80 overflow-y-auto rounded-md border border-line">
          {erro && <p className="px-4 py-6 text-center text-sm text-rose-300">{erro}</p>}
          {!erro && carregando && lista.length === 0 && <p className="px-4 py-6 text-center text-sm text-neutral-500">Carregando…</p>}
          {!erro && !carregando && lista.length === 0 && (
            <p className="px-4 py-6 text-center text-sm text-neutral-400">Nenhum ponto de atenção aberto. Use “+ Ponto de Atenção” para registrar um agora.</p>
          )}
          {!erro && (
            <ul className="divide-y divide-line">
              {lista.map((p) => {
                const jaTem = jaVinculados.includes(p.id);
                const sev = infoDaSeveridade(p.severidade);
                return (
                  <li key={p.id}>
                    <label className={`flex cursor-pointer items-start gap-3 px-4 py-2.5 ${jaTem ? "opacity-50" : "hover:bg-white/5"}`}>
                      <input
                        type="checkbox"
                        className="mt-1"
                        checked={jaTem || selecionados.has(p.id)}
                        disabled={jaTem}
                        onChange={() => alternar(p)}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <Badge tom={sev.tom}>{sev.rotulo}</Badge>
                          <span className="text-sm text-white">{p.titulo}</span>
                        </span>
                        <span className="mt-0.5 block text-xs text-neutral-500">
                          {infoDoStatusPonto(p.status).rotulo}
                          {p.sistemaSigla ? ` · ${p.sistemaSigla}` : ""}
                          {p.responsavelNome ? ` · ${p.responsavelNome}` : ""}
                          {jaTem ? " · já está nesta daily" : ""}
                        </span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-line px-5 py-3">
        <span className="text-xs text-neutral-500">{selecionados.size} selecionado(s)</span>
        <div className="flex gap-2">
          <button type="button" onClick={onFechar} className="rounded-md border border-line px-3 py-1.5 text-sm text-neutral-200 hover:bg-white/5">
            Cancelar
          </button>
          <button
            type="button"
            disabled={selecionados.size === 0}
            onClick={() => onInserir([...selecionados.values()])}
            className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-60"
          >
            Inserir na daily
          </button>
        </div>
      </div>
    </Modal>
  );
}
