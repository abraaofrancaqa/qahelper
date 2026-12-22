import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { Modal } from "../../components/Modal";
import { useDebounce } from "../../hooks/useDebounce";
import { listarFinalizadas } from "../../services/atividadesApi";
import type { Atividade } from "../../types/atividade";
import { formatarInstante } from "../../utils/dataHora";
import { mensagemDe } from "../../utils/erros";

interface Props {
  jaVinculadas: string[];
  onFechar: () => void;
  onInserir: (atividades: Atividade[]) => void;
}

/** Seletor do botão "Atividades": FINALIZADA, da conclusão mais recente para a mais antiga. */
export function SeletorAtividadesModal({ jaVinculadas, onFechar, onInserir }: Props) {
  const [busca, setBusca] = useState("");
  const buscaDebounced = useDebounce(busca, 300);
  const [lista, setLista] = useState<Atividade[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  // Guarda os objetos, não só os ids: a seleção sobrevive a novas buscas.
  const [selecionadas, setSelecionadas] = useState<Map<string, Atividade>>(new Map());

  useEffect(() => {
    let cancelado = false;
    setCarregando(true);
    listarFinalizadas({ busca: buscaDebounced })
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

  function alternar(a: Atividade) {
    setSelecionadas((atual) => {
      const novo = new Map(atual);
      if (novo.has(a.id)) novo.delete(a.id);
      else novo.set(a.id, a);
      return novo;
    });
  }

  return (
    <Modal titulo="Inserir atividades concluídas" onFechar={onFechar} largura="lg">
      <div className="space-y-3 px-5 py-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-neutral-500" />
          <input
            className="w-full rounded-md border border-line bg-base py-2 pl-9 pr-3 text-sm text-neutral-100 placeholder:text-neutral-500"
            placeholder="Buscar pelo título"
            aria-label="Buscar atividades finalizadas"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            autoFocus
          />
        </div>

        <div className="max-h-80 overflow-y-auto rounded-md border border-line">
          {erro && <p className="px-4 py-6 text-center text-sm text-rose-300">{erro}</p>}
          {!erro && carregando && lista.length === 0 && <p className="px-4 py-6 text-center text-sm text-neutral-500">Carregando…</p>}
          {!erro && !carregando && lista.length === 0 && (
            <p className="px-4 py-6 text-center text-sm text-neutral-400">
              Nenhuma atividade finalizada encontrada. Finalize atividades em Minhas Atividades para vê-las aqui.
            </p>
          )}
          {!erro && (
            <ul className="divide-y divide-line">
              {lista.map((a) => {
                const jaTem = jaVinculadas.includes(a.id);
                return (
                  <li key={a.id}>
                    <label className={`flex cursor-pointer items-start gap-3 px-4 py-2.5 ${jaTem ? "opacity-50" : "hover:bg-white/5"}`}>
                      <input
                        type="checkbox"
                        className="mt-1"
                        checked={jaTem || selecionadas.has(a.id)}
                        disabled={jaTem}
                        onChange={() => alternar(a)}
                      />
                      <span className="min-w-0">
                        <span className="block text-sm text-white">{a.titulo}</span>
                        <span className="block text-xs text-neutral-500">
                          {a.membroNome}
                          {a.sistemaSigla ? ` · ${a.sistemaSigla}` : ""} · concluída em {formatarInstante(a.dataConclusao)}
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
        <span className="text-xs text-neutral-500">{selecionadas.size} selecionada(s)</span>
        <div className="flex gap-2">
          <button type="button" onClick={onFechar} className="rounded-md border border-line px-3 py-1.5 text-sm text-neutral-200 hover:bg-white/5">
            Cancelar
          </button>
          <button
            type="button"
            disabled={selecionadas.size === 0}
            onClick={() => onInserir([...selecionadas.values()])}
            className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-60"
          >
            Inserir na daily
          </button>
        </div>
      </div>
    </Modal>
  );
}
