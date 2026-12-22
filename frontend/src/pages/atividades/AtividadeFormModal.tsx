import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { MarkdownEditor } from "../../components/MarkdownEditor";
import { Modal } from "../../components/Modal";
import { ApiError } from "../../services/api";
import { atualizarAtividade, criarAtividade } from "../../services/atividadesApi";
import { listarMembros } from "../../services/membrosApi";
import { listarSistemas } from "../../services/sistemasApi";
import { listarVersoes } from "../../services/versoesApi";
import { PRIORIDADES, STATUS_ATIVIDADE, type Atividade, type PrioridadeAtividade, type StatusAtividade } from "../../types/atividade";
import type { Membro } from "../../types/membro";
import type { Sistema } from "../../types/sistema";
import type { Versao } from "../../types/versao";
import { mensagemDe } from "../../utils/erros";

const entrada =
  "w-full rounded-md border border-line bg-base px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500 disabled:opacity-60";

interface Props {
  atividade: Atividade | null; // null = nova
  onFechar: () => void;
  onSalva: (atividade: Atividade, criada: boolean) => void;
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

export function AtividadeFormModal({ atividade, onFechar, onSalva }: Props) {
  const [membros, setMembros] = useState<Membro[]>([]);
  const [sistemas, setSistemas] = useState<Sistema[]>([]);
  const [versoes, setVersoes] = useState<Versao[]>([]);

  const [titulo, setTitulo] = useState(atividade?.titulo ?? "");
  const [membroId, setMembroId] = useState(atividade ? String(atividade.membroId) : "");
  const [sistemaId, setSistemaId] = useState(atividade?.sistemaId ?? "");
  const [versaoId, setVersaoId] = useState(atividade?.versaoId ?? "");
  const [status, setStatus] = useState<StatusAtividade>(atividade?.status ?? "A_FAZER");
  const [prioridade, setPrioridade] = useState<PrioridadeAtividade>(atividade?.prioridade ?? "MEDIA");
  const [descricaoMd, setDescricaoMd] = useState(atividade?.descricaoMd ?? "");

  const [erros, setErros] = useState<Record<string, string>>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    let cancelado = false;
    Promise.all([
      listarMembros({ busca: "", papel: "", status: "ativos" }),
      listarSistemas({ busca: "", tipo: "", status: "ativos" }),
    ])
      .then(([m, s]) => {
        if (cancelado) return;
        setMembros(m);
        setSistemas(s);
      })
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

  async function salvar(ev: FormEvent) {
    ev.preventDefault();
    const locais: Record<string, string> = {};
    if (!titulo.trim()) locais.titulo = "Informe o título";
    if (!membroId) locais.membroId = "Selecione o responsável";
    setErros(locais);
    setErroGeral(null);
    if (Object.keys(locais).length > 0) return;

    const payload = {
      titulo: titulo.trim(),
      membroId: Number(membroId),
      sistemaId: sistemaId || null,
      versaoId: versaoId || null,
      status,
      prioridade,
      descricaoMd: descricaoMd.trim() ? descricaoMd : null,
    };

    setSalvando(true);
    try {
      const salva = atividade ? await atualizarAtividade(atividade.id, payload) : await criarAtividade(payload);
      onSalva(salva, atividade === null);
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
    <Modal titulo={atividade ? "Editar atividade" : "Nova atividade"} onFechar={onFechar} largura="lg">
      <form onSubmit={salvar} noValidate>
        <div className="space-y-4 px-5 py-4">
          <Campo rotulo="Título" erro={erros.titulo}>
            <input
              className={entrada}
              value={titulo}
              maxLength={160}
              placeholder="Retestar bug de timeout no PIX"
              autoFocus
              onChange={(e) => setTitulo(e.target.value)}
            />
          </Campo>

          <div className="grid gap-4 sm:grid-cols-3">
            <Campo rotulo="Responsável" erro={erros.membroId}>
              <select className={entrada} value={membroId} onChange={(e) => setMembroId(e.target.value)}>
                <option value="">Selecione…</option>
                {atividade && !membros.some((m) => m.id === atividade.membroId) && (
                  <option value={atividade.membroId}>{atividade.membroNome}</option>
                )}
                {membros.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nome}
                  </option>
                ))}
              </select>
            </Campo>
            <Campo
              rotulo="Status"
              erro={erros.status}
              dica={status === "FINALIZADA" ? "A data de conclusão é preenchida automaticamente." : undefined}
            >
              <select className={entrada} value={status} onChange={(e) => setStatus(e.target.value as StatusAtividade)}>
                {STATUS_ATIVIDADE.map((s) => (
                  <option key={s.valor} value={s.valor}>
                    {s.rotulo}
                  </option>
                ))}
              </select>
            </Campo>
            <Campo rotulo="Prioridade" erro={erros.prioridade}>
              <select className={entrada} value={prioridade} onChange={(e) => setPrioridade(e.target.value as PrioridadeAtividade)}>
                {PRIORIDADES.map((p) => (
                  <option key={p.valor} value={p.valor}>
                    {p.rotulo}
                  </option>
                ))}
              </select>
            </Campo>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Campo rotulo="Sistema (opcional)" erro={erros.sistemaId}>
              <select
                className={entrada}
                value={sistemaId}
                onChange={(e) => {
                  setSistemaId(e.target.value);
                  setVersaoId("");
                }}
              >
                <option value="">Sem sistema</option>
                {atividade?.sistemaId && !sistemas.some((s) => s.id === atividade.sistemaId) && (
                  <option value={atividade.sistemaId}>{atividade.sistemaSigla}</option>
                )}
                {sistemas.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.sigla} · {s.nome}
                  </option>
                ))}
              </select>
            </Campo>
            <Campo rotulo="Versão (opcional)" erro={erros.versaoId}>
              <select className={entrada} value={versaoId} disabled={!sistemaId} onChange={(e) => setVersaoId(e.target.value)}>
                <option value="">{sistemaId ? "Sem versão" : "Selecione um sistema"}</option>
                {atividade?.versaoId && atividade.sistemaId === sistemaId && !versoes.some((v) => v.id === atividade.versaoId) && (
                  <option value={atividade.versaoId}>{atividade.versaoCodigo}</option>
                )}
                {versoes.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.codigoVersao}
                    {v.nome ? ` · ${v.nome}` : ""}
                  </option>
                ))}
              </select>
            </Campo>
          </div>

          <div>
            <MarkdownEditor
              id="descricao-atividade"
              rotulo="Descrição (Markdown)"
              valor={descricaoMd}
              onChange={setDescricaoMd}
              erro={erros.descricaoMd}
              placeholder={"- [ ] Reproduzir em HMG\n- [ ] Anexar evidência\n\nLink da evidência: ..."}
            />
            <p className="mt-1 text-xs text-neutral-500">Sem senhas, tokens ou Authorization: Bearer.</p>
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
            {salvando ? "Salvando…" : atividade ? "Salvar alterações" : "Salvar atividade"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
