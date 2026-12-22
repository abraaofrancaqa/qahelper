import { Fragment, useEffect, useState } from "react";
import { ChevronRight, Pencil, Plus, Search } from "lucide-react";
import { Badge, type TomBadge } from "../../components/Badge";
import { MarkdownPreview } from "../../components/MarkdownPreview";
import { useDebounce } from "../../hooks/useDebounce";
import { alterarStatusPonto, listarPontos, type FiltroStatusPonto } from "../../services/pontosAtencaoApi";
import { listarSistemas } from "../../services/sistemasApi";
import { listarVersoes } from "../../services/versoesApi";
import {
  infoDaSeveridade,
  infoDoStatusPonto,
  SEVERIDADES,
  STATUS_PONTO,
  type PontoAtencao,
  type SeveridadePonto,
  type StatusPonto,
} from "../../types/pontoAtencao";
import type { Sistema } from "../../types/sistema";
import type { Versao } from "../../types/versao";
import { formatarInstante } from "../../utils/dataHora";
import { mensagemDe } from "../../utils/erros";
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

export function PontosAtencaoPage() {
  const [busca, setBusca] = useState("");
  const buscaDebounced = useDebounce(busca, 300);
  const [status, setStatus] = useState<FiltroStatusPonto>("ABERTOS");
  const [severidade, setSeveridade] = useState<SeveridadePonto | "">("");
  const [sistemaId, setSistemaId] = useState("");
  const [versaoId, setVersaoId] = useState("");

  const [sistemas, setSistemas] = useState<Sistema[]>([]);
  const [versoes, setVersoes] = useState<Versao[]>([]);
  const [pontos, setPontos] = useState<PontoAtencao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [recarregar, setRecarregar] = useState(0);
  const [expandido, setExpandido] = useState<string | null>(null);

  const [form, setForm] = useState<{ ponto: PontoAtencao | null } | null>(null);
  const [aviso, setAviso] = useState<Aviso | null>(null);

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
    listarPontos({ busca: buscaDebounced, status, severidade, sistemaId, versaoId })
      .then((d) => {
        if (cancelado) return;
        setPontos(d);
        setErro(null);
      })
      .catch((e) => !cancelado && setErro(mensagemDe(e)))
      .finally(() => !cancelado && setCarregando(false));
    return () => {
      cancelado = true;
    };
  }, [buscaDebounced, status, severidade, sistemaId, versaoId, recarregar]);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 4000);
    return () => clearTimeout(t);
  }, [aviso]);

  const atualizarLista = () => setRecarregar((n) => n + 1);

  async function mudarStatus(p: PontoAtencao, novo: StatusPonto) {
    if (novo === p.status) return;
    try {
      await alterarStatusPonto(p.id, novo);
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
          <h1 className="mt-1 text-xl font-semibold text-white">Pontos de atenção</h1>
          <p className="mt-1 text-sm text-neutral-400">Riscos, bloqueios e prioridades que pedem ação rápida. Os abertos alimentam a daily.</p>
        </div>
        <button
          type="button"
          onClick={() => setForm({ ponto: null })}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-white hover:bg-primary-hover"
        >
          <Plus className="h-4 w-4" /> Novo ponto
        </button>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-neutral-500" />
          <input
            className={`${entrada} w-56 pl-9`}
            placeholder="Título ou detalhes"
            aria-label="Buscar pontos de atenção"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        <select className={entrada} aria-label="Filtrar por status" value={status} onChange={(e) => setStatus(e.target.value as FiltroStatusPonto)}>
          <option value="ABERTOS">Abertos e em tratamento</option>
          {STATUS_PONTO.map((s) => (
            <option key={s.valor} value={s.valor}>
              Somente {s.rotulo.toLowerCase()}
            </option>
          ))}
          <option value="TODOS">Todos (incluindo encerrados)</option>
        </select>
        <select className={entrada} aria-label="Filtrar por severidade" value={severidade} onChange={(e) => setSeveridade(e.target.value as SeveridadePonto | "")}>
          <option value="">Todas as severidades</option>
          {SEVERIDADES.map((s) => (
            <option key={s.valor} value={s.valor}>
              {s.rotulo}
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
        <table className="w-full min-w-[56rem] text-left text-sm">
          <thead className="text-xs text-neutral-400">
            <tr>
              <th className="px-4 py-3 font-medium">Ponto de atenção</th>
              <th className="px-4 py-3 font-medium">Severidade</th>
              <th className="px-4 py-3 font-medium">Contexto</th>
              <th className="px-4 py-3 font-medium">Responsável</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Atualizado</th>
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
            {!erro && carregando && pontos.length === 0 && (
              <tr>
                <td colSpan={7} className="border-t border-line px-4 py-6 text-center text-neutral-500">
                  Carregando…
                </td>
              </tr>
            )}
            {!erro && !carregando && pontos.length === 0 && (
              <tr>
                <td colSpan={7} className="border-t border-line px-4 py-8 text-center text-neutral-400">
                  Nenhum ponto de atenção encontrado. Ajuste os filtros ou registre o primeiro ponto.
                </td>
              </tr>
            )}

            {!erro &&
              pontos.map((p) => {
                const sev = infoDaSeveridade(p.severidade);
                const aberto = expandido === p.id;
                const encerrado = p.status === "RESOLVIDO" || p.status === "DESCARTADO";
                return (
                  <Fragment key={p.id}>
                    <tr className="border-t border-line align-middle">
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => setExpandido(aberto ? null : p.id)}
                          aria-expanded={aberto}
                          className="flex items-start gap-1 text-left"
                        >
                          <ChevronRight className={`mt-0.5 h-3.5 w-3.5 shrink-0 transition-transform ${aberto ? "rotate-90" : ""}`} />
                          <span className={`font-medium ${encerrado ? "text-neutral-500" : "text-white"}`}>{p.titulo}</span>
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <Badge tom={sev.tom}>{sev.rotulo}</Badge>
                      </td>
                      <td className="px-4 py-3 text-neutral-300">
                        {p.sistemaSigla || p.ambienteCodigo ? (
                          <span className="text-xs">
                            <span className="font-mono">{p.sistemaSigla ?? "—"}</span>
                            {p.versaoCodigo && <span className="ml-1 text-neutral-500">v{p.versaoCodigo}</span>}
                            {p.ambienteCodigo && <span className="ml-1 text-neutral-500">· {p.ambienteCodigo}</span>}
                          </span>
                        ) : (
                          <span className="text-neutral-600">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-neutral-300">{p.responsavelNome ?? <span className="text-neutral-600">—</span>}</td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`Status de ${p.titulo}`}
                          value={p.status}
                          onChange={(e) => mudarStatus(p, e.target.value as StatusPonto)}
                          className={`rounded-full border px-2 py-1 text-xs font-medium ${COR_STATUS[infoDoStatusPonto(p.status).tom]}`}
                        >
                          {STATUS_PONTO.map((s) => (
                            <option key={s.valor} value={s.valor} className="bg-base text-neutral-100">
                              {s.rotulo}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-neutral-300">{formatarInstante(p.atualizadoEm)}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end">
                          <button type="button" className={botaoAcao} onClick={() => setForm({ ponto: p })}>
                            <Pencil className="h-3.5 w-3.5" /> Editar
                          </button>
                        </div>
                      </td>
                    </tr>
                    {aberto && (
                      <tr className="bg-base/60">
                        <td colSpan={7} className="px-4 py-3">
                          {p.origemAtividadeTitulo && (
                            <p className="mb-2 text-xs text-neutral-500">
                              Origem: atividade <span className="text-neutral-300">{p.origemAtividadeTitulo}</span>
                            </p>
                          )}
                          <MarkdownPreview markdown={p.detalhesMd} />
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
        <PontoAtencaoFormModal
          ponto={form.ponto}
          onFechar={() => setForm(null)}
          onSalvo={(p, criado) => {
            setForm(null);
            setAviso({ tom: "ok", texto: criado ? `"${p.titulo}" registrado.` : `"${p.titulo}" atualizado.` });
            atualizarLista();
          }}
        />
      )}
    </section>
  );
}
