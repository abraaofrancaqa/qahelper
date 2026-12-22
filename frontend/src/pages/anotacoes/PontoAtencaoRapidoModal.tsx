import { useEffect, useState, type FormEvent } from "react";
import { Badge } from "../../components/Badge";
import { MarkdownEditor } from "../../components/MarkdownEditor";
import { Modal } from "../../components/Modal";
import { ApiError } from "../../services/api";
import { listarMembros } from "../../services/membrosApi";
import { criarPontoRapido } from "../../services/pontosAtencaoApi";
import { listarSistemas } from "../../services/sistemasApi";
import { listarVersoes } from "../../services/versoesApi";
import type { Membro } from "../../types/membro";
import type { PontoAtencao } from "../../types/pontoAtencao";
import type { Sistema } from "../../types/sistema";
import type { Versao } from "../../types/versao";
import { mensagemDe } from "../../utils/erros";

const entrada =
  "w-full rounded-md border border-line bg-base px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500 disabled:opacity-60";

interface Props {
  sistemaInicialId: string;
  versaoInicialId: string;
  onFechar: () => void;
  onCriado: (ponto: PontoAtencao) => void;
}

/** "+ Ponto de Atenção": cria CRITICA / ABERTO sem sair da daily e, por padrão, a atividade CRITICA / A_FAZER. */
export function PontoAtencaoRapidoModal({ sistemaInicialId, versaoInicialId, onFechar, onCriado }: Props) {
  const [membros, setMembros] = useState<Membro[]>([]);
  const [sistemas, setSistemas] = useState<Sistema[]>([]);
  const [versoes, setVersoes] = useState<Versao[]>([]);

  const [titulo, setTitulo] = useState("");
  const [detalhesMd, setDetalhesMd] = useState("");
  const [responsavelId, setResponsavelId] = useState("");
  const [sistemaId, setSistemaId] = useState(sistemaInicialId);
  const [versaoId, setVersaoId] = useState(versaoInicialId);
  const [gerarAtividade, setGerarAtividade] = useState(true);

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
    if (!detalhesMd.trim()) locais.detalhesMd = "Descreva o contexto, o impacto e a ação esperada";
    if (gerarAtividade && !responsavelId) {
      locais.responsavelId = "Informe o responsável para gerar a atividade (ou desmarque a opção)";
    }
    setErros(locais);
    setErroGeral(null);
    if (Object.keys(locais).length > 0) return;

    setSalvando(true);
    try {
      const criado = await criarPontoRapido({
        titulo: titulo.trim(),
        detalhesMd,
        responsavelId: responsavelId ? Number(responsavelId) : null,
        sistemaId: sistemaId || null,
        versaoId: versaoId || null,
        gerarAtividade,
      });
      onCriado(criado);
    } catch (e) {
      if (e instanceof ApiError) {
        setErros(e.campos);
        setErroGeral(Object.keys(e.campos).length > 0 ? null : e.message);
      } else {
        setErroGeral("Erro inesperado ao criar o ponto de atenção");
      }
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Modal titulo="Novo ponto de atenção crítico" onFechar={onFechar} largura="lg">
      <form onSubmit={salvar} noValidate>
        <div className="space-y-4 px-5 py-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-400">
            Será criado como <Badge tom="danger">Crítica</Badge> e <Badge tom="primary">Aberto</Badge>.
          </div>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-neutral-200">Título</span>
            <input
              className={entrada}
              value={titulo}
              maxLength={160}
              placeholder="Gateway fora do ar em HMG"
              autoFocus
              onChange={(e) => setTitulo(e.target.value)}
            />
            {erros.titulo && (
              <span role="alert" className="mt-1 block text-xs text-rose-400">
                {erros.titulo}
              </span>
            )}
          </label>

          <MarkdownEditor
            id="detalhes-rapido"
            rotulo="Detalhes (Markdown)"
            valor={detalhesMd}
            onChange={setDetalhesMd}
            erro={erros.detalhesMd}
            placeholder={"Contexto, impacto e ação esperada."}
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-neutral-200">Responsável</span>
              <select className={entrada} value={responsavelId} onChange={(e) => setResponsavelId(e.target.value)}>
                <option value="">Sem responsável</option>
                {membros.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nome}
                  </option>
                ))}
              </select>
              {erros.responsavelId && (
                <span role="alert" className="mt-1 block text-xs text-rose-400">
                  {erros.responsavelId}
                </span>
              )}
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-neutral-200">Sistema (opcional)</span>
              <select
                className={entrada}
                value={sistemaId}
                onChange={(e) => {
                  setSistemaId(e.target.value);
                  setVersaoId("");
                }}
              >
                <option value="">Sem sistema</option>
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
                {versoes.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.codigoVersao}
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

          <label className="flex items-start gap-2 text-sm text-neutral-200">
            <input type="checkbox" className="mt-1" checked={gerarAtividade} onChange={(e) => setGerarAtividade(e.target.checked)} />
            <span>
              Gerar atividade correspondente em Minhas Atividades
              <span className="block text-xs text-neutral-500">Prioridade crítica, status “A fazer”, vinculada a este ponto. Exige responsável.</span>
            </span>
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
            className="rounded-md bg-danger px-3 py-1.5 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60"
          >
            {salvando ? "Criando…" : "Criar e inserir na daily"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
