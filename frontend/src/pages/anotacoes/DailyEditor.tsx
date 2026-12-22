import { useEffect, useRef, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { BotaoCopiar } from "../../components/BotaoCopiar";
import { MarkdownPreview } from "../../components/MarkdownPreview";
import { ApiError } from "../../services/api";
import { atualizarDaily, criarDaily } from "../../services/dailyApi";
import { listarSistemas } from "../../services/sistemasApi";
import { listarVersoes } from "../../services/versoesApi";
import type { Atividade, AtividadeResumo } from "../../types/atividade";
import type { Daily } from "../../types/daily";
import type { Sistema } from "../../types/sistema";
import type { Versao } from "../../types/versao";
import { hojeLocal, textoParaCopiar } from "../../utils/daily";
import { mensagemDe } from "../../utils/erros";
import { infoDaSeveridade, type PontoAtencao, type PontoAtencaoResumo } from "../../types/pontoAtencao";
import { linhaDoPonto } from "../../utils/pontosAtencao";
import { PontoAtencaoRapidoModal } from "./PontoAtencaoRapidoModal";
import { SeletorAtividadesModal } from "./SeletorAtividadesModal";
import { SeletorPontosAtencaoModal } from "./SeletorPontosAtencaoModal";

const entrada =
  "w-full rounded-md border border-line bg-base px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500 disabled:opacity-60";
const botaoBarra = "rounded-md px-2 py-1 text-xs text-neutral-300 hover:bg-white/10 hover:text-white";

interface Props {
  daily: Daily | null; // null = nova
  conteudoInicial: string; // pré-preenchimento (membros ativos) quando for nova
  onSalva: (daily: Daily, criada: boolean) => void;
  onCancelar: () => void;
}

export function DailyEditor({ daily, conteudoInicial, onSalva, onCancelar }: Props) {
  const [data, setData] = useState(daily?.dataReferencia ?? hojeLocal());
  const [sistemaId, setSistemaId] = useState(daily?.sistemaId ?? "");
  const [versaoId, setVersaoId] = useState(daily?.versaoId ?? "");
  const [conteudo, setConteudo] = useState(daily?.conteudoMd ?? conteudoInicial);
  const [atividades, setAtividades] = useState<AtividadeResumo[]>(daily?.atividades ?? []);
  const [aba, setAba] = useState<"escrever" | "previa">("escrever");
  const [seletorAberto, setSeletorAberto] = useState(false);
  const [pontos, setPontos] = useState<PontoAtencaoResumo[]>(daily?.pontosAtencao ?? []);
  const [seletorPontosAberto, setSeletorPontosAberto] = useState(false);
  const [rapidoAberto, setRapidoAberto] = useState(false);
  const areaRef = useRef<HTMLTextAreaElement>(null);

  const [sistemas, setSistemas] = useState<Sistema[]>([]);
  const [versoes, setVersoes] = useState<Versao[]>([]);
  const [erros, setErros] = useState<Record<string, string>>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    let cancelado = false;
    listarSistemas({ busca: "", tipo: "", status: "ativos" })
      .then((d) => !cancelado && setSistemas(d))
      .catch((e) => !cancelado && setErroGeral(mensagemDe(e)));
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
    listarVersoes({ sistemaId, status: "", incluirArquivadas: false, de: "", ate: "", busca: "" })
      .then((d) => !cancelado && setVersoes(d))
      .catch(() => !cancelado && setVersoes([]));
    return () => {
      cancelado = true;
    };
  }, [sistemaId]);

  function escolherSistema(id: string) {
    setSistemaId(id);
    setVersaoId(""); // a versão pertence a um sistema: ao trocar, limpa
  }

  /** Insere no cursor (ou no fim), sem apagar o que já foi digitado, sempre em linha própria. */
  function inserirNoCursor(texto: string) {
    const el = aba === "escrever" ? areaRef.current : null;
    const inicio = el ? el.selectionStart : conteudo.length;
    const fim = el ? el.selectionEnd : conteudo.length;
    const antes = conteudo.slice(0, inicio);
    const depois = conteudo.slice(fim);
    const prefixo = antes.length === 0 || antes.endsWith("\n") ? "" : "\n";
    const sufixo = depois.length === 0 || depois.startsWith("\n") ? "" : "\n";
    setConteudo(antes + prefixo + texto + sufixo + depois);
    setAba("escrever");
    const posicao = inicio + prefixo.length + texto.length;
    requestAnimationFrame(() => {
      areaRef.current?.focus();
      areaRef.current?.setSelectionRange(posicao, posicao);
    });
  }

  /** Insere os pontos no texto e os vincula à daily (usado pelo seletor e pela criação rápida). */
  function adicionarPontos(selecionados: PontoAtencao[]) {
    inserirNoCursor(selecionados.map((p) => linhaDoPonto(p)).join("\n"));
    setPontos((atual) => {
      const ids = new Set(atual.map((x) => x.id));
      const novos = selecionados
        .filter((p) => !ids.has(p.id))
        .map((p) => ({ id: p.id, titulo: p.titulo, severidade: p.severidade, status: p.status, sistemaSigla: p.sistemaSigla }));
      return [...atual, ...novos];
    });
    setSeletorPontosAberto(false);
    setRapidoAberto(false);
  }

  function inserirAtividades(selecionadas: Atividade[]) {
    const linhas = selecionadas.map((a) => `- ✔ ${a.titulo}${a.sistemaSigla ? ` (${a.sistemaSigla})` : ""}`);
    inserirNoCursor(linhas.join("\n"));
    setAtividades((atual) => {
      const ids = new Set(atual.map((x) => x.id));
      const novas = selecionadas
        .filter((a) => !ids.has(a.id))
        .map((a) => ({ id: a.id, titulo: a.titulo, sistemaSigla: a.sistemaSigla, dataConclusao: a.dataConclusao }));
      return [...atual, ...novas];
    });
    setSeletorAberto(false);
  }

  async function salvar(ev: FormEvent) {
    ev.preventDefault();
    const locais: Record<string, string> = {};
    if (!data) locais.dataReferencia = "Informe a data da daily";
    if (!conteudo.trim()) locais.conteudoMd = "Escreva o conteúdo da daily";
    setErros(locais);
    setErroGeral(null);
    if (Object.keys(locais).length > 0) return;

    const payload = {
      dataReferencia: data,
      sistemaId: sistemaId || null,
      versaoId: versaoId || null,
      conteudoMd: conteudo,
      atividadesIds: atividades.map((a) => a.id),
      pontosAtencaoIds: pontos.map((p) => p.id),
    };

    setSalvando(true);
    try {
      const salva = daily ? await atualizarDaily(daily.id, payload) : await criarDaily(payload);
      onSalva(salva, daily === null);
    } catch (e) {
      if (e instanceof ApiError) {
        setErros(e.campos);
        setErroGeral(Object.keys(e.campos).length > 0 ? null : e.message);
      } else {
        setErroGeral("Erro inesperado ao salvar");
      }
    } finally {
      setSalvando(false);
    }
  }

  const sistemaSelecionado = sistemas.find((s) => s.id === sistemaId);
  const versaoSelecionada = versoes.find((v) => v.id === versaoId);
  const abaClasse = (ativa: boolean) =>
    `rounded-md px-3 py-1 text-xs font-medium ${ativa ? "bg-white/10 text-white" : "text-neutral-400 hover:text-neutral-200"}`;

  return (
    <form onSubmit={salvar} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-neutral-200">Data</span>
          <input type="date" className={entrada} value={data} onChange={(e) => setData(e.target.value)} />
          {erros.dataReferencia && (
            <span role="alert" className="mt-1 block text-xs text-rose-400">
              {erros.dataReferencia}
            </span>
          )}
        </label>

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-neutral-200">Sistema (opcional)</span>
          <select className={entrada} value={sistemaId} onChange={(e) => escolherSistema(e.target.value)}>
            <option value="">Sem sistema</option>
            {daily?.sistemaId && !sistemas.some((s) => s.id === daily.sistemaId) && (
              <option value={daily.sistemaId}>{daily.sistemaNome}</option>
            )}
            {sistemas.map((s) => (
              <option key={s.id} value={s.id}>
                {s.sigla} · {s.nome}
              </option>
            ))}
          </select>
          {erros.sistemaId && (
            <span role="alert" className="mt-1 block text-xs text-rose-400">
              {erros.sistemaId}
            </span>
          )}
        </label>

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-neutral-200">Versão (opcional)</span>
          <select className={entrada} value={versaoId} disabled={!sistemaId} onChange={(e) => setVersaoId(e.target.value)}>
            <option value="">{sistemaId ? "Sem versão" : "Selecione um sistema"}</option>
            {daily?.versaoId && daily.sistemaId === sistemaId && !versoes.some((v) => v.id === daily.versaoId) && (
              <option value={daily.versaoId}>{daily.versaoCodigo}</option>
            )}
            {versoes.map((v) => (
              <option key={v.id} value={v.id}>
                {v.codigoVersao}
                {v.nome ? ` · ${v.nome}` : ""}
              </option>
            ))}
          </select>
          {erros.versaoId && (
            <span role="alert" className="mt-1 block text-xs text-rose-400">
              {erros.versaoId}
            </span>
          )}
        </label>
      </div>

      <div>
        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="daily-conteudo" className="text-sm font-medium text-neutral-200">
            Conteúdo da daily (Markdown)
          </label>
          <div className="flex flex-wrap items-center gap-1">
            <button type="button" className={`${botaoBarra} border border-line`} onClick={() => setSeletorAberto(true)}>
              Atividades
            </button>
            <button type="button" className={`${botaoBarra} border border-line`} onClick={() => setSeletorPontosAberto(true)}>
              Pontos de atenção
            </button>
            <button
              type="button"
              className="rounded-md border border-danger/50 bg-danger/10 px-2 py-1 text-xs font-medium text-rose-300 hover:bg-danger/20"
              onClick={() => setRapidoAberto(true)}
            >
              + Ponto de Atenção
            </button>
            <BotaoCopiar
              obterTexto={() =>
                textoParaCopiar({
                  dataReferencia: data,
                  sistemaSigla: sistemaSelecionado?.sigla ?? daily?.sistemaSigla ?? null,
                  versaoCodigo: versaoSelecionada?.codigoVersao ?? (versaoId ? daily?.versaoCodigo ?? null : null),
                  conteudoMd: conteudo,
                })
              }
            />
            <div className="flex gap-1" role="tablist" aria-label="Modo de edição">
              <button type="button" role="tab" aria-selected={aba === "escrever"} className={abaClasse(aba === "escrever")} onClick={() => setAba("escrever")}>
                Escrever
              </button>
              <button type="button" role="tab" aria-selected={aba === "previa"} className={abaClasse(aba === "previa")} onClick={() => setAba("previa")}>
                Prévia
              </button>
            </div>
          </div>
        </div>

        {aba === "escrever" ? (
          <textarea
            id="daily-conteudo"
            ref={areaRef}
            className={`${entrada} min-h-72 font-mono`}
            value={conteudo}
            maxLength={50000}
            onChange={(e) => setConteudo(e.target.value)}
          />
        ) : (
          <div className="min-h-72 rounded-md border border-line bg-base px-3 py-2">
            <MarkdownPreview markdown={conteudo} />
          </div>
        )}
        {erros.conteudoMd && (
          <span role="alert" className="mt-1 block text-xs text-rose-400">
            {erros.conteudoMd}
          </span>
        )}
        <p className="mt-1 text-xs text-neutral-500">Sem senhas, tokens ou Authorization: Bearer. Use um marcador como &lt;TOKEN&gt;.</p>
      </div>

      {atividades.length > 0 && (
        <div>
          <p className="mb-1 text-sm font-medium text-neutral-200">Atividades vinculadas ({atividades.length})</p>
          <ul className="flex flex-wrap gap-1.5">
            {atividades.map((a) => (
              <li key={a.id} className="inline-flex items-center gap-1 rounded-full border border-ok/30 bg-ok/10 px-2 py-0.5 text-xs text-ok">
                {a.titulo}
                <button
                  type="button"
                  aria-label={`Desvincular ${a.titulo}`}
                  onClick={() => setAtividades((atual) => atual.filter((x) => x.id !== a.id))}
                  className="rounded-full hover:text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-1 text-xs text-neutral-500">Desvincular não apaga a linha já inserida no texto.</p>
        </div>
      )}
      {pontos.length > 0 && (
        <div>
          <p className="mb-1 text-sm font-medium text-neutral-200">Pontos de atenção vinculados ({pontos.length})</p>
          <ul className="flex flex-wrap gap-1.5">
            {pontos.map((p) => {
              const sev = infoDaSeveridade(p.severidade);
              return (
                <li
                  key={p.id}
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs ${
                    p.severidade === "CRITICA"
                      ? "border-danger/40 bg-danger/10 text-rose-300"
                      : p.severidade === "ALTA"
                        ? "border-violet/40 bg-violet/10 text-violet-300"
                        : "border-teal/40 bg-teal/10 text-teal"
                  }`}
                >
                  <span className="font-semibold">{sev.maiusculo}</span> {p.titulo}
                  <button
                    type="button"
                    aria-label={`Desvincular ${p.titulo}`}
                    onClick={() => setPontos((atual) => atual.filter((x) => x.id !== p.id))}
                    className="rounded-full hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-1 text-xs text-neutral-500">Desvincular não apaga a linha já inserida no texto nem o ponto de atenção.</p>
        </div>
      )}
      {erros.pontosAtencaoIds && (
        <span role="alert" className="block text-xs text-rose-400">
          {erros.pontosAtencaoIds}
        </span>
      )}
      {erros.atividadesIds && (
        <span role="alert" className="block text-xs text-rose-400">
          {erros.atividadesIds}
        </span>
      )}

      {erroGeral && (
        <p role="alert" className="rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-rose-300">
          {erroGeral}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancelar} className="rounded-md border border-line px-3 py-1.5 text-sm text-neutral-200 hover:bg-white/5">
          Cancelar
        </button>
        <button
          type="submit"
          disabled={salvando}
          className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-60"
        >
          {salvando ? "Salvando…" : daily ? "Salvar alterações" : "Salvar daily"}
        </button>
      </div>

      {seletorPontosAberto && (
        <SeletorPontosAtencaoModal
          jaVinculados={pontos.map((p) => p.id)}
          onFechar={() => setSeletorPontosAberto(false)}
          onInserir={adicionarPontos}
        />
      )}

      {rapidoAberto && (
        <PontoAtencaoRapidoModal
          sistemaInicialId={sistemaId}
          versaoInicialId={versaoId}
          onFechar={() => setRapidoAberto(false)}
          onCriado={(ponto) => adicionarPontos([ponto])}
        />
      )}

      {seletorAberto && (
        <SeletorAtividadesModal
          jaVinculadas={atividades.map((a) => a.id)}
          onFechar={() => setSeletorAberto(false)}
          onInserir={inserirAtividades}
        />
      )}
    </form>
  );
}
