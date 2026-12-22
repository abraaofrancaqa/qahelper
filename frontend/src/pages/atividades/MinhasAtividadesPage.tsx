import { Fragment, useEffect, useState } from "react";
import { AlertTriangle, ChevronRight, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Badge, type TomBadge } from "../../components/Badge";
import { MarkdownPreview } from "../../components/MarkdownPreview";
import { useDebounce } from "../../hooks/useDebounce";
import { alterarStatusAtividade, listarAtividades } from "../../services/atividadesApi";
import { listarMembros } from "../../services/membrosApi";
import { listarSistemas } from "../../services/sistemasApi";
import { listarVersoes } from "../../services/versoesApi";
import {
  infoDaPrioridade,
  infoDoStatus,
  PRIORIDADES,
  STATUS_ATIVIDADE,
  type Atividade,
  type PrioridadeAtividade,
  type StatusAtividade,
} from "../../types/atividade";
import type { Membro } from "../../types/membro";
import type { Sistema } from "../../types/sistema";
import type { Versao } from "../../types/versao";
import { formatarInstante } from "../../utils/dataHora";
import { mensagemDe } from "../../utils/erros";
import { AtividadeFormModal } from "./AtividadeFormModal";
import { ExcluirAtividadeModal } from "./ExcluirAtividadeModal";
import { PontoAtencaoFormModal } from "./PontoAtencaoFormModal";

const entrada = "rounded-md border border-line bg-base px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500";
const botaoAcao = "inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-neutral-300 hover:bg-white/10 hover:text-white";

const COR_STATUS: Record<TomBadge, string> = {
  ok: "border-ok/40 bg-ok/15 text-ok",
  violet: "border-violet/40 bg-violet/15 text-violet-300",
  danger: "border-danger/40 bg-danger/15 text-rose-300",
  teal: "border-teal/40 bg-teal/15 text-teal",
  primary: "border-primary/40 bg-primary/15 text-blue-300",
  neutral: "border-line bg-white/5 text-neutral-300",
};

interface Aviso {
  tom: "ok" | "erro";
  texto: string;
}

export function MinhasAtividadesPage() {
  const [busca, setBusca] = useState("");
  const buscaDebounced = useDebounce(busca, 300);
  const [status, setStatus] = useState<StatusAtividade | "">("");
  const [prioridade, setPrioridade] = useState<PrioridadeAtividade | "">("");
  const [sistemaId, setSistemaId] = useState("");
  const [versaoId, setVersaoId] = useState("");
  const [membroId, setMembroId] = useState("");

  const [sistemas, setSistemas] = useState<Sistema[]>([]);
  const [versoes, setVersoes] = useState<Versao[]>([]);
  const [membros, setMembros] = useState<Membro[]>([]);

  const [atividades, setAtividades] = useState<Atividade[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [recarregar, setRecarregar] = useState(0);
  const [expandida, setExpandida] = useState<string | null>(null);

  const [form, setForm] = useState<{ atividade: Atividade | null } | null>(null);
  const [excluindo, setExcluindo] = useState<Atividade | null>(null);
  const [escalando, setEscalando] = useState<Atividade | null>(null);
  const [aviso, setAviso] = useState<Aviso | null>(null);

  useEffect(() => {
    let cancelado = false;
    Promise.all([
      listarSistemas({ busca: "", tipo: "", status: "todos" }),
      listarMembros({ busca: "", papel: "", status: "todos" }),
    ])
      .then(([s, m]) => {
        if (cancelado) return;
        setSistemas(s);
        setMembros(m);
      })
      .catch(() => undefined);
    return () => {
      cancelado = true;
    };
  }, []);

  useEffect(() => {
    if (!sistemaId) {
      setVersoes([]);
      return;
    }
    let cancelado = false;
    listarVersoes({ sistemaId, status: "", incluirArquivadas: true, de: "", ate: "", busca: "" })
      .then((d) => !cancelado && setVersoes(d))
      .catch(() => !cancelado && setVersoes([]));
    return () => {
      cancelado = true;
    };
  }, [sistemaId]);

  useEffect(() => {
    let cancelado = false;
    setCarregando(true);
    listarAtividades({ busca: buscaDebounced, status, prioridade, sistemaId, versaoId, membroId })
      .then((d) => {
        if (cancelado) return;
        setAtividades(d);
        setErro(null);
      })
      .catch((e) => !cancelado && setErro(mensagemDe(e)))
      .finally(() => !cancelado && setCarregando(false));
    return () => {
      cancelado = true;
    };
  }, [buscaDebounced, status, prioridade, sistemaId, versaoId, membroId, recarregar]);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 4000);
    return () => clearTimeout(t);
  }, [aviso]);

  const atualizarLista = () => setRecarregar((n) => n + 1);

  async function mudarStatus(a: Atividade, novo: StatusAtividade) {
    if (novo === a.status) return;
    try {
      await alterarStatusAtividade(a.id, novo);
      atualizarLista();
    } catch (e) {
      setAviso({ tom: "erro", texto: mensagemDe(e) });
    }
  }

  return (
    <section>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-neutral-500">Atividades</p>
          <h1 className="mt-1 text-xl font-semibold text-white">Minhas Atividades</h1>
          <p className="mt-1 text-sm text-neutral-400">Tarefas do time de QA. As finalizadas alimentam o botão Atividades da daily.</p>
        </div>
        <button
          type="button"
          onClick={() => setForm({ atividade: null })}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-white hover:bg-primary-hover"
        >
          <Plus className="h-4 w-4" /> Nova atividade
        </button>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-neutral-500" />
          <input
            className={`${entrada} w-56 pl-9`}
            placeholder="Título ou descrição"
            aria-label="Buscar atividades"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        <select className={entrada} aria-label="Filtrar por status" value={status} onChange={(e) => setStatus(e.target.value as StatusAtividade | "")}>
          <option value="">Todos os status</option>
          {STATUS_ATIVIDADE.map((s) => (
            <option key={s.valor} value={s.valor}>
              {s.rotulo}
            </option>
          ))}
        </select>
        <select className={entrada} aria-label="Filtrar por prioridade" value={prioridade} onChange={(e) => setPrioridade(e.target.value as PrioridadeAtividade | "")}>
          <option value="">Todas as prioridades</option>
          {PRIORIDADES.map((p) => (
            <option key={p.valor} value={p.valor}>
              {p.rotulo}
            </option>
          ))}
        </select>
        <select className={entrada} aria-label="Filtrar por responsável" value={membroId} onChange={(e) => setMembroId(e.target.value)}>
          <option value="">Todos os responsáveis</option>
          {membros.map((m) => (
            <option key={m.id} value={m.id}>
              {m.nome}
              {m.ativo ? "" : " (inativo)"}
            </option>
          ))}
        </select>
        <select
          className={entrada}
          aria-label="Filtrar por sistema"
          value={sistemaId}
          onChange={(e) => {
            setSistemaId(e.target.value);
            setVersaoId("");
          }}
        >
          <option value="">Todos os sistemas</option>
          {sistemas.map((s) => (
            <option key={s.id} value={s.id}>
              {s.sigla} · {s.nome}
              {s.ativo ? "" : " (inativo)"}
            </option>
          ))}
        </select>
        <select className={entrada} aria-label="Filtrar por versão" value={versaoId} disabled={!sistemaId} onChange={(e) => setVersaoId(e.target.value)}>
          <option value="">{sistemaId ? "Todas as versões" : "Versão (escolha um sistema)"}</option>
          {versoes.map((v) => (
            <option key={v.id} value={v.id}>
              {v.codigoVersao}
            </option>
          ))}
        </select>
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

      <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-surface">
        <table className="w-full min-w-[60rem] text-left text-sm">
          <thead className="text-xs text-neutral-400">
            <tr>
              <th className="px-4 py-3 font-medium">Atividade</th>
              <th className="px-4 py-3 font-medium">Responsável</th>
              <th className="px-4 py-3 font-medium">Sistema</th>
              <th className="px-4 py-3 font-medium">Prioridade</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Concluída em</th>
              <th className="px-4 py-3 text-right font-medium">Ações</th>
            </tr>
          </thead>
          <tbody>
            {erro && (
              <tr>
                <td colSpan={7} className="border-t border-line px-4 py-6 text-center text-rose-300">
                  {erro}{" "}
                  <button type="button" onClick={atualizarLista} className="underline">
                    Tentar novamente
                  </button>
                </td>
              </tr>
            )}
            {!erro && carregando && atividades.length === 0 && (
              <tr>
                <td colSpan={7} className="border-t border-line px-4 py-6 text-center text-neutral-500">
                  Carregando…
                </td>
              </tr>
            )}
            {!erro && !carregando && atividades.length === 0 && (
              <tr>
                <td colSpan={7} className="border-t border-line px-4 py-8 text-center text-neutral-400">
                  Nenhuma atividade encontrada. Ajuste os filtros ou crie a primeira atividade.
                </td>
              </tr>
            )}

            {!erro &&
              atividades.map((a) => {
                const prio = infoDaPrioridade(a.prioridade);
                const aberta = expandida === a.id;
                return (
                  <Fragment key={a.id}>
                    <tr className="border-t border-line align-middle">
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => setExpandida(aberta ? null : a.id)}
                          aria-expanded={aberta}
                          className="flex items-start gap-1 text-left"
                        >
                          <ChevronRight className={`mt-0.5 h-3.5 w-3.5 shrink-0 transition-transform ${aberta ? "rotate-90" : ""}`} />
                          <span className="font-medium text-white">{a.titulo}</span>
                        </button>
                      </td>
                      <td className="px-4 py-3 text-neutral-300">{a.membroNome}</td>
                      <td className="px-4 py-3 text-neutral-300">
                        {a.sistemaSigla ? (
                          <>
                            <span className="font-mono text-xs">{a.sistemaSigla}</span>
                            {a.versaoCodigo && <span className="ml-1 text-xs text-neutral-500">v{a.versaoCodigo}</span>}
                          </>
                        ) : (
                          <span className="text-neutral-600">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <Badge tom={prio.tom}>{prio.rotulo}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`Status de ${a.titulo}`}
                          value={a.status}
                          onChange={(e) => mudarStatus(a, e.target.value as StatusAtividade)}
                          className={`rounded-full border px-2 py-1 text-xs font-medium ${COR_STATUS[infoDoStatus(a.status).tom]}`}
                        >
                          {STATUS_ATIVIDADE.map((s) => (
                            <option key={s.valor} value={s.valor} className="bg-base text-neutral-100">
                              {s.rotulo}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-neutral-300">{formatarInstante(a.dataConclusao)}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          {a.status !== "FINALIZADA" && (a.status === "BLOQUEADA" || a.prioridade === "CRITICA") && (
                            <button type="button" className={botaoAcao} onClick={() => setEscalando(a)} title="Registrar como ponto de atenção">
                              <AlertTriangle className="h-3.5 w-3.5" /> Escalar
                            </button>
                          )}
                          <button type="button" className={botaoAcao} onClick={() => setForm({ atividade: a })}>
                            <Pencil className="h-3.5 w-3.5" /> Editar
                          </button>
                          <button type="button" className={botaoAcao} onClick={() => setExcluindo(a)}>
                            <Trash2 className="h-3.5 w-3.5" /> Excluir
                          </button>
                        </div>
                      </td>
                    </tr>
                    {aberta && (
                      <tr className="bg-base/60">
                        <td colSpan={7} className="px-4 py-3">
                          <MarkdownPreview markdown={a.descricaoMd ?? ""} />
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
          </tbody>
        </table>
      </div>

      {form && (
        <AtividadeFormModal
          atividade={form.atividade}
          onFechar={() => setForm(null)}
          onSalva={(a, criada) => {
            setForm(null);
            setAviso({ tom: "ok", texto: criada ? `"${a.titulo}" criada.` : `"${a.titulo}" atualizada.` });
            atualizarLista();
          }}
        />
      )}

      {escalando && (
        <PontoAtencaoFormModal
          ponto={null}
          prefill={{
            titulo: escalando.titulo,
            sistemaId: escalando.sistemaId,
            versaoId: escalando.versaoId,
            responsavelId: escalando.membroId,
            severidade: escalando.prioridade === "CRITICA" ? "CRITICA" : "ALTA",
            origemAtividade: { id: escalando.id, titulo: escalando.titulo },
          }}
          onFechar={() => setEscalando(null)}
          onSalvo={(ponto) => {
            setEscalando(null);
            setAviso({ tom: "ok", texto: `Ponto de atenção "${ponto.titulo}" registrado a partir da atividade.` });
          }}
        />
      )}

      {excluindo && (
        <ExcluirAtividadeModal
          atividade={excluindo}
          onFechar={() => setExcluindo(null)}
          onExcluida={() => {
            setExcluindo(null);
            setAviso({ tom: "ok", texto: "Atividade excluída." });
            atualizarLista();
          }}
        />
      )}
    </section>
  );
}
