import { useState, type FormEvent, type ReactNode } from "react";
import { MarkdownPreview } from "../../components/MarkdownPreview";
import { Modal } from "../../components/Modal";
import { ApiError } from "../../services/api";
import { atualizarSistema, criarSistema } from "../../services/sistemasApi";
import { TIPOS, type Sistema, type SistemaForm, type TipoAplicacao } from "../../types/sistema";

const entrada =
  "w-full rounded-md border border-line bg-base px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500";

interface Props {
  sistema: Sistema | null; // null = novo cadastro
  onFechar: () => void;
  onSalvo: (sistema: Sistema, criado: boolean) => void;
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

function validar(v: SistemaForm): Record<string, string> {
  const erros: Record<string, string> = {};
  if (!v.nome.trim()) erros.nome = "Informe o nome";
  if (!/^[A-Z0-9]{2,10}$/.test(v.sigla)) erros.sigla = "Use de 2 a 10 letras ou números, sem espaços";
  if (!v.tipoAplicacao) erros.tipoAplicacao = "Selecione o tipo de aplicação";
  return erros;
}

export function SistemaFormModal({ sistema, onFechar, onSalvo }: Props) {
  const [valores, setValores] = useState<SistemaForm>({
    nome: sistema?.nome ?? "",
    sigla: sistema?.sigla ?? "",
    tipoAplicacao: sistema?.tipoAplicacao ?? "",
    repositorioUrl: sistema?.repositorioUrl ?? "",
    descricaoMd: sistema?.descricaoMd ?? "",
  });
  const [erros, setErros] = useState<Record<string, string>>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [aba, setAba] = useState<"escrever" | "previa">("escrever");

  const alterar = <K extends keyof SistemaForm>(campo: K, valor: SistemaForm[K]) =>
    setValores((v) => ({ ...v, [campo]: valor }));

  async function salvar(ev: FormEvent) {
    ev.preventDefault();
    const locais = validar(valores);
    setErros(locais);
    setErroGeral(null);
    if (Object.keys(locais).length > 0) return;

    const payload = {
      nome: valores.nome.trim(),
      sigla: valores.sigla,
      tipoAplicacao: valores.tipoAplicacao as TipoAplicacao,
      repositorioUrl: valores.repositorioUrl.trim() || null,
      descricaoMd: valores.descricaoMd.trim() ? valores.descricaoMd : null,
    };

    setSalvando(true);
    try {
      const salvo = sistema ? await atualizarSistema(sistema.id, payload) : await criarSistema(payload);
      onSalvo(salvo, sistema === null);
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

  const abaClasse = (ativa: boolean) =>
    `rounded-md px-3 py-1 text-xs font-medium ${ativa ? "bg-white/10 text-white" : "text-neutral-400 hover:text-neutral-200"}`;

  return (
    <Modal titulo={sistema ? "Editar sistema" : "Cadastrar sistema"} onFechar={onFechar} largura="lg">
      <form onSubmit={salvar} noValidate>
        <div className="space-y-4 px-5 py-4">
          <div className="grid gap-4 sm:grid-cols-[1fr_9rem]">
            <Campo rotulo="Nome" erro={erros.nome}>
              <input
                className={entrada}
                value={valores.nome}
                maxLength={120}
                placeholder="Portal Bilhetagem"
                autoFocus
                onChange={(e) => alterar("nome", e.target.value)}
              />
            </Campo>
            <Campo rotulo="Sigla" erro={erros.sigla}>
              <input
                className={`${entrada} uppercase`}
                value={valores.sigla}
                maxLength={10}
                placeholder="BIL"
                onChange={(e) => alterar("sigla", e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
              />
            </Campo>
          </div>

          <Campo rotulo="Tipo de aplicação" erro={erros.tipoAplicacao}>
            <select
              className={entrada}
              value={valores.tipoAplicacao}
              onChange={(e) => alterar("tipoAplicacao", e.target.value as TipoAplicacao | "")}
            >
              <option value="">Selecione…</option>
              {TIPOS.map((t) => (
                <option key={t.valor} value={t.valor}>
                  {t.rotulo}
                </option>
              ))}
            </select>
          </Campo>

          <Campo
            rotulo="Repositório ou documentação"
            erro={erros.repositorioUrl}
            dica="Somente a URL. Não inclua usuário, senha ou token."
          >
            <input
              className={entrada}
              value={valores.repositorioUrl}
              maxLength={500}
              placeholder="https://github.com/empresa/projeto"
              onChange={(e) => alterar("repositorioUrl", e.target.value)}
            />
          </Campo>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label htmlFor="descricao-md" className="text-sm font-medium text-neutral-200">
                Descrição (Markdown)
              </label>
              <div className="flex gap-1" role="tablist" aria-label="Modo da descrição">
                <button type="button" role="tab" aria-selected={aba === "escrever"} className={abaClasse(aba === "escrever")} onClick={() => setAba("escrever")}>
                  Escrever
                </button>
                <button type="button" role="tab" aria-selected={aba === "previa"} className={abaClasse(aba === "previa")} onClick={() => setAba("previa")}>
                  Prévia
                </button>
              </div>
            </div>
            {aba === "escrever" ? (
              <textarea
                id="descricao-md"
                className={`${entrada} min-h-40 font-mono`}
                value={valores.descricaoMd}
                maxLength={20000}
                placeholder={"## Visão geral\n- Time responsável\n- Principais fluxos"}
                onChange={(e) => alterar("descricaoMd", e.target.value)}
              />
            ) : (
              <div className="min-h-40 rounded-md border border-line bg-base px-3 py-2">
                <MarkdownPreview markdown={valores.descricaoMd} />
              </div>
            )}
            {erros.descricaoMd && <span role="alert" className="mt-1 block text-xs text-rose-400">{erros.descricaoMd}</span>}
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
            {salvando ? "Salvando…" : sistema ? "Salvar alterações" : "Salvar sistema"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
