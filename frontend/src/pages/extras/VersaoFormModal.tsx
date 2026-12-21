import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Badge } from "../../components/Badge";
import { MarkdownEditor } from "../../components/MarkdownEditor";
import { Modal } from "../../components/Modal";
import { ApiError } from "../../services/api";
import { listarSistemas } from "../../services/sistemasApi";
import { atualizarVersao, criarVersao } from "../../services/versoesApi";
import type { Sistema } from "../../types/sistema";
import { infoDoStatus, STATUS_VERSAO, type StatusVersao, type Versao, type VersaoForm } from "../../types/versao";
import { mensagemDe } from "../../utils/erros";

const entrada =
  "w-full rounded-md border border-line bg-base px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500 disabled:opacity-60";

interface Props {
  versao: Versao | null; // null = nova
  sistemaInicialId?: string;
  onFechar: () => void;
  onSalva: (versao: Versao, criada: boolean) => void;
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

function validar(v: VersaoForm): Record<string, string> {
  const erros: Record<string, string> = {};
  if (!v.sistemaId) erros.sistemaId = "Selecione o sistema";
  if (!v.codigoVersao.trim()) erros.codigoVersao = "Informe o código da versão";
  else if (!/^[A-Za-z0-9][A-Za-z0-9._+-]{0,59}$/.test(v.codigoVersao.trim()))
    erros.codigoVersao = "Use letras, números, ponto, hífen, + ou _, sem espaços (ex.: 1.4.0)";
  return erros;
}

export function VersaoFormModal({ versao, sistemaInicialId = "", onFechar, onSalva }: Props) {
  const editando = versao !== null;
  const statusFixo = versao !== null && (versao.status === "LIBERADA" || versao.status === "ARQUIVADA");

  const [sistemas, setSistemas] = useState<Sistema[]>([]);
  const [valores, setValores] = useState<VersaoForm>({
    sistemaId: versao?.sistemaId ?? sistemaInicialId,
    codigoVersao: versao?.codigoVersao ?? "",
    nome: versao?.nome ?? "",
    status: versao?.status ?? "PLANEJADA",
    dataPrevistaRelease: versao?.dataPrevistaRelease ?? "",
    notasMd: versao?.notasMd ?? "",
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

  const alterar = <K extends keyof VersaoForm>(campo: K, valor: VersaoForm[K]) =>
    setValores((v) => ({ ...v, [campo]: valor }));

  async function salvar(ev: FormEvent) {
    ev.preventDefault();
    const locais = validar(valores);
    setErros(locais);
    setErroGeral(null);
    if (Object.keys(locais).length > 0) return;

    const payload = {
      sistemaId: valores.sistemaId,
      codigoVersao: valores.codigoVersao.trim(),
      nome: valores.nome.trim() || null,
      status: valores.status,
      dataPrevistaRelease: valores.dataPrevistaRelease || null,
      notasMd: valores.notasMd.trim() ? valores.notasMd : null,
    };

    setSalvando(true);
    try {
      const salva = versao ? await atualizarVersao(versao.id, payload) : await criarVersao(payload);
      onSalva(salva, versao === null);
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

  const statusEditaveis = STATUS_VERSAO.filter((s) => s.valor === "PLANEJADA" || s.valor === "EM_TESTE");

  return (
    <Modal titulo={editando ? "Editar versão" : "Cadastrar versão"} onFechar={onFechar} largura="lg">
      <form onSubmit={salvar} noValidate>
        <div className="space-y-4 px-5 py-4">
          <Campo
            rotulo="Sistema"
            erro={erros.sistemaId}
            dica={editando ? "O sistema de uma versão não pode ser trocado." : undefined}
          >
            <select
              className={entrada}
              value={valores.sistemaId}
              disabled={editando}
              onChange={(e) => alterar("sistemaId", e.target.value)}
            >
              <option value="">Selecione…</option>
              {editando && versao && !sistemas.some((s) => s.id === versao.sistemaId) && (
                <option value={versao.sistemaId}>{versao.sistemaNome}</option>
              )}
              {sistemas.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.sigla} · {s.nome}
                </option>
              ))}
            </select>
          </Campo>

          <div className="grid gap-4 sm:grid-cols-2">
            <Campo rotulo="Código da versão" erro={erros.codigoVersao} dica="Prefira SemVer: 1.4.0, 2.0.0-hmg.1">
              <input
                className={`${entrada} font-mono`}
                value={valores.codigoVersao}
                maxLength={60}
                placeholder="1.4.0"
                autoFocus
                onChange={(e) => alterar("codigoVersao", e.target.value.replace(/\s/g, ""))}
              />
            </Campo>
            <Campo rotulo="Nome (opcional)" erro={erros.nome}>
              <input
                className={entrada}
                value={valores.nome}
                maxLength={120}
                placeholder="Release Pix v2"
                onChange={(e) => alterar("nome", e.target.value)}
              />
            </Campo>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Campo
              rotulo="Status"
              erro={erros.status}
              dica={statusFixo ? "Para mudar este status, use as ações da listagem." : undefined}
            >
              {statusFixo && versao ? (
                <div className="py-1.5">
                  <Badge tom={infoDoStatus(versao.status).tom}>{infoDoStatus(versao.status).rotulo}</Badge>
                </div>
              ) : (
                <select
                  className={entrada}
                  value={valores.status}
                  onChange={(e) => alterar("status", e.target.value as StatusVersao)}
                >
                  {statusEditaveis.map((s) => (
                    <option key={s.valor} value={s.valor}>
                      {s.rotulo}
                    </option>
                  ))}
                </select>
              )}
            </Campo>
            <Campo rotulo="Data prevista de release" erro={erros.dataPrevistaRelease}>
              <input
                type="date"
                className={entrada}
                value={valores.dataPrevistaRelease}
                onChange={(e) => alterar("dataPrevistaRelease", e.target.value)}
              />
            </Campo>
          </div>

          <MarkdownEditor
            id="notas-md"
            rotulo="Notas da versão (Markdown)"
            valor={valores.notasMd}
            onChange={(v) => alterar("notasMd", v)}
            erro={erros.notasMd}
            placeholder={"## Escopo\n- Item entregue\n\n## Riscos conhecidos"}
          />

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
            {salvando ? "Salvando…" : editando ? "Salvar alterações" : "Salvar versão"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
