import { Fragment, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Archive, CheckCircle2, ChevronRight, Pencil, Plus, RotateCcw, Search } from "lucide-react";
import { Badge } from "../../components/Badge";
import { MarkdownPreview } from "../../components/MarkdownPreview";
import { useDebounce } from "../../hooks/useDebounce";
import { listarSistemas } from "../../services/sistemasApi";
import { listarVersoes, reativarVersao } from "../../services/versoesApi";
import type { Sistema } from "../../types/sistema";
import { infoDoStatus, STATUS_VERSAO, type StatusVersao, type Versao } from "../../types/versao";
import { formatarData } from "../../utils/datas";
import { mensagemDe } from "../../utils/erros";
import { ArquivarVersaoModal } from "./ArquivarVersaoModal";
import { LiberarVersaoModal } from "./LiberarVersaoModal";
import { VersaoFormModal } from "./VersaoFormModal";

const entrada = "rounded-md border border-line bg-base px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500";
const botaoAcao = "inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-neutral-300 hover:bg-white/10 hover:text-white";

interface Aviso {
  tom: "ok" | "erro";
  texto: string;
}

export function VersoesPage() {
  const [params] = useSearchParams();

  const [sistemas, setSistemas] = useState<Sistema[]>([]);
  const [sistemaId, setSistemaId] = useState(params.get("sistema") ?? "");
  const [status, setStatus] = useState<StatusVersao | "">("");
  const [incluirArquivadas, setIncluirArquivadas] = useState(false);
  const [de, setDe] = useState("");
  const [ate, setAte] = useState("");
  const [busca, setBusca] = useState("");
  const buscaDebounced = useDebounce(busca, 300);

  const [versoes, setVersoes] = useState<Versao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [recarregar, setRecarregar] = useState(0);
  const [expandida, setExpandida] = useState<string | null>(null);

  const [form, setForm] = useState<{ versao: Versao | null } | null>(null);
  const [liberando, setLiberando] = useState<Versao | null>(null);
  const [arquivando, setArquivando] = useState<Versao | null>(null);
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
    listarVersoes({ sistemaId, status, incluirArquivadas, de, ate, busca: buscaDebounced })
      .then((d) => {
        if (cancelado) return;
        setVersoes(d);
        setErro(null);
      })
      .catch((e) => !cancelado && setErro(mensagemDe(e)))
      .finally(() => !cancelado && setCarregando(false));
    return () => {
      cancelado = true;
    };
  }, [sistemaId, status, incluirArquivadas, de, ate, buscaDebounced, recarregar]);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 4000);
    return () => clearTimeout(t);
  }, [aviso]);

  const atualizarLista = () => setRecarregar((n) => n + 1);
  const rotulo = (v: Versao) => `${v.sistemaSigla} ${v.codigoVersao}`;

  async function reativar(v: Versao) {
    try {
      await reativarVersao(v.id);
      setAviso({ tom: "ok", texto: `${rotulo(v)} reativada.` });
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
          <h1 className="mt-1 text-xl font-semibold text-white">Versões</h1>
          <p className="mt-1 text-sm text-neutral-400">Releases de cada sistema, da previsão à liberação.</p>
        </div>
        <button
          type="button"
          onClick={() => setForm({ versao: null })}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-white hover:bg-primary-hover"
        >
          <Plus className="h-4 w-4" /> Cadastrar versão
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
        <select className={entrada} aria-label="Filtrar por status" value={status} onChange={(e) => setStatus(e.target.value as StatusVersao | "")}>
          <option value="">Todos os status</option>
          {STATUS_VERSAO.map((s) => (
            <option key={s.valor} value={s.valor}>
              {s.rotulo}
            </option>
          ))}
        </select>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-neutral-500" />
          <input
            className={`${entrada} w-56 pl-9`}
            placeholder="Código ou nome"
            aria-label="Buscar por código ou nome"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        <label className="flex items-center gap-2 text-sm text-neutral-300">
          De
          <input type="date" className={entrada} aria-label="Período inicial" value={de} onChange={(e) => setDe(e.target.value)} />
        </label>
        <label className="flex items-center gap-2 text-sm text-neutral-300">
          Até
          <input type="date" className={entrada} aria-label="Período final" value={ate} onChange={(e) => setAte(e.target.value)} />
        </label>
        <label className="flex items-center gap-2 text-sm text-neutral-300">
          <input type="checkbox" checked={incluirArquivadas} onChange={(e) => setIncluirArquivadas(e.target.checked)} />
          Incluir arquivadas
        </label>
      </div>
      <p className="mt-2 text-xs text-neutral-500">O período considera a data de liberação ou, na falta dela, a data prevista.</p>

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
              <th className="px-4 py-3 font-medium">Sistema</th>
              <th className="px-4 py-3 font-medium">Versão</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Prevista</th>
              <th className="px-4 py-3 font-medium">Liberação</th>
              <th className="px-4 py-3 font-medium">Vínculos</th>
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
            {!erro && carregando && versoes.length === 0 && (
              <tr>
                <td colSpan={7} className="border-t border-line px-4 py-6 text-center text-neutral-500">
                  Carregando…
                </td>
              </tr>
            )}
            {!erro && !carregando && versoes.length === 0 && (
              <tr>
                <td colSpan={7} className="border-t border-line px-4 py-8 text-center text-neutral-400">
                  Nenhuma versão encontrada. Ajuste os filtros ou cadastre a primeira versão.
                </td>
              </tr>
            )}

            {!erro &&
              versoes.map((v) => {
                const info = infoDoStatus(v.status);
                const aberta = expandida === v.id;
                const podeLiberar = v.status === "PLANEJADA" || v.status === "EM_TESTE";
                return (
                  <Fragment key={v.id}>
                    <tr className="border-t border-line align-middle">
                      <td className={`px-4 py-3 ${v.ativo ? "text-neutral-200" : "text-neutral-500"}`}>
                        <span className="font-mono text-xs">{v.sistemaSigla}</span>
                        <span className="ml-2">{v.sistemaNome}</span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => setExpandida(aberta ? null : v.id)}
                          aria-expanded={aberta}
                          className={`flex items-center gap-1 text-left ${v.ativo ? "text-white" : "text-neutral-500"}`}
                        >
                          <ChevronRight className={`h-3.5 w-3.5 shrink-0 transition-transform ${aberta ? "rotate-90" : ""}`} />
                          <span>
                            <span className="font-mono font-medium">{v.codigoVersao}</span>
                            {v.nome && <span className="ml-2 text-neutral-400">{v.nome}</span>}
                          </span>
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <Badge tom={info.tom}>{info.rotulo}</Badge>
                      </td>
                      <td className="px-4 py-3 text-neutral-300">{formatarData(v.dataPrevistaRelease)}</td>
                      <td className="px-4 py-3 text-neutral-300">{formatarData(v.dataLiberacao)}</td>
                      <td className="px-4 py-3">
                        {v.vinculos.length === 0 ? (
                          <span className="text-neutral-600">—</span>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {v.vinculos.map((x) => (
                              <Badge key={x.nome}>
                                {x.nome} {x.quantidade}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap justify-end gap-1">
                          <button type="button" className={botaoAcao} onClick={() => setForm({ versao: v })}>
                            <Pencil className="h-3.5 w-3.5" /> Editar
                          </button>
                          {podeLiberar && (
                            <button type="button" className={botaoAcao} onClick={() => setLiberando(v)}>
                              <CheckCircle2 className="h-3.5 w-3.5" /> Liberar
                            </button>
                          )}
                          {v.status === "ARQUIVADA" ? (
                            <button type="button" className={botaoAcao} onClick={() => reativar(v)}>
                              <RotateCcw className="h-3.5 w-3.5" /> Reativar
                            </button>
                          ) : (
                            <button type="button" className={botaoAcao} onClick={() => setArquivando(v)}>
                              <Archive className="h-3.5 w-3.5" /> Arquivar
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                    {aberta && (
                      <tr className="bg-base/60">
                        <td colSpan={7} className="px-4 py-3">
                          <MarkdownPreview markdown={v.notasMd ?? ""} />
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
        <VersaoFormModal
          versao={form.versao}
          sistemaInicialId={sistemaId}
          onFechar={() => setForm(null)}
          onSalva={(v, criada) => {
            setForm(null);
            setAviso({ tom: "ok", texto: criada ? `${rotulo(v)} cadastrada.` : `${rotulo(v)} atualizada.` });
            atualizarLista();
          }}
        />
      )}

      {liberando && (
        <LiberarVersaoModal
          versao={liberando}
          onFechar={() => setLiberando(null)}
          onLiberada={(v) => {
            setLiberando(null);
            setAviso({ tom: "ok", texto: `${rotulo(v)} liberada.` });
            atualizarLista();
          }}
        />
      )}

      {arquivando && (
        <ArquivarVersaoModal
          versao={arquivando}
          onFechar={() => setArquivando(null)}
          onArquivada={(v) => {
            setArquivando(null);
            setAviso({ tom: "ok", texto: `${rotulo(v)} arquivada.` });
            atualizarLista();
          }}
        />
      )}
    </section>
  );
}
