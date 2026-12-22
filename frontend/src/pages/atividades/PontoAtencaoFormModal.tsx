import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { X } from "lucide-react";
import { MarkdownEditor } from "../../components/MarkdownEditor";
import { Modal } from "../../components/Modal";
import { ApiError } from "../../services/api";
import { listarAmbientes } from "../../services/ambientesApi";
import { listarMembros } from "../../services/membrosApi";
import { atualizarPonto, criarPonto } from "../../services/pontosAtencaoApi";
import { listarSistemas } from "../../services/sistemasApi";
import { listarVersoes } from "../../services/versoesApi";
import type { Ambiente } from "../../types/ambiente";
import type { Membro } from "../../types/membro";
import {
  SEVERIDADES,
  STATUS_PONTO,
  type PontoAtencao,
  type PontoPrefill,
  type SeveridadePonto,
  type StatusPonto,
} from "../../types/pontoAtencao";
import type { Sistema } from "../../types/sistema";
import type { Versao } from "../../types/versao";
import { mensagemDe } from "../../utils/erros";

const entrada =
  "w-full rounded-md border border-line bg-base px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500 disabled:opacity-60";

interface Props {
  ponto: PontoAtencao | null; // null = novo
  prefill?: PontoPrefill;
  onFechar: () => void;
  onSalvo: (ponto: PontoAtencao, criado: boolean) => void;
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

export function PontoAtencaoFormModal({ ponto, prefill, onFechar, onSalvo }: Props) {
  const [sistemas, setSistemas] = useState<Sistema[]>([]);
  const [versoes, setVersoes] = useState<Versao[]>([]);
  const [ambientes, setAmbientes] = useState<Ambiente[]>([]);
  const [membros, setMembros] = useState<Membro[]>([]);

  const [titulo, setTitulo] = useState(ponto?.titulo ?? prefill?.titulo ?? "");
  const [severidade, setSeveridade] = useState<SeveridadePonto>(ponto?.severidade ?? prefill?.severidade ?? "ALTA");
  const [status, setStatus] = useState<StatusPonto>(ponto?.status ?? "ABERTO");
  const [sistemaId, setSistemaId] = useState(ponto?.sistemaId ?? prefill?.sistemaId ?? "");
  const [versaoId, setVersaoId] = useState(ponto?.versaoId ?? prefill?.versaoId ?? "");
  const [ambienteId, setAmbienteId] = useState(ponto?.ambienteId ?? "");
  const [responsavelId, setResponsavelId] = useState(
    ponto?.responsavelId != null ? String(ponto.responsavelId) : prefill?.responsavelId != null ? String(prefill.responsavelId) : "",
  );
  const [origem, setOrigem] = useState<{ id: string; titulo: string } | null>(
    ponto?.origemAtividadeId ? { id: ponto.origemAtividadeId, titulo: ponto.origemAtividadeTitulo ?? "" } : prefill?.origemAtividade ?? null,
  );
  const [detalhesMd, setDetalhesMd] = useState(ponto?.detalhesMd ?? "");

  const [erros, setErros] = useState<Record<string, string>>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    let cancelado = false;
    Promise.all([
      listarSistemas({ busca: "", tipo: "", status: "ativos" }),
      listarMembros({ busca: "", papel: "", status: "ativos" }),
    ])
      .then(([s, m]) => {
        if (cancelado) return;
        setSistemas(s);
        setMembros(m);
      })
      .catch((e) => !cancelado && setErroGeral(mensagemDe(e)));
    return () => {
      cancelado = true;
    };
  }, []);

  useEffect(() => {
    if (!sistemaId) {
      setVersoes([]);
      setAmbientes([]);
      return;
    }
    let cancelado = false;
    Promise.all([
      listarVersoes({ sistemaId, status: "", incluirArquivadas: false, de: "", ate: "", busca: "" }),
      listarAmbientes({ sistemaId, tipo: "", status: "ativos", busca: "" }),
    ])
      .then(([v, a]) => {
        if (cancelado) return;
        setVersoes(v);
        setAmbientes(a);
      })
      .catch(() => {
        if (cancelado) return;
        setVersoes([]);
        setAmbientes([]);
      });
    return () => {
      cancelado = true;
    };
  }, [sistemaId]);

  async function salvar(ev: FormEvent) {
    ev.preventDefault();
    const locais: Record<string, string> = {};
    if (!titulo.trim()) locais.titulo = "Informe o título";
    if (!detalhesMd.trim()) locais.detalhesMd = "Descreva o contexto, o impacto e a ação esperada";
    setErros(locais);
    setErroGeral(null);
    if (Object.keys(locais).length > 0) return;

    const payload = {
      titulo: titulo.trim(),
      sistemaId: sistemaId || null,
      versaoId: versaoId || null,
      ambienteId: ambienteId || null,
      responsavelId: responsavelId ? Number(responsavelId) : null,
      severidade,
      status,
      origemAtividadeId: origem?.id ?? null,
      detalhesMd,
    };

    setSalvando(true);
    try {
      const salvo = ponto ? await atualizarPonto(ponto.id, payload) : await criarPonto(payload);
      onSalvo(salvo, ponto === null);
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
    <Modal titulo={ponto ? "Editar ponto de atenção" : "Novo ponto de atenção"} onFechar={onFechar} largura="lg">
      <form onSubmit={salvar} noValidate>
        <div className="space-y-4 px-5 py-4">
          <Campo rotulo="Título" erro={erros.titulo}>
            <input
              className={entrada}
              value={titulo}
              maxLength={160}
              placeholder="HMG indisponível para o retest do PIX"
              autoFocus
              onChange={(e) => setTitulo(e.target.value)}
            />
          </Campo>

          <div className="grid gap-4 sm:grid-cols-3">
            <Campo rotulo="Severidade" erro={erros.severidade}>
              <select className={entrada} value={severidade} onChange={(e) => setSeveridade(e.target.value as SeveridadePonto)}>
                {SEVERIDADES.map((s) => (
                  <option key={s.valor} value={s.valor}>
                    {s.rotulo}
                  </option>
                ))}
              </select>
            </Campo>
            <Campo rotulo="Status" erro={erros.status}>
              <select className={entrada} value={status} onChange={(e) => setStatus(e.target.value as StatusPonto)}>
                {STATUS_PONTO.map((s) => (
                  <option key={s.valor} value={s.valor}>
                    {s.rotulo}
                  </option>
                ))}
              </select>
            </Campo>
            <Campo rotulo="Responsável (opcional)" erro={erros.responsavelId}>
              <select className={entrada} value={responsavelId} onChange={(e) => setResponsavelId(e.target.value)}>
                <option value="">Sem responsável</option>
                {ponto?.responsavelId != null && !membros.some((m) => m.id === ponto.responsavelId) && (
                  <option value={ponto.responsavelId}>{ponto.responsavelNome}</option>
                )}
                {membros.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nome}
                  </option>
                ))}
              </select>
            </Campo>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Campo rotulo="Sistema (opcional)" erro={erros.sistemaId}>
              <select
                className={entrada}
                value={sistemaId}
                onChange={(e) => {
                  setSistemaId(e.target.value);
                  setVersaoId("");
                  setAmbienteId("");
                }}
              >
                <option value="">Sem sistema</option>
                {ponto?.sistemaId && !sistemas.some((s) => s.id === ponto.sistemaId) && (
                  <option value={ponto.sistemaId}>{ponto.sistemaSigla}</option>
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
                {ponto?.versaoId && ponto.sistemaId === sistemaId && !versoes.some((v) => v.id === ponto.versaoId) && (
                  <option value={ponto.versaoId}>{ponto.versaoCodigo}</option>
                )}
                {versoes.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.codigoVersao}
                  </option>
                ))}
              </select>
            </Campo>
            <Campo rotulo="Ambiente (opcional)" erro={erros.ambienteId}>
              <select className={entrada} value={ambienteId} disabled={!sistemaId} onChange={(e) => setAmbienteId(e.target.value)}>
                <option value="">{sistemaId ? "Sem ambiente" : "Selecione um sistema"}</option>
                {ponto?.ambienteId && ponto.sistemaId === sistemaId && !ambientes.some((a) => a.id === ponto.ambienteId) && (
                  <option value={ponto.ambienteId}>{ponto.ambienteCodigo}</option>
                )}
                {ambientes.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.codigo} · {a.nome}
                  </option>
                ))}
              </select>
            </Campo>
          </div>

          {origem && (
            <div className="flex items-center justify-between gap-2 rounded-md border border-line bg-base px-3 py-2 text-sm">
              <span className="min-w-0 truncate text-neutral-300">
                Origem: atividade <strong className="text-white">{origem.titulo}</strong>
              </span>
              <button
                type="button"
                aria-label="Remover vínculo com a atividade de origem"
                onClick={() => setOrigem(null)}
                className="shrink-0 rounded-full p-1 text-neutral-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
          {erros.origemAtividadeId && (
            <span role="alert" className="block text-xs text-rose-400">
              {erros.origemAtividadeId}
            </span>
          )}

          <div>
            <MarkdownEditor
              id="detalhes-ponto"
              rotulo="Detalhes (Markdown)"
              valor={detalhesMd}
              onChange={setDetalhesMd}
              erro={erros.detalhesMd}
              placeholder={"## Contexto\n...\n\n## Impacto\n...\n\n## Ação esperada\n..."}
            />
            <p className="mt-1 text-xs text-neutral-500">Contexto, impacto e ação esperada. Sem senhas, tokens ou Authorization: Bearer.</p>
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
            {salvando ? "Salvando…" : ponto ? "Salvar alterações" : "Salvar ponto"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
