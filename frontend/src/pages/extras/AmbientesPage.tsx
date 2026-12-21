import { Fragment, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ChevronRight, ExternalLink, Pencil, Plus, Power, RotateCcw, Search } from "lucide-react";
import { Badge } from "../../components/Badge";
import { MarkdownPreview } from "../../components/MarkdownPreview";
import { useDebounce } from "../../hooks/useDebounce";
import { listarAmbientes, reativarAmbiente } from "../../services/ambientesApi";
import { listarSistemas } from "../../services/sistemasApi";
import { infoDoTipo, TIPOS_AMBIENTE, type Ambiente, type StatusAmbienteFiltro, type TipoAmbiente } from "../../types/ambiente";
import type { Sistema } from "../../types/sistema";
import { mensagemDe } from "../../utils/erros";
import { AmbienteFormModal } from "./AmbienteFormModal";
import { InativarAmbienteModal } from "./InativarAmbienteModal";

const entrada = "rounded-md border border-line bg-base px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500";
const botaoAcao = "inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-neutral-300 hover:bg-white/10 hover:text-white";

interface Aviso {
  tom: "ok" | "erro";
  texto: string;
}

export function AmbientesPage() {
  const [params] = useSearchParams();

  const [sistemas, setSistemas] = useState<Sistema[]>([]);
  const [sistemaId, setSistemaId] = useState(params.get("sistema") ?? "");
  const [tipo, setTipo] = useState<TipoAmbiente | "">("");
  const [status, setStatus] = useState<StatusAmbienteFiltro>("ativos");
  const [busca, setBusca] = useState("");
  const buscaDebounced = useDebounce(busca, 300);

  const [ambientes, setAmbientes] = useState<Ambiente[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [recarregar, setRecarregar] = useState(0);
  const [expandido, setExpandido] = useState<string | null>(null);

  const [form, setForm] = useState<{ ambiente: Ambiente | null } | null>(null);
  const [inativando, setInativando] = useState<Ambiente | null>(null);
  const [aviso, setAviso] = useState<Aviso | null>(null);

  // Todos os sistemas (inclusive inativos) para filtrar o histórico.
  useEffect(() => {
    let cancelado = false;
    listarSistemas({ busca: "", tipo: "", status: "todos" })
      .then((d) => {
        if (cancelado) return;
        setSistemas(d);
        setSistemaId((atual) => (atual && !d.some((s) => s.id === atual) ? "" : atual));
      })
      .catch(() => undefined);
    return () => {
      cancelado = true;
    };
  }, []);

  useEffect(() => {
    let cancelado = false;
    setCarregando(true);
    listarAmbientes({ sistemaId, tipo, status, busca: buscaDebounced })
      .then((d) => {
        if (cancelado) return;
        setAmbientes(d);
        setErro(null);
      })
      .catch((e) => !cancelado && setErro(mensagemDe(e)))
      .finally(() => !cancelado && setCarregando(false));
    return () => {
      cancelado = true;
    };
  }, [sistemaId, tipo, status, buscaDebounced, recarregar]);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 4000);
    return () => clearTimeout(t);
  }, [aviso]);

  const atualizarLista = () => setRecarregar((n) => n + 1);
  const rotulo = (a: Ambiente) => `${a.sistemaSigla} · ${a.codigo}`;

  async function reativar(a: Ambiente) {
    try {
      await reativarAmbiente(a.id);
      setAviso({ tom: "ok", texto: `${rotulo(a)} reativado.` });
      atualizarLista();
    } catch (e) {
      setAviso({ tom: "erro", texto: mensagemDe(e) });
    }
  }

  return (
    <section>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-neutral-500">Extras</p>
          <h1 className="mt-1 text-xl font-semibold text-white">Ambientes</h1>
          <p className="mt-1 text-sm text-neutral-400">DEV, HMG, Sandbox e PRD de cada sistema, com a URL base de cada um.</p>
        </div>
        <button
          type="button"
          onClick={() => setForm({ ambiente: null })}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-white hover:bg-primary-hover"
        >
          <Plus className="h-4 w-4" /> Cadastrar ambiente
        </button>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <select className={entrada} aria-label="Filtrar por sistema" value={sistemaId} onChange={(e) => setSistemaId(e.target.value)}>
          <option value="">Todos os sistemas</option>
          {sistemas.map((s) => (
            <option key={s.id} value={s.id}>
              {s.sigla} · {s.nome}
              {s.ativo ? "" : " (inativo)"}
            </option>
          ))}
        </select>
        <select className={entrada} aria-label="Filtrar por tipo" value={tipo} onChange={(e) => setTipo(e.target.value as TipoAmbiente | "")}>
          <option value="">Todos os tipos</option>
          {TIPOS_AMBIENTE.map((t) => (
            <option key={t.valor} value={t.valor}>
              {t.rotulo}
            </option>
          ))}
        </select>
        <select className={entrada} aria-label="Filtrar por status" value={status} onChange={(e) => setStatus(e.target.value as StatusAmbienteFiltro)}>
          <option value="ativos">Ativos</option>
          <option value="inativos">Inativos</option>
          <option value="todos">Todos</option>
        </select>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-neutral-500" />
          <input
            className={`${entrada} w-64 pl-9`}
            placeholder="Nome, código ou URL"
            aria-label="Buscar ambientes"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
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
        <table className="w-full min-w-[52rem] text-left text-sm">
          <thead className="text-xs text-neutral-400">
            <tr>
              <th className="px-4 py-3 font-medium">Sistema</th>
              <th className="px-4 py-3 font-medium">Ambiente</th>
              <th className="px-4 py-3 font-medium">Tipo</th>
              <th className="px-4 py-3 font-medium">URL base</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Ações</th>
            </tr>
          </thead>
          <tbody>
            {erro && (
              <tr>
                <td colSpan={6} className="border-t border-line px-4 py-6 text-center text-rose-300">
                  {erro}{" "}
                  <button type="button" onClick={atualizarLista} className="underline">
                    Tentar novamente
                  </button>
                </td>
              </tr>
            )}
            {!erro && carregando && ambientes.length === 0 && (
              <tr>
                <td colSpan={6} className="border-t border-line px-4 py-6 text-center text-neutral-500">
                  Carregando…
                </td>
              </tr>
            )}
            {!erro && !carregando && ambientes.length === 0 && (
              <tr>
                <td colSpan={6} className="border-t border-line px-4 py-8 text-center text-neutral-400">
                  Nenhum ambiente encontrado. Ajuste os filtros ou cadastre o primeiro ambiente.
                </td>
              </tr>
            )}

            {!erro &&
              ambientes.map((a) => {
                const info = infoDoTipo(a.tipo);
                const aberto = expandido === a.id;
                return (
                  <Fragment key={a.id}>
                    <tr className="border-t border-line align-middle">
                      <td className={`px-4 py-3 ${a.ativo ? "text-neutral-200" : "text-neutral-500"}`}>
                        <span className="font-mono text-xs">{a.sistemaSigla}</span>
                        <span className="ml-2">{a.sistemaNome}</span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => setExpandido(aberto ? null : a.id)}
                          aria-expanded={aberto}
                          className={`flex items-center gap-1 text-left ${a.ativo ? "text-white" : "text-neutral-500"}`}
                        >
                          <ChevronRight className={`h-3.5 w-3.5 shrink-0 transition-transform ${aberto ? "rotate-90" : ""}`} />
                          <span>
                            <span className="font-mono font-medium">{a.codigo}</span>
                            <span className="ml-2 text-neutral-400">{a.nome}</span>
                          </span>
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <Badge tom={info.tom}>{info.rotulo}</Badge>
                      </td>
                      <td className="max-w-[16rem] px-4 py-3">
                        {a.baseUrl ? (
                          <a
                            href={a.baseUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={a.baseUrl}
                            className="inline-flex max-w-full items-center gap-1 text-blue-300 hover:underline"
                          >
                            <span className="truncate">{a.baseUrl}</span>
                            <ExternalLink className="h-3 w-3 shrink-0" />
                          </a>
                        ) : (
                          <span className="text-neutral-600">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <Badge tom={a.ativo ? "ok" : "danger"}>{a.ativo ? "Ativo" : "Inativo"}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <button type="button" className={botaoAcao} onClick={() => setForm({ ambiente: a })}>
                            <Pencil className="h-3.5 w-3.5" /> Editar
                          </button>
                          {a.ativo ? (
                            <button type="button" className={botaoAcao} onClick={() => setInativando(a)}>
                              <Power className="h-3.5 w-3.5" /> Inativar
                            </button>
                          ) : (
                            <button type="button" className={botaoAcao} onClick={() => reativar(a)}>
                              <RotateCcw className="h-3.5 w-3.5" /> Reativar
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                    {aberto && (
                      <tr className="bg-base/60">
                        <td colSpan={6} className="px-4 py-3">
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
        <AmbienteFormModal
          ambiente={form.ambiente}
          sistemaInicialId={sistemaId}
          onFechar={() => setForm(null)}
          onSalvo={(a, criado) => {
            setForm(null);
            setAviso({ tom: "ok", texto: criado ? `${rotulo(a)} cadastrado.` : `${rotulo(a)} atualizado.` });
            atualizarLista();
          }}
        />
      )}

      {inativando && (
        <InativarAmbienteModal
          ambiente={inativando}
          onFechar={() => setInativando(null)}
          onInativado={(a) => {
            setInativando(null);
            setAviso({ tom: "ok", texto: `${rotulo(a)} inativado.` });
            atualizarLista();
          }}
        />
      )}
    </section>
  );
}
