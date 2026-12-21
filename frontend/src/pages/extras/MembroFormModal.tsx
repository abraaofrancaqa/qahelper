import { useState, type FormEvent, type ReactNode } from "react";
import { MarkdownEditor } from "../../components/MarkdownEditor";
import { Modal } from "../../components/Modal";
import { ApiError } from "../../services/api";
import { atualizarMembro, criarMembro } from "../../services/membrosApi";
import { PAPEIS, type Membro, type MembroForm, type PapelMembro } from "../../types/membro";

const entrada =
  "w-full rounded-md border border-line bg-base px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500";

interface Props {
  membro: Membro | null; // null = novo
  onFechar: () => void;
  onSalvo: (membro: Membro, criado: boolean) => void;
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

function validar(v: MembroForm): Record<string, string> {
  const erros: Record<string, string> = {};
  if (!v.nome.trim()) erros.nome = "Informe o nome";
  if (!v.papel) erros.papel = "Selecione o papel";
  if (v.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) erros.email = "Informe um e-mail válido";
  return erros;
}

export function MembroFormModal({ membro, onFechar, onSalvo }: Props) {
  const [valores, setValores] = useState<MembroForm>({
    nome: membro?.nome ?? "",
    email: membro?.email ?? "",
    papel: membro?.papel ?? "",
    frenteAtuacao: membro?.frenteAtuacao ?? "",
    observacoesMd: membro?.observacoesMd ?? "",
  });
  const [erros, setErros] = useState<Record<string, string>>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  const alterar = <K extends keyof MembroForm>(campo: K, valor: MembroForm[K]) =>
    setValores((v) => ({ ...v, [campo]: valor }));

  async function salvar(ev: FormEvent) {
    ev.preventDefault();
    const locais = validar(valores);
    setErros(locais);
    setErroGeral(null);
    if (Object.keys(locais).length > 0) return;

    const payload = {
      nome: valores.nome.trim(),
      email: valores.email.trim() || null,
      papel: valores.papel as PapelMembro,
      frenteAtuacao: valores.frenteAtuacao.trim() || null,
      observacoesMd: valores.observacoesMd.trim() ? valores.observacoesMd : null,
    };

    setSalvando(true);
    try {
      const salvo = membro ? await atualizarMembro(membro.id, payload) : await criarMembro(payload);
      onSalvo(salvo, membro === null);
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
    <Modal titulo={membro ? "Editar membro" : "Cadastrar membro"} onFechar={onFechar} largura="lg">
      <form onSubmit={salvar} noValidate>
        <div className="space-y-4 px-5 py-4">
          <Campo rotulo="Nome" erro={erros.nome}>
            <input
              className={entrada}
              value={valores.nome}
              maxLength={120}
              placeholder="Maria Souza"
              autoFocus
              onChange={(e) => alterar("nome", e.target.value)}
            />
          </Campo>

          <div className="grid gap-4 sm:grid-cols-2">
            <Campo rotulo="Papel" erro={erros.papel}>
              <select
                className={entrada}
                value={valores.papel}
                onChange={(e) => alterar("papel", e.target.value as PapelMembro | "")}
              >
                <option value="">Selecione…</option>
                {PAPEIS.map((p) => (
                  <option key={p.valor} value={p.valor}>
                    {p.rotulo}
                  </option>
                ))}
              </select>
            </Campo>
            <Campo rotulo="Frente de atuação (opcional)" erro={erros.frenteAtuacao}>
              <input
                className={entrada}
                value={valores.frenteAtuacao}
                maxLength={80}
                placeholder="Web, Mobile, API, Pagamentos…"
                onChange={(e) => alterar("frenteAtuacao", e.target.value)}
              />
            </Campo>
          </div>

          <Campo rotulo="E-mail (opcional)" erro={erros.email} dica="Use o e-mail corporativo.">
            <input
              type="email"
              className={entrada}
              value={valores.email}
              maxLength={160}
              placeholder="maria.souza@empresa.com"
              onChange={(e) => alterar("email", e.target.value)}
            />
          </Campo>

          <div>
            <MarkdownEditor
              id="observacoes-md"
              rotulo="Observações (Markdown)"
              valor={valores.observacoesMd}
              onChange={(v) => alterar("observacoesMd", v)}
              erro={erros.observacoesMd}
              placeholder={"- Responsável pelo fluxo de pagamentos\n- Disponível em horário comercial"}
            />
            <p className="mt-1 text-xs text-neutral-500">Não registre senhas, tokens pessoais ou dados sensíveis.</p>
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
            {salvando ? "Salvando…" : membro ? "Salvar alterações" : "Salvar membro"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
