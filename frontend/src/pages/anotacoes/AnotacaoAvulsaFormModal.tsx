import { useEffect, useState, type FormEvent } from "react";
import { MarkdownEditor } from "../../components/MarkdownEditor";
import { Modal } from "../../components/Modal";
import { TagsInput } from "../../components/TagsInput";
import { atualizarAnotacao, criarAnotacao } from "../../services/anotacoesAvulsasApi";
import { ApiError } from "../../services/api";
import { listarSistemas } from "../../services/sistemasApi";
import type { AnotacaoAvulsa } from "../../types/anotacaoAvulsa";
import type { Sistema } from "../../types/sistema";
import { mensagemDe } from "../../utils/erros";

const entrada =
  "w-full rounded-md border border-line bg-base px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500";

interface Props {
  anotacao: AnotacaoAvulsa | null; // null = nova
  sistemaInicialId?: string;
  onFechar: () => void;
  onSalva: (anotacao: AnotacaoAvulsa, criada: boolean) => void;
}

export function AnotacaoAvulsaFormModal({ anotacao, sistemaInicialId = "", onFechar, onSalva }: Props) {
  const [sistemas, setSistemas] = useState<Sistema[]>([]);
  const [titulo, setTitulo] = useState(anotacao?.titulo ?? "");
  const [sistemaId, setSistemaId] = useState(anotacao?.sistemaId ?? sistemaInicialId);
  const [tags, setTags] = useState<string[]>(anotacao?.tags ?? []);
  const [conteudoMd, setConteudoMd] = useState(anotacao?.conteudoMd ?? "");
  const [fixada, setFixada] = useState(anotacao?.fixada ?? false);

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

  async function salvar(ev: FormEvent) {
    ev.preventDefault();
    const locais: Record<string, string> = {};
    if (!titulo.trim()) locais.titulo = "Informe o título";
    if (!conteudoMd.trim()) locais.conteudoMd = "Escreva o conteúdo da nota";
    setErros(locais);
    setErroGeral(null);
    if (Object.keys(locais).length > 0) return;

    const payload = { titulo: titulo.trim(), sistemaId: sistemaId || null, tags, conteudoMd, fixada };

    setSalvando(true);
    try {
      const salva = anotacao ? await atualizarAnotacao(anotacao.id, payload) : await criarAnotacao(payload);
      onSalva(salva, anotacao === null);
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

  return (
    <Modal titulo={anotacao ? "Editar anotação" : "Nova anotação"} onFechar={onFechar} largura="lg">
      <form onSubmit={salvar} noValidate>
        <div className="space-y-4 px-5 py-4">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-neutral-200">Título</span>
            <input
              className={entrada}
              value={titulo}
              maxLength={160}
              placeholder="Query para conferir transações PIX duplicadas"
              autoFocus
              onChange={(e) => setTitulo(e.target.value)}
            />
            {erros.titulo && (
              <span role="alert" className="mt-1 block text-xs text-rose-400">
                {erros.titulo}
              </span>
            )}
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-neutral-200">Sistema (opcional)</span>
            <select className={entrada} value={sistemaId} onChange={(e) => setSistemaId(e.target.value)}>
              <option value="">Sem sistema</option>
              {anotacao?.sistemaId && !sistemas.some((s) => s.id === anotacao.sistemaId) && (
                <option value={anotacao.sistemaId}>{anotacao.sistemaNome}</option>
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

          <TagsInput id="tags-anotacao" valor={tags} onChange={setTags} erro={erros.tags} />

          <div>
            <MarkdownEditor
              id="conteudo-md"
              rotulo="Conteúdo (Markdown)"
              valor={conteudoMd}
              onChange={setConteudoMd}
              erro={erros.conteudoMd}
              maxLength={50000}
              placeholder={"## Hipótese\n- ...\n\n```sql\nselect * from transacoes where status = 'DUPLICADA';\n```"}
            />
            <p className="mt-1 text-xs text-neutral-500">
              Comandos e queries são bem-vindos, mas sem senhas, tokens ou Authorization: Bearer. Troque por um marcador como
              &lt;TOKEN&gt;.
            </p>
          </div>

          <label className="flex items-center gap-2 text-sm text-neutral-200">
            <input type="checkbox" checked={fixada} onChange={(e) => setFixada(e.target.checked)} />
            Fixar no topo da listagem
          </label>

          {erroGeral && (
            <p role="alert" className="rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-rose-300">
              {erroGeral}
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-line px-5 py-3">
          <button type="button" onClick={onFechar} className="rounded-md border border-line px-3 py-1.5 text-sm text-neutral-200 hover:bg-white/5">
            Cancelar
          </button>
          <button
            type="submit"
            disabled={salvando}
            className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-60"
          >
            {salvando ? "Salvando…" : anotacao ? "Salvar alterações" : "Salvar anotação"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
