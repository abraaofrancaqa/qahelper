import React, { useEffect, useState } from "react";
import {
  alterarStatusPontoAtencao,
  excluirPontoAtencao,
  listarPontosAtencao,
  salvarPontoAtencao,
} from "../services/pontosAtencaoService";

const SEVERIDADE_STYLE = {
  CRITICA: "bg-[#E11D48]/15 text-[#FDA4AF] border-[#E11D48]/40",
  ALTA: "bg-[#8B5CF6]/15 text-[#C4B5FD] border-[#8B5CF6]/40",
  ATENCAO: "bg-[#14B8A6]/15 text-[#5EEAD4] border-[#14B8A6]/40",
};

const STATUS_STYLE = {
  ABERTO: "bg-[#E11D48]/15 text-[#FDA4AF]",
  EM_TRATAMENTO: "bg-[#8B5CF6]/15 text-[#C4B5FD]",
  RESOLVIDO: "bg-[#10B981]/15 text-[#6EE7B7]",
  DESCARTADO: "bg-[#545352]/40 text-[#B8B6B4]",
};

function renderSafeMarkdownPreview(md = "") {
  const escaped = md
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return escaped
    .replace(/^### (.*)$/gm, "<h4 class='font-semibold text-[#F5F5F5] mt-2'>$1</h4>")
    .replace(/\*\*(.*?)\*\*/g, "<strong class='text-[#F5F5F5]'>$1</strong>")
    .replace(/`([^`]+)`/g, "<code class='px-1 py-0.5 rounded bg-[#1A1A1A] text-[#C4B5FD]'>$1</code>")
    .replace(/\n/g, "<br/>");
}

const INITIAL_FORM = {
  titulo: "",
  severidade: "ALTA",
  status: "ABERTO",
  sistemaId: "",
  versaoId: "",
  ambienteId: "",
  responsavelId: "",
  origemAtividadeId: "",
  detalhesMd: "",
};

export default function PontosAtencaoPage({ filters }) {
  const [itens, setItens] = useState([]);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [filtroStatus, setFiltroStatus] = useState("all");
  const [filtroSeveridade, setFiltroSeveridade] = useState("all");
  const [previewTab, setPreviewTab] = useState(false);

  async function carregar() {
    setLoading(true);
    setErro("");
    try {
      const data = await listarPontosAtencao({
        status: filtroStatus,
        severidade: filtroSeveridade,
        sistemaId: filters?.sistema_id,
        versaoId: filters?.versao_id,
      });
      setItens(data || []);
    } catch (e) {
      setErro(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    carregar();
  }, [filtroStatus, filtroSeveridade, filters?.sistema_id, filters?.versao_id]);

  async function handleSubmit(e) {
    e.preventDefault();
    setErro("");
    try {
      const payload = {
        titulo: form.titulo,
        severidade: form.severidade,
        status: form.status,
        sistemaId: form.sistemaId ? Number(form.sistemaId) : null,
        versaoId: form.versaoId ? Number(form.versaoId) : null,
        ambienteId: form.ambienteId ? Number(form.ambienteId) : null,
        responsavelId: form.responsavelId ? Number(form.responsavelId) : null,
        origemAtividadeId: form.origemAtividadeId ? Number(form.origemAtividadeId) : null,
        detalhesMd: form.detalhesMd,
      };
      await salvarPontoAtencao(editingId, payload);
      setEditingId(null);
      setForm(INITIAL_FORM);
      await carregar();
    } catch (e) {
      setErro(e.message);
    }
  }

  function iniciarEdicao(item) {
    setEditingId(item.id);
    setForm({
      titulo: item.titulo || "",
      severidade: item.severidade || "ALTA",
      status: item.status || "ABERTO",
      sistemaId: item.sistemaId ?? "",
      versaoId: item.versaoId ?? "",
      ambienteId: item.ambienteId ?? "",
      responsavelId: item.responsavelId ?? "",
      origemAtividadeId: item.origemAtividadeId ?? "",
      detalhesMd: item.detalhesMd || "",
    });
  }

  async function handleStatusChange(id, novoStatus) {
    try {
      await alterarStatusPontoAtencao(id, novoStatus);
      await carregar();
    } catch (e) {
      setErro(e.message);
    }
  }

  async function handleDelete(id) {
    try {
      await excluirPontoAtencao(id);
      await carregar();
    } catch (e) {
      setErro(e.message);
    }
  }

  return (
    <div className="space-y-6 text-[#F5F5F5]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#545352] pb-4">
        <div>
          <p className="text-xs text-[#B8B6B4]">04 — Atividades</p>
          <h1 className="text-2xl font-semibold">Pontos de atenção</h1>
        </div>
        <div className="flex gap-2">
          <select
            value={filtroStatus}
            onChange={(e) => setFiltroStatus(e.target.value)}
            className="bg-[#2B2A29] border border-[#5C5A58] rounded px-3 py-1.5 text-sm"
          >
            <option value="all">Todos os status</option>
            <option value="ABERTO">ABERTO</option>
            <option value="EM_TRATAMENTO">EM_TRATAMENTO</option>
            <option value="RESOLVIDO">RESOLVIDO</option>
            <option value="DESCARTADO">DESCARTADO</option>
          </select>
          <select
            value={filtroSeveridade}
            onChange={(e) => setFiltroSeveridade(e.target.value)}
            className="bg-[#2B2A29] border border-[#5C5A58] rounded px-3 py-1.5 text-sm"
          >
            <option value="all">Todas severidades</option>
            <option value="CRITICA">CRITICA</option>
            <option value="ALTA">ALTA</option>
            <option value="ATENCAO">ATENCAO</option>
          </select>
        </div>
      </div>

      {erro && (
        <div className="p-3 rounded bg-[#E11D48]/15 border border-[#E11D48]/40 text-sm text-[#FDA4AF]">
          {erro}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-[#2B2A29] border border-[#454443] rounded-lg p-4 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            required
            placeholder="Título do risco, bloqueio ou prioridade"
            value={form.titulo}
            onChange={(e) => setForm({ ...form, titulo: e.target.value })}
            className="md:col-span-2 bg-[#1A1A1A] border border-[#5C5A58] rounded px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={form.severidade}
              onChange={(e) => setForm({ ...form, severidade: e.target.value })}
              className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2 py-2 text-sm"
            >
              <option value="CRITICA">CRITICA</option>
              <option value="ALTA">ALTA</option>
              <option value="ATENCAO">ATENCAO</option>
            </select>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2 py-2 text-sm"
            >
              <option value="ABERTO">ABERTO</option>
              <option value="EM_TRATAMENTO">EM_TRATAMENTO</option>
              <option value="RESOLVIDO">RESOLVIDO</option>
              <option value="DESCARTADO">DESCARTADO</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
          <input
            type="number"
            placeholder="Sistema ID"
            value={form.sistemaId}
            onChange={(e) => setForm({ ...form, sistemaId: e.target.value })}
            className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2.5 py-1.5 text-sm"
          />
          <input
            type="number"
            placeholder="Versão ID"
            value={form.versaoId}
            onChange={(e) => setForm({ ...form, versaoId: e.target.value })}
            className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2.5 py-1.5 text-sm"
          />
          <input
            type="number"
            placeholder="Ambiente ID"
            value={form.ambienteId}
            onChange={(e) => setForm({ ...form, ambienteId: e.target.value })}
            className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2.5 py-1.5 text-sm"
          />
          <input
            type="number"
            placeholder="Responsável ID"
            value={form.responsavelId}
            onChange={(e) => setForm({ ...form, responsavelId: e.target.value })}
            className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2.5 py-1.5 text-sm"
          />
          <input
            type="number"
            placeholder="Origem Atividade ID"
            value={form.origemAtividadeId}
            onChange={(e) => setForm({ ...form, origemAtividadeId: e.target.value })}
            className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2.5 py-1.5 text-sm"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-[#B8B6B4]">Detalhes (Markdown — sem credenciais)</span>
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
              className="min-h-[110px] p-3 rounded bg-[#1A1A1A] border border-[#5C5A58] text-sm text-[#B8B6B4]"
              dangerouslySetInnerHTML={{ __html: renderSafeMarkdownPreview(form.detalhesMd) }}
            />
          ) : (
            <textarea
              required
              rows={4}
              placeholder="Contexto, impacto e ação esperada..."
              value={form.detalhesMd}
              onChange={(e) => setForm({ ...form, detalhesMd: e.target.value })}
              className="w-full bg-[#1A1A1A] border border-[#5C5A58] rounded p-3 text-sm font-mono"
            />
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="submit"
            className="px-4 py-2 rounded bg-[#2563EB] hover:bg-[#3B82F6] text-sm font-medium"
          >
            {editingId ? "Atualizar ponto" : "Registrar ponto"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(INITIAL_FORM);
              }}
              className="px-3 py-2 rounded bg-[#454443] text-sm"
            >
              Cancelar
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <p className="text-sm text-[#B8B6B4]">Carregando pontos de atenção...</p>
      ) : (
        <div className="space-y-3">
          {itens.map((item) => (
            <div
              key={item.id}
              className="bg-[#2B2A29] border border-[#454443] rounded-lg p-4 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 text-xs font-medium rounded border ${
                      SEVERIDADE_STYLE[item.severidade] || ""
                    }`}
                  >
                    {item.severidade}
                  </span>
                  <span
                    className={`px-2 py-0.5 text-xs rounded ${
                      STATUS_STYLE[item.status] || ""
                    }`}
                  >
                    {item.status}
                  </span>
                  <h2 className="font-semibold text-base">{item.titulo}</h2>
                </div>
                <div className="flex items-center gap-2">
                  {item.status !== "RESOLVIDO" && (
                    <button
                      type="button"
                      onClick={() =>
                        handleStatusChange(
                          item.id,
                          item.status === "ABERTO" ? "EM_TRATAMENTO" : "RESOLVIDO"
                        )
                      }
                      className="px-2.5 py-1 rounded bg-[#454443] hover:bg-[#545352] text-xs"
                    >
                      {item.status === "ABERTO" ? "Iniciar tratamento" : "Marcar resolvido"}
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
                    className="px-2.5 py-1 rounded bg-[#E11D48]/20 text-[#FDA4AF] text-xs"
                  >
                    Excluir
                  </button>
                </div>
              </div>

              <div
                className="text-sm text-[#B8B6B4]"
                dangerouslySetInnerHTML={{ __html: renderSafeMarkdownPreview(item.detalhesMd) }}
              />

              <div className="text-xs text-[#7A7876] flex flex-wrap gap-3">
                {item.sistemaSigla && <span>Sistema: {item.sistemaSigla}</span>}
                {item.responsavelNome && <span>Responsável: {item.responsavelNome}</span>}
                <span>Atualizado: {new Date(item.atualizadoEm).toLocaleString("pt-BR")}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}