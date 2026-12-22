import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Badge } from "../../components/Badge";
import { BotaoCopiar } from "../../components/BotaoCopiar";
import { MarkdownPreview } from "../../components/MarkdownPreview";
import { useDebounce } from "../../hooks/useDebounce";
import { ApiError } from "../../services/api";
import { listarDailies, listarMembrosAtivosPorId, obterDaily } from "../../services/dailyApi";
import { listarSistemas } from "../../services/sistemasApi";
import { infoDoPapel } from "../../types/membro";
import type { Daily, DailyResumo } from "../../types/daily";
import type { Sistema } from "../../types/sistema";
import { dataDaily, montarArvore, textoParaCopiar } from "../../utils/daily";
import { formatarDataHoraDaily } from "./formatar";
import { mensagemDe } from "../../utils/erros";
import { DailyArvore } from "./DailyArvore";
import { DailyEditor } from "./DailyEditor";
import { ExcluirDailyModal } from "./ExcluirDailyModal";

const entrada = "rounded-md border border-line bg-base px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500";
const botaoAcao = "inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-neutral-300 hover:bg-white/10 hover:text-white";
const BASE = "/anotacoes/daily";

interface Aviso {
  tom: "ok" | "erro";
  texto: string;
}

/**
 * Rotas atendidas (todas por esta página, via /anotacoes/daily/*):
 *   /anotacoes/daily        -> histórico + estado vazio
 *   /anotacoes/daily/novo   -> nova daily (atalho global "+ Registro de Daily")
 *   /anotacoes/daily/:id    -> leitura da daily
 */
export function DailyPage() {
  // Deriva o trecho depois de /anotacoes/daily do próprio caminho: funciona com rota própria ou dentro do módulo.
  const { pathname } = useLocation();
  const sub = pathname.replace(/^\/anotacoes\/daily\/?/, "").replace(/\/+$/, "");
  const navigate = useNavigate();
  const novo = sub === "novo";
  const idSelecionado = sub && !novo ? sub : null;

  const [busca, setBusca] = useState("");
  const buscaDebounced = useDebounce(busca, 300);
  const [sistemaId, setSistemaId] = useState("");
  const [sistemas, setSistemas] = useState<Sistema[]>([]);

  const [resumos, setResumos] = useState<DailyResumo[]>([]);
  const [carregandoLista, setCarregandoLista] = useState(true);
  const [erroLista, setErroLista] = useState<string | null>(null);
  const [recarregar, setRecarregar] = useState(0);

  const [daily, setDaily] = useState<Daily | null>(null);
  const [carregandoDaily, setCarregandoDaily] = useState(false);
  const [editando, setEditando] = useState(false);
  const [prefill, setPrefill] = useState<string | null>(null);
  const [excluindo, setExcluindo] = useState(false);
  const [aviso, setAviso] = useState<Aviso | null>(null);

  const arvore = useMemo(() => montarArvore(resumos), [resumos]);

  useEffect(() => {
    let cancelado = false;
    listarSistemas({ busca: "", tipo: "", status: "todos" })
      .then((d) => !cancelado && setSistemas(d))
      .catch(() => undefined);
    return () => {
      cancelado = true;
    };
  }, []);

  useEffect(() => {
    let cancelado = false;
    setCarregandoLista(true);
    listarDailies({ busca: buscaDebounced, sistemaId })
      .then((d) => {
        if (cancelado) return;
        setResumos(d);
        setErroLista(null);
      })
      .catch((e) => !cancelado && setErroLista(mensagemDe(e)))
      .finally(() => !cancelado && setCarregandoLista(false));
    return () => {
      cancelado = true;
    };
  }, [buscaDebounced, sistemaId, recarregar]);

  // Leitura de uma daily existente.
  useEffect(() => {
    setEditando(false);
    if (!idSelecionado) {
      setDaily(null);
      return;
    }
    let cancelado = false;
    setCarregandoDaily(true);
    obterDaily(idSelecionado)
      .then((d) => !cancelado && setDaily(d))
      .catch((e) => {
        if (cancelado) return;
        setDaily(null);
        setAviso({ tom: "erro", texto: e instanceof ApiError && e.status === 404 ? "Daily não encontrada." : mensagemDe(e) });
        navigate(BASE, { replace: true });
      })
      .finally(() => !cancelado && setCarregandoDaily(false));
    return () => {
      cancelado = true;
    };
  }, [idSelecionado, navigate]);

  // Nova daily: pré-preenche com os membros ativos por id, no formato "- Nome (Função) - ".
  useEffect(() => {
    if (!novo) {
      setPrefill(null);
      return;
    }
    let cancelado = false;
    setPrefill(null);
    listarMembrosAtivosPorId()
      .then((membros) => {
        if (cancelado) return;
        setPrefill(membros.map((m) => `- ${m.nome} (${infoDoPapel(m.papel).rotulo}) - `).join("\n"));
      })
      .catch(() => !cancelado && setPrefill(""));
    return () => {
      cancelado = true;
    };
  }, [novo]);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 4000);
    return () => clearTimeout(t);
  }, [aviso]);

  const atualizarLista = () => setRecarregar((n) => n + 1);
  const filtrando = Boolean(buscaDebounced || sistemaId);

  return (
    <section>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-neutral-500">Anotações</p>
          <h1 className="mt-1 text-xl font-semibold text-white">Registros de Daily</h1>
          <p className="mt-1 text-sm text-neutral-400">Atas diárias do time de QA, com histórico por ano, mês e dia.</p>
        </div>
        <button
          type="button"
          onClick={() => navigate(`${BASE}/novo`)}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-white hover:bg-primary-hover"
        >
          <Plus className="h-4 w-4" /> Nova daily
        </button>
      </div>

      {aviso && (
        <p
          role="status"
          className={`mt-4 rounded-md border px-3 py-2 text-sm ${
            aviso.tom === "ok" ? "border-ok/30 bg-ok/10 text-ok" : "border-danger/30 bg-danger/10 text-rose-300"
          }`}
        >
          {aviso.texto}
        </p>
      )}

      <div className="mt-5 grid gap-5 lg:grid-cols-[19rem_1fr]">
        <aside className="rounded-lg border border-line bg-surface p-3">
          <div className="space-y-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-neutral-500" />
              <input
                className={`${entrada} w-full pl-9`}
                placeholder="Buscar no texto"
                aria-label="Buscar nas dailies"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
              />
            </div>
            <select className={`${entrada} w-full`} aria-label="Filtrar por sistema" value={sistemaId} onChange={(e) => setSistemaId(e.target.value)}>
              <option value="">Todos os sistemas</option>
              {sistemas.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.sigla} · {s.nome}
                  {s.ativo ? "" : " (inativo)"}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-3 max-h-[60vh] overflow-y-auto">
            {erroLista && (
              <p className="px-2 py-4 text-center text-sm text-rose-300">
                {erroLista}{" "}
                <button type="button" onClick={atualizarLista} className="underline">
                  Tentar novamente
                </button>
              </p>
            )}
            {!erroLista && carregandoLista && resumos.length === 0 && (
              <p className="px-2 py-4 text-center text-sm text-neutral-500">Carregando…</p>
            )}
            {!erroLista && !carregandoLista && resumos.length === 0 && (
              <p className="px-2 py-4 text-center text-sm text-neutral-400">
                {filtrando ? "Nenhuma daily com esses filtros." : "Nenhuma daily registrada ainda."}
              </p>
            )}
            {!erroLista && resumos.length > 0 && (
              <DailyArvore
                arvore={arvore}
                selecionadoId={idSelecionado}
                dataSelecionada={daily?.dataReferencia ?? null}
                onSelecionar={(id) => navigate(`${BASE}/${id}`)}
              />
            )}
          </div>
        </aside>

        <div className="min-w-0 rounded-lg border border-line bg-surface p-5">
          {novo && (
            <>
              <h2 className="mb-4 text-base font-semibold text-white">Nova daily</h2>
              {prefill === null ? (
                <p className="text-sm text-neutral-500">Carregando membros do time…</p>
              ) : (
                <DailyEditor
                  key="nova"
                  daily={null}
                  conteudoInicial={prefill}
                  onCancelar={() => navigate(BASE)}
                  onSalva={(d) => {
                    setAviso({ tom: "ok", texto: "Daily salva." });
                    atualizarLista();
                    navigate(`${BASE}/${d.id}`);
                  }}
                />
              )}
            </>
          )}

          {!novo && idSelecionado && carregandoDaily && !daily && <p className="text-sm text-neutral-500">Carregando…</p>}

          {!novo && daily && editando && (
            <>
              <h2 className="mb-4 text-base font-semibold text-white">Editar daily de {dataDaily(daily.dataReferencia)}</h2>
              <DailyEditor
                key={daily.id}
                daily={daily}
                conteudoInicial=""
                onCancelar={() => setEditando(false)}
                onSalva={(d) => {
                  setDaily(d);
                  setEditando(false);
                  setAviso({ tom: "ok", texto: "Daily atualizada." });
                  atualizarLista();
                }}
              />
            </>
          )}

          {!novo && daily && !editando && (
            <article>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="flex flex-wrap items-center gap-2 text-base font-semibold text-white">
                    Daily de {dataDaily(daily.dataReferencia)}
                    {daily.sistemaSigla && <Badge tom="primary">{daily.sistemaSigla}</Badge>}
                    {daily.versaoCodigo && <Badge tom="violet">v{daily.versaoCodigo}</Badge>}
                  </h2>
                  <p className="mt-1 text-xs text-neutral-500">Atualizada em {formatarDataHoraDaily(daily.atualizadoEm)}</p>
                </div>
                <div className="flex flex-wrap gap-1">
                  <BotaoCopiar obterTexto={() => textoParaCopiar(daily)} />
                  <button type="button" className={botaoAcao} onClick={() => setEditando(true)}>
                    <Pencil className="h-3.5 w-3.5" /> Editar
                  </button>
                  <button type="button" className={botaoAcao} onClick={() => setExcluindo(true)}>
                    <Trash2 className="h-3.5 w-3.5" /> Excluir
                  </button>
                </div>
              </div>
              <div className="mt-4 rounded-md border border-line bg-base/60 px-4 py-3">
                <MarkdownPreview markdown={daily.conteudoMd} />
              </div>
              {daily.pontosAtencao.length > 0 && (
                <div className="mt-4">
                  <h3 className="mb-1 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    Pontos de atenção ({daily.pontosAtencao.length})
                  </h3>
                  <ul className="flex flex-wrap gap-1.5">
                    {daily.pontosAtencao.map((p) => (
                      <li
                        key={p.id}
                        className={`rounded-full border px-2 py-0.5 text-xs ${
                          p.severidade === "CRITICA"
                            ? "border-danger/40 bg-danger/10 text-rose-300"
                            : p.severidade === "ALTA"
                              ? "border-violet/40 bg-violet/10 text-violet-300"
                              : "border-teal/40 bg-teal/10 text-teal"
                        }`}
                      >
                        {p.titulo}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {daily.atividades.length > 0 && (
                <div className="mt-4">
                  <h3 className="mb-1 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    Atividades vinculadas ({daily.atividades.length})
                  </h3>
                  <ul className="flex flex-wrap gap-1.5">
                    {daily.atividades.map((a) => (
                      <li key={a.id} className="rounded-full border border-ok/30 bg-ok/10 px-2 py-0.5 text-xs text-ok">
                        {a.titulo}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </article>
          )}

          {!novo && !idSelecionado && (
            <p className="py-10 text-center text-sm text-neutral-400">
              Selecione uma daily no histórico ou clique em <strong className="text-neutral-200">Nova daily</strong>.
            </p>
          )}
        </div>
      </div>

      {excluindo && daily && (
        <ExcluirDailyModal
          daily={daily}
          onFechar={() => setExcluindo(false)}
          onExcluida={() => {
            setExcluindo(false);
            setAviso({ tom: "ok", texto: "Daily excluída." });
            atualizarLista();
            navigate(BASE);
          }}
        />
      )}
    </section>
  );
}
