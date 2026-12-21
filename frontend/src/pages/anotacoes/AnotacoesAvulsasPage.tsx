import { useEffect, useState } from "react";
import { ChevronRight, Copy, Pencil, Pin, PinOff, Plus, Search, Trash2 } from "lucide-react";
import { Badge } from "../../components/Badge";
import { MarkdownPreview } from "../../components/MarkdownPreview";
import { useDebounce } from "../../hooks/useDebounce";
import { fixarAnotacao, listarAnotacoes, listarTags } from "../../services/anotacoesAvulsasApi";
import { listarSistemas } from "../../services/sistemasApi";
import type { AnotacaoAvulsa, TagContagem } from "../../types/anotacaoAvulsa";
import type { Sistema } from "../../types/sistema";
import { formatarDataHora } from "../../utils/datas";
import { mensagemDe } from "../../utils/erros";
import { AnotacaoAvulsaFormModal } from "./AnotacaoAvulsaFormModal";
import { ExcluirAnotacaoModal } from "./ExcluirAnotacaoModal";

const entrada = "rounded-md border border-line bg-base px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500";
const botaoAcao = "inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-neutral-300 hover:bg-white/10 hover:text-white";

interface Aviso {
  tom: "ok" | "erro";
  texto: string;
}

/** Resumo de uma linha ou duas para o card fechado. */
function resumo(md: string): string {
  return md.replace(/```[\s\S]*?```/g, " [código] ").replace(/[#>*`_~|]/g, "").replace(/\s+/g, " ").trim().slice(0, 240);
}

export function AnotacoesAvulsasPage() {
  const [busca, setBusca] = useState("");
  const buscaDebounced = useDebounce(busca, 300);
  const [sistemaId, setSistemaId] = useState("");
  const [tag, setTag] = useState("");
  const [somenteFixadas, setSomenteFixadas] = useState(false);

  const [sistemas, setSistemas] = useState<Sistema[]>([]);
  const [tags, setTags] = useState<TagContagem[]>([]);
  const [anotacoes, setAnotacoes] = useState<AnotacaoAvulsa[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [recarregar, setRecarregar] = useState(0);
  const [expandida, setExpandida] = useState<string | null>(null);

  const [form, setForm] = useState<{ anotacao: AnotacaoAvulsa | null } | null>(null);
  const [excluindo, setExcluindo] = useState<AnotacaoAvulsa | null>(null);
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
    let cancelado = false;
    setCarregando(true);
    Promise.all([
      listarAnotacoes({ busca: buscaDebounced, sistemaId, tag, somenteFixadas }),
      listarTags(),
    ])
      .then(([lista, contagem]) => {
        if (cancelado) return;
        setAnotacoes(lista);
        setTags(contagem);
        setErro(null);
      })
      .catch((e) => !cancelado && setErro(mensagemDe(e)))
      .finally(() => !cancelado && setCarregando(false));
    return () => {
      cancelado = true;
    };
  }, [buscaDebounced, sistemaId, tag, somenteFixadas, recarregar]);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 4000);
    return () => clearTimeout(t);
  }, [aviso]);

  const atualizarLista = () => setRecarregar((n) => n + 1);

  async function alternarFixada(n: AnotacaoAvulsa) {
    try {
      await fixarAnotacao(n.id, !n.fixada);
      atualizarLista();
    } catch (e) {
      setAviso({ tom: "erro", texto: mensagemDe(e) });
    }
  }

  async function copiar(n: AnotacaoAvulsa) {
    try {
      await navigator.clipboard.writeText(n.conteudoMd);
      setAviso({ tom: "ok", texto: "Markdown copiado." });
    } catch {
      setAviso({ tom: "erro", texto: "Não foi possível copiar. Selecione o texto na prévia e copie manualmente." });
    }
  }

  const fixadas = anotacoes.filter((n) => n.fixada);
  const outras = anotacoes.filter((n) => !n.fixada);
  const filtrando = Boolean(buscaDebounced || sistemaId || tag || somenteFixadas);

  function renderCard(n: AnotacaoAvulsa) {
    const aberta = expandida === n.id;
    return (
      <article key={n.id} className={`rounded-lg border bg-surface p-4 ${n.fixada ? "border-primary/50" : "border-line"}`}>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <button
            type="button"
            onClick={() => setExpandida(aberta ? null : n.id)}
            aria-expanded={aberta}
            className="flex min-w-0 items-start gap-1 text-left"
          >
            <ChevronRight className={`mt-1 h-4 w-4 shrink-0 text-neutral-400 transition-transform ${aberta ? "rotate-90" : ""}`} />
            <span className="min-w-0">
              <span className="flex items-center gap-2 font-medium text-white">
                {n.fixada && <Pin className="h-3.5 w-3.5 shrink-0 text-blue-300" aria-label="Fixada" />}
                <span className="truncate">{n.titulo}</span>
              </span>
              <span className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                {n.sistemaSigla && <Badge tom="primary">{n.sistemaSigla}</Badge>}
                <span>Atualizada em {formatarDataHora(n.atualizadoEm)}</span>
              </span>
            </span>
          </button>
          <div className="flex flex-wrap gap-1">
            <button type="button" className={botaoAcao} onClick={() => setForm({ anotacao: n })}>
              <Pencil className="h-3.5 w-3.5" /> Editar
            </button>
            <button type="button" className={botaoAcao} onClick={() => copiar(n)}>
              <Copy className="h-3.5 w-3.5" /> Copiar
            </button>
            <button type="button" className={botaoAcao} onClick={() => alternarFixada(n)}>
              {n.fixada ? <PinOff className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
              {n.fixada ? "Desafixar" : "Fixar"}
            </button>
            <button type="button" className={botaoAcao} onClick={() => setExcluindo(n)}>
              <Trash2 className="h-3.5 w-3.5" /> Excluir
            </button>
          </div>
        </div>

        {n.tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {n.tags.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTag(t)}
                className="rounded-full border border-teal/30 bg-teal/15 px-2 py-0.5 text-xs text-teal hover:bg-teal/25"
              >
                #{t}
              </button>
            ))}
          </div>
        )}

        <div className="mt-3">
          {aberta ? (
            <div className="rounded-md border border-line bg-base/60 px-3 py-2">
              <MarkdownPreview markdown={n.conteudoMd} />
            </div>
          ) : (
            <p className="line-clamp-2 text-sm text-neutral-400">{resumo(n.conteudoMd)}</p>
          )}
        </div>
      </article>
    );
  }

  return (
    <section className="max-w-4xl">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-neutral-500">Anotações</p>
          <h1 className="mt-1 text-xl font-semibold text-white">Anotações Avulsas</h1>
          <p className="mt-1 text-sm text-neutral-400">Notas rápidas, comandos, hipóteses e rascunhos em Markdown.</p>
        </div>
        <button
          type="button"
          onClick={() => setForm({ anotacao: null })}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-white hover:bg-primary-hover"
        >
          <Plus className="h-4 w-4" /> Nova anotação
        </button>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-neutral-500" />
          <input
            className={`${entrada} w-72 pl-9`}
            placeholder="Buscar em título, tags e conteúdo"
            aria-label="Buscar anotações"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        <select className={entrada} aria-label="Filtrar por sistema" value={sistemaId} onChange={(e) => setSistemaId(e.target.value)}>
          <option value="">Todos os sistemas</option>
          {sistemas.map((s) => (
            <option key={s.id} value={s.id}>
              {s.sigla} · {s.nome}
              {s.ativo ? "" : " (inativo)"}
            </option>
          ))}
        </select>
        <select className={entrada} aria-label="Filtrar por tag" value={tag} onChange={(e) => setTag(e.target.value)}>
          <option value="">Todas as tags</option>
          {tags.map((t) => (
            <option key={t.tag} value={t.tag}>
              #{t.tag} ({t.quantidade})
            </option>
          ))}
          {tag && !tags.some((t) => t.tag === tag) && <option value={tag}>#{tag}</option>}
        </select>
        <label className="flex items-center gap-2 text-sm text-neutral-300">
          <input type="checkbox" checked={somenteFixadas} onChange={(e) => setSomenteFixadas(e.target.checked)} />
          Somente fixadas
        </label>
        {filtrando && (
          <button
            type="button"
            onClick={() => {
              setBusca("");
              setSistemaId("");
              setTag("");
              setSomenteFixadas(false);
            }}
            className="text-sm text-blue-300 hover:underline"
          >
            Limpar filtros
          </button>
        )}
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

      <div className="mt-5 space-y-6">
        {erro && (
          <p className="rounded-lg border border-line bg-surface px-4 py-6 text-center text-rose-300">
            {erro}{" "}
            <button type="button" onClick={atualizarLista} className="underline">
              Tentar novamente
            </button>
          </p>
        )}

        {!erro && carregando && anotacoes.length === 0 && (
          <p className="rounded-lg border border-line bg-surface px-4 py-6 text-center text-neutral-500">Carregando…</p>
        )}

        {!erro && !carregando && anotacoes.length === 0 && (
          <p className="rounded-lg border border-line bg-surface px-4 py-8 text-center text-neutral-400">
            {filtrando ? "Nenhuma anotação encontrada com esses filtros." : "Nenhuma anotação ainda. Crie a primeira nota rápida."}
          </p>
        )}

        {!erro && fixadas.length > 0 && (
          <div>
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-500">Fixadas</h2>
            <div className="space-y-3">
              {fixadas.map((n) => renderCard(n))}
            </div>
          </div>
        )}

        {!erro && outras.length > 0 && (
          <div>
            {fixadas.length > 0 && (
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-500">Outras</h2>
            )}
            <div className="space-y-3">
              {outras.map((n) => renderCard(n))}
            </div>
          </div>
        )}
      </div>

      {form && (
        <AnotacaoAvulsaFormModal
          anotacao={form.anotacao}
          sistemaInicialId={sistemaId}
          onFechar={() => setForm(null)}
          onSalva={(n, criada) => {
            setForm(null);
            setAviso({ tom: "ok", texto: criada ? "Anotação criada." : "Anotação atualizada." });
            atualizarLista();
          }}
        />
      )}

      {excluindo && (
        <ExcluirAnotacaoModal
          anotacao={excluindo}
          onFechar={() => setExcluindo(null)}
          onExcluida={() => {
            setExcluindo(null);
            setAviso({ tom: "ok", texto: "Anotação excluída." });
            atualizarLista();
          }}
        />
      )}
    </section>
  );
}
