import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { MarkdownEditor } from "../../components/MarkdownEditor";
import { Modal } from "../../components/Modal";
import { ApiError } from "../../services/api";
import { atualizarAmbiente, criarAmbiente } from "../../services/ambientesApi";
import { listarSistemas } from "../../services/sistemasApi";
import { TIPOS_AMBIENTE, type Ambiente, type AmbienteForm, type TipoAmbiente } from "../../types/ambiente";
import type { Sistema } from "../../types/sistema";
import { mensagemDe } from "../../utils/erros";

const entrada =
  "w-full rounded-md border border-line bg-base px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500 disabled:opacity-60";

interface Props {
  ambiente: Ambiente | null; // null = novo
  sistemaInicialId?: string;
  onFechar: () => void;
  onSalvo: (ambiente: Ambiente, criado: boolean) => void;
}

function Campo({ rotulo, erro, dica, children }: { rotulo: string; erro?: string; dica?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-neutral-200">{rotulo}</span>
      {children}
      {dica && !erro && <span className="mt-1 block text-xs text-neutral-500">{dica}</span>}
      {erro && (
        <span role="alert" className="mt-1 block text-xs text-rose-400">
          {erro}
        </span>
      )}
    </label>
  );
}

function validar(v: AmbienteForm): Record<string, string> {
  const erros: Record<string, string> = {};
  if (!v.sistemaId) erros.sistemaId = "Selecione o sistema";
  if (!v.nome.trim()) erros.nome = "Informe o nome";
  if (!/^[A-Z0-9][A-Z0-9_-]{1,9}$/.test(v.codigo)) erros.codigo = "Use de 2 a 10 letras, números, hífen ou _, sem espaços";
  if (!v.tipo) erros.tipo = "Selecione o tipo";
  if (v.baseUrl.trim()) {
    try {
      const u = new URL(v.baseUrl.trim());
      if (u.protocol !== "http:" && u.protocol !== "https:") erros.baseUrl = "Informe uma URL http ou https válida";
      else if (u.username || u.password) erros.baseUrl = "A URL não pode conter usuário ou senha";
    } catch {
      erros.baseUrl = "Informe uma URL http ou https válida";
    }
  }
  return erros;
}

export function AmbienteFormModal({ ambiente, sistemaInicialId = "", onFechar, onSalvo }: Props) {
  const editando = ambiente !== null;

  const [sistemas, setSistemas] = useState<Sistema[]>([]);
  const [valores, setValores] = useState<AmbienteForm>({
    sistemaId: ambiente?.sistemaId ?? sistemaInicialId,
    nome: ambiente?.nome ?? "",
    codigo: ambiente?.codigo ?? "",
    tipo: ambiente?.tipo ?? "",
    baseUrl: ambiente?.baseUrl ?? "",
    descricaoMd: ambiente?.descricaoMd ?? "",
  });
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

  const alterar = <K extends keyof AmbienteForm>(campo: K, valor: AmbienteForm[K]) =>
    setValores((v) => ({ ...v, [campo]: valor }));

  function escolherTipo(tipo: TipoAmbiente | "") {
    setValores((v) => {
      const sugerido = TIPOS_AMBIENTE.find((t) => t.valor === tipo)?.codigoSugerido ?? "";
      return { ...v, tipo, codigo: v.codigo || sugerido };
    });
  }

  async function salvar(ev: FormEvent) {
    ev.preventDefault();
    const locais = validar(valores);
    setErros(locais);
    setErroGeral(null);
    if (Object.keys(locais).length > 0) return;

    const payload = {
      sistemaId: valores.sistemaId,
      nome: valores.nome.trim(),
      codigo: valores.codigo,
      tipo: valores.tipo as TipoAmbiente,
      baseUrl: valores.baseUrl.trim() || null,
      descricaoMd: valores.descricaoMd.trim() ? valores.descricaoMd : null,
    };

    setSalvando(true);
    try {
      const salvo = ambiente ? await atualizarAmbiente(ambiente.id, payload) : await criarAmbiente(payload);
      onSalvo(salvo, ambiente === null);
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
    <Modal titulo={editando ? "Editar ambiente" : "Cadastrar ambiente"} onFechar={onFechar} largura="lg">
      <form onSubmit={salvar} noValidate>
        <div className="space-y-4 px-5 py-4">
          <Campo
            rotulo="Sistema"
            erro={erros.sistemaId}
            dica={editando ? "O sistema de um ambiente não pode ser trocado." : undefined}
          >
            <select
              className={entrada}
              value={valores.sistemaId}
              disabled={editando}
              onChange={(e) => alterar("sistemaId", e.target.value)}
            >
              <option value="">Selecione…</option>
              {editando && ambiente && !sistemas.some((s) => s.id === ambiente.sistemaId) && (
                <option value={ambiente.sistemaId}>{ambiente.sistemaNome}</option>
              )}
              {sistemas.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.sigla} · {s.nome}
                </option>
              ))}
            </select>
          </Campo>

          <div className="grid gap-4 sm:grid-cols-[1fr_9rem_9rem]">
            <Campo rotulo="Nome" erro={erros.nome}>
              <input
                className={entrada}
                value={valores.nome}
                maxLength={120}
                placeholder="Homologação Principal"
                autoFocus
                onChange={(e) => alterar("nome", e.target.value)}
              />
            </Campo>
            <Campo rotulo="Tipo" erro={erros.tipo}>
              <select className={entrada} value={valores.tipo} onChange={(e) => escolherTipo(e.target.value as TipoAmbiente | "")}>
                <option value="">Selecione…</option>
                {TIPOS_AMBIENTE.map((t) => (
                  <option key={t.valor} value={t.valor}>
                    {t.rotulo}
                  </option>
                ))}
              </select>
            </Campo>
            <Campo rotulo="Código" erro={erros.codigo}>
              <input
                className={`${entrada} font-mono uppercase`}
                value={valores.codigo}
                maxLength={10}
                placeholder="HMG"
                onChange={(e) => alterar("codigo", e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ""))}
              />
            </Campo>
          </div>

          {valores.tipo === "PRD" && (
            <p className="rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-rose-300">
              PRD é apenas para consulta. Não execute testes que alterem dados neste ambiente.
            </p>
          )}

          <Campo
            rotulo="URL base (opcional)"
            erro={erros.baseUrl}
            dica="Sem usuário, senha, token ou chave. Credenciais ficam em Usuários e Credenciais por Ambiente."
          >
            <input
              className={entrada}
              value={valores.baseUrl}
              maxLength={500}
              placeholder="https://hmg.exemplo.com.br"
              onChange={(e) => alterar("baseUrl", e.target.value)}
            />
          </Campo>

          <div>
            <MarkdownEditor
              id="descricao-md"
              rotulo="Descrição (Markdown)"
              valor={valores.descricaoMd}
              onChange={(v) => alterar("descricaoMd", v)}
              erro={erros.descricaoMd}
              placeholder={"## Como acessar\n- VPN obrigatória\n- Base resetada toda segunda"}
            />
            <p className="mt-1 text-xs text-neutral-500">Não inclua senhas, tokens, chaves ou Authorization: Bearer.</p>
          </div>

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
            {salvando ? "Salvando…" : editando ? "Salvar alterações" : "Salvar ambiente"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
