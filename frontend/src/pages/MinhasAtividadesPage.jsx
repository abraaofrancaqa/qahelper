import React, { useEffect, useState } from "react";
import {
  alterarStatusAtividade,
  excluirAtividade,
  listarAtividades,
  salvarAtividade,
} from "../services/minhasAtividadesService";
import { salvarPontoAtencao } from "../services/pontosAtencaoService";

const STATUS_STYLE = {
  A_FAZER: "bg-[#545352]/40 text-[#E5E5E5] border-[#7A7876]/50",
  EM_ANDAMENTO: "bg-[#8B5CF6]/15 text-[#C4B5FD] border-[#8B5CF6]/40",
  BLOQUEADA: "bg-[#E11D48]/15 text-[#FDA4AF] border-[#E11D48]/40",
  FINALIZADA: "bg-[#10B981]/15 text-[#6EE7B7] border-[#10B981]/40",
};

const PRIORIDADE_STYLE = {
  CRITICA: "text-[#FDA4AF] border-[#E11D48]/40 bg-[#E11D48]/10",
  ALTA: "text-[#C4B5FD] border-[#8B5CF6]/40 bg-[#8B5CF6]/10",
  MEDIA: "text-[#5EEAD4] border-[#14B8A6]/40 bg-[#14B8A6]/10",
  BAIXA: "text-[#B8B6B4] border-[#545352] bg-[#2B2A29]",
};

function renderSafeMarkdownPreview(md = "") {
  const escaped = md
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return escaped
    .replace(/^### (.*)$/gm, "<h4 class='font-semibold text-[#F5F5F5] mt-2'>$1</h4>")
    .replace(/\*\*(.*?)\*\*/g, "<strong class='text-[#F5F5F5]'>$1</strong>")
    .replace(
      /`([^`]+)`/g,
      "<code class='px-1 py-0.5 rounded bg-[#1A1A1A] text-[#C4B5FD]'>$1</code>"
    )
    .replace(/\n/g, "<br/>");
}

const INITIAL_FORM = {
  titulo: "",
  sistemaId: "",
  versaoId: "",
  status: "A_FAZER",
  prioridade: "MEDIA",
  descricaoMd: "",
};

export default function MinhasAtividadesPage({ filters, searchQuery, onNavigateShortcut }) {
  const [itens, setItens] = useState([]);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const [feedback, setFeedback] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [filtroStatus, setFiltroStatus] = useState("all");
  const [filtroPrioridade, setFiltroPrioridade] = useState("all");
  const [previewTab, setPreviewTab] = useState(false);

  async function carregar() {
    setLoading(true);
    setErro("");
    try {
      const data = await listarAtividades({
        status: filtroStatus,
        prioridade: filtroPrioridade,
        sistemaId: filters?.sistema_id,
        versaoId: filters?.versao_id,
      });
      setItens(Array.isArray(data) ? data : []);
    } catch (e) {
      setErro(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    carregar();
  }, [filtroStatus, filtroPrioridade, filters?.sistema_id, filters?.versao_id]);

  async function handleSubmit(e) {
    e.preventDefault();
    setErro("");
    setFeedback("");

    try {
      const payload = {
        titulo: form.titulo.trim(),
        membroId: null,
        sistemaId: form.sistemaId ? Number(form.sistemaId) : null,
        versaoId: form.versaoId ? Number(form.versaoId) : null,
        status: form.status,
        prioridade: form.prioridade,
        descricaoMd: form.descricaoMd || null,
      };
      await salvarAtividade(editingId, payload);
      setEditingId(null);
      setForm(INITIAL_FORM);
      setPreviewTab(false);
      setFeedback("Atividade salva com sucesso.");
      await carregar();
    } catch (e) {
      setErro(e.message);
    }
  }

  function iniciarEdicao(item) {
    setEditingId(item.id);
    setErro("");
    setFeedback("");
    setPreviewTab(false);
    setForm({
      titulo: item.titulo || "",
      sistemaId: item.sistemaId != null ? String(item.sistemaId) : "",
      versaoId: item.versaoId != null ? String(item.versaoId) : "",
      status: item.status || "A_FAZER",
      prioridade: item.prioridade || "MEDIA",
      descricaoMd: item.descricaoMd || "",
    });
  }

  async function handleStatusChange(id, novoStatus) {
    setErro("");
    setFeedback("");
    try {
      await alterarStatusAtividade(id, novoStatus);
      setFeedback(`Status atualizado para ${novoStatus}.`);
      await carregar();
    } catch (e) {
      setErro(e.message);
    }
  }

  async function handleEscalarPontoAtencao(item) {
    setErro("");
    setFeedback("");
    try {
      const severidade = item.prioridade === "CRITICA" ? "CRITICA" : "ALTA";
      await salvarPontoAtencao(null, {
        titulo: item.titulo,
        sistemaId: item.sistemaId || null,
        versaoId: item.versaoId || null,
        ambienteId: null,
        responsavelId: null,
        severidade,
        status: "ABERTO",
        origemAtividadeId: item.id,
        detalhesMd: item.descricaoMd || `Escalonado a partir da atividade #${item.id}.`,
      });
      setFeedback(`Atividade #${item.id} escalada para Pontos de atenção (${severidade}).`);
    } catch (e) {
      setErro(e.message);
    }
  }

  async function handleDelete(id) {
    setErro("");
    setFeedback("");
    try {
      await excluirAtividade(id);
      if (editingId === id) {
        setEditingId(null);
        setForm(INITIAL_FORM);
      }
      setFeedback("Atividade excluída.");
      await carregar();
    } catch (e) {
      setErro(e.message);
    }
  }

  const termoBusca = (searchQuery || "").trim().toLowerCase();
  const itensFiltrados = termoBusca
    ? itens.filter((item) => {
        const alvo = `${item.titulo || ""} ${item.sistemaSigla || ""} ${
          item.descricaoMd || ""
        }`.toLowerCase();
        return alvo.includes(termoBusca);
      })
    : itens;

  return (
    <div className="space-y-6 text-[#F5F5F5]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#545352] pb-4">
        <div>
          <p className="text-xs text-[#B8B6B4]">04 — Atividades</p>
          <h1 className="text-2xl font-semibold">Minhas Atividades</h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={filtroStatus}
            onChange={(e) => setFiltroStatus(e.target.value)}
            className="bg-[#2B2A29] border border-[#5C5A58] rounded px-3 py-1.5 text-sm"
          >
            <option value="all">Todos os status</option>
            <option value="A_FAZER">A_FAZER</option>
            <option value="EM_ANDAMENTO">EM_ANDAMENTO</option>
            <option value="BLOQUEADA">BLOQUEADA</option>
            <option value="FINALIZADA">FINALIZADA</option>
          </select>

          <select
            value={filtroPrioridade}
            onChange={(e) => setFiltroPrioridade(e.target.value)}
            className="bg-[#2B2A29] border border-[#5C5A58] rounded px-3 py-1.5 text-sm"
          >
            <option value="all">Todas prioridades</option>
            <option value="CRITICA">CRITICA</option>
            <option value="ALTA">ALTA</option>
            <option value="MEDIA">MEDIA</option>
            <option value="BAIXA">BAIXA</option>
          </select>
        </div>
      </div>

      {erro && (
        <div className="p-3 rounded bg-[#E11D48]/15 border border-[#E11D48]/40 text-sm text-[#FDA4AF]">
          {erro}
        </div>
      )}
      {feedback && (
        <div className="p-3 rounded bg-[#10B981]/15 border border-[#10B981]/40 text-sm text-[#6EE7B7]">
          {feedback}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-[#2B2A29] border border-[#454443] rounded-lg p-4 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            required
            placeholder="Título da atividade (ex.: Validar fluxo de checkout)"
            value={form.titulo}
            onChange={(e) => setForm({ ...form, titulo: e.target.value })}
            className="md:col-span-2 bg-[#1A1A1A] border border-[#5C5A58] rounded px-3 py-2 text-sm"
          />
          <select
            value={form.prioridade}
            onChange={(e) => setForm({ ...form, prioridade: e.target.value })}
            className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2.5 py-2 text-sm"
          >
            <option value="BAIXA">BAIXA</option>
            <option value="MEDIA">MEDIA</option>
            <option value="ALTA">ALTA</option>
            <option value="CRITICA">CRITICA</option>
          </select>
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2.5 py-2 text-sm"
          >
            <option value="A_FAZER">A_FAZER</option>
            <option value="EM_ANDAMENTO">EM_ANDAMENTO</option>
            <option value="BLOQUEADA">BLOQUEADA</option>
            <option value="FINALIZADA">FINALIZADA</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="Sistema ID (opcional)"
            value={form.sistemaId}
            onChange={(e) => setForm({ ...form, sistemaId: e.target.value })}
            className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2.5 py-1.5 text-sm"
          />
          <input
            type="number"
            placeholder="Versão ID (opcional)"
            value={form.versaoId}
            onChange={(e) => setForm({ ...form, versaoId: e.target.value })}
            className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2.5 py-1.5 text-sm"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-[#B8B6B4]">Descrição / Checklist (Markdown)</span>
            <button
              type="button"
              onClick={() => setPreviewTab((prev) => !prev)}
              className="text-xs text-[#C4B5FD] hover:underline"
            >
              {previewTab ? "Editar Markdown" : "Prévia HTML"}
            </button>
          </div>
          {previewTab ? (
            <div
              className="min-h-[100px] p-3 rounded bg-[#1A1A1A] border border-[#5C5A58] text-sm text-[#B8B6B4]"
              dangerouslySetInnerHTML={{ __html: renderSafeMarkdownPreview(form.descricaoMd) }}
            />
          ) : (
            <textarea
              rows={4}
              placeholder="Detalhes, links de evidência ou checklist..."
              value={form.descricaoMd}
              onChange={(e) => setForm({ ...form, descricaoMd: e.target.value })}
              className="w-full bg-[#1A1A1A] border border-[#5C5A58] rounded p-3 text-sm font-mono"
            />
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="submit"
            className="px-4 py-2 rounded bg-[#2563EB] hover:bg-[#3B82F6] text-sm font-medium"
          >
            {editingId ? "Atualizar atividade" : "Salvar atividade"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(INITIAL_FORM);
                setPreviewTab(false);
              }}
              className="px-3 py-2 rounded bg-[#454443] text-sm"
            >
              Cancelar
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <p className="text-sm text-[#B8B6B4]">Carregando atividades...</p>
      ) : itensFiltrados.length === 0 ? (
        <div className="bg-[#2B2A29] border border-[#454443] rounded-lg p-6 text-sm text-[#B8B6B4]">
          Nenhuma atividade encontrada para os filtros selecionados.
        </div>
      ) : (
        <div className="space-y-3">
          {itensFiltrados.map((item) => {
            const podeEscalar = item.status === "BLOQUEADA" || item.prioridade === "CRITICA";
            return (
              <div
                key={item.id}
                className="bg-[#2B2A29] border border-[#454443] rounded-lg p-4 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2 py-0.5 text-xs font-medium rounded border ${
                        STATUS_STYLE[item.status] || ""
                      }`}
                    >
                      {item.status}
                    </span>
                    <span
                      className={`px-2 py-0.5 text-xs rounded border ${
                        PRIORIDADE_STYLE[item.prioridade] || ""
                      }`}
                    >
                      {item.prioridade}
                    </span>
                    <h2 className="font-semibold text-base">{item.titulo}</h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label={`Alterar status de ${item.titulo}`}
                      value={item.status}
                      onChange={(e) => handleStatusChange(item.id, e.target.value)}
                      className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2 py-1 text-xs"
                    >
                      <option value="A_FAZER">A_FAZER</option>
                      <option value="EM_ANDAMENTO">EM_ANDAMENTO</option>
                      <option value="BLOQUEADA">BLOQUEADA</option>
                      <option value="FINALIZADA">FINALIZADA</option>
                    </select>
                    {podeEscalar && (
                      <button
                        type="button"
                        onClick={() => handleEscalarPontoAtencao(item)}
                        className="px-2.5 py-1 rounded bg-[#E11D48]/20 text-[#FDA4AF] text-xs"
                      >
                        Escalar para Pontos de atenção
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => iniciarEdicao(item)}
                      className="px-2.5 py-1 rounded bg-[#454443] hover:bg-[#545352] text-xs"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="px-2.5 py-1 rounded bg-[#454443] hover:bg-[#545352] text-[#FDA4AF] text-xs"
                    >
                      Excluir
                    </button>
                  </div>
                </div>

                {item.descricaoMd && (
                  <div
                    className="text-sm text-[#B8B6B4]"
                    dangerouslySetInnerHTML={{ __html: renderSafeMarkdownPreview(item.descricaoMd) }}
                  />
                )}

                <div className="text-xs text-[#7A7876] flex flex-wrap gap-3">
                  {item.sistemaSigla && <span>Sistema: {item.sistemaSigla}</span>}
                  {item.dataConclusao && (
                    <span>Concluída em: {new Date(item.dataConclusao).toLocaleString("pt-BR")}</span>
                  )}
                  <span>Atualizado: {new Date(item.atualizadoEm).toLocaleString("pt-BR")}</span>
                  {onNavigateShortcut && podeEscalar && (
                    <button
                      type="button"
                      onClick={() => onNavigateShortcut("pontos-atencao", item.sistemaId)}
                      className="text-[#C4B5FD] hover:underline"
                    >
                      Ver Pontos de atenção →
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}