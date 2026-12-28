import React, { useEffect, useState } from "react";
import {
  alternarFixadaAnotacao,
  excluirAnotacaoAvulsa,
  listarAnotacoesAvulsas,
  salvarAnotacaoAvulsa,
} from "../services/anotacoesAvulsasService";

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
  tagsTexto: "",
  conteudoMd: "",
  fixada: false,
};

export default function AnotacoesAvulsasPage({ filters, searchQuery }) {
  const [itens, setItens] = useState([]);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const [feedback, setFeedback] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [filtroTag, setFiltroTag] = useState("");
  const [apenasFixadas, setApenasFixadas] = useState(false);
  const [buscaLocal, setBuscaLocal] = useState("");
  const [previewTab, setPreviewTab] = useState(false);

  const termoBusca = (buscaLocal || searchQuery || "").trim().toLowerCase();

  async function carregar() {
    setLoading(true);
    setErro("");
    try {
      const data = await listarAnotacoesAvulsas({
        sistemaId: filters?.sistema_id,
        fixada: apenasFixadas ? true : undefined,
        tag: filtroTag.trim() || undefined,
        q: termoBusca || undefined,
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
  }, [filters?.sistema_id, apenasFixadas, filtroTag, termoBusca]);

  async function handleSubmit(e) {
    e.preventDefault();
    setErro("");
    setFeedback("");

    const tags = form.tagsTexto
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    try {
      await salvarAnotacaoAvulsa(editingId, {
        titulo: form.titulo.trim(),
        sistemaId: form.sistemaId ? Number(form.sistemaId) : null,
        tags,
        conteudoMd: form.conteudoMd,
        fixada: form.fixada,
      });
      setEditingId(null);
      setForm(INITIAL_FORM);
      setPreviewTab(false);
      setFeedback("Anotação salva com sucesso.");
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
      tagsTexto: Array.isArray(item.tags) ? item.tags.join(", ") : "",
      conteudoMd: item.conteudoMd || "",
      fixada: Boolean(item.fixada),
    });
  }

  async function handleToggleFixada(id) {
    setErro("");
    try {
      await alternarFixadaAnotacao(id);
      await carregar();
    } catch (e) {
      setErro(e.message);
    }
  }

  async function handleDelete(id) {
    setErro("");
    setFeedback("");
    try {
      await excluirAnotacaoAvulsa(id);
      if (editingId === id) {
        setEditingId(null);
        setForm(INITIAL_FORM);
      }
      setFeedback("Anotação excluída.");
      await carregar();
    } catch (e) {
      setErro(e.message);
    }
  }

  return (
    <div className="space-y-6 text-[#F5F5F5]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#545352] pb-4">
        <div>
          <p className="text-xs text-[#B8B6B4]">05 — Anotações</p>
          <h1 className="text-2xl font-semibold">Anotações Avulsas</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            placeholder="Buscar em título, tags ou MD..."
            value={buscaLocal}
            onChange={(e) => setBuscaLocal(e.target.value)}
            className="w-56 bg-[#2B2A29] border border-[#5C5A58] rounded px-3 py-1.5 text-sm"
          />
          <input
            placeholder="Tag (ex.: pix, appium)"
            value={filtroTag}
            onChange={(e) => setFiltroTag(e.target.value)}
            className="w-40 bg-[#2B2A29] border border-[#5C5A58] rounded px-3 py-1.5 text-sm"
          />
          <label className="flex items-center gap-1.5 text-xs text-[#E5E5E5] bg-[#2B2A29] border border-[#5C5A58] rounded px-3 py-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={apenasFixadas}
              onChange={(e) => setApenasFixadas(e.target.checked)}
            />
            Fixadas
          </label>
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
            placeholder="Título curto da nota"
            value={form.titulo}
            onChange={(e) => setForm({ ...form, titulo: e.target.value })}
            className="md:col-span-2 bg-[#1A1A1A] border border-[#5C5A58] rounded px-3 py-2 text-sm"
          />
          <input
            type="number"
            placeholder="Sistema ID (opcional)"
            value={form.sistemaId}
            onChange={(e) => setForm({ ...form, sistemaId: e.target.value })}
            className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2.5 py-2 text-sm"
          />
          <label className="flex items-center gap-2 bg-[#1A1A1A] border border-[#5C5A58] rounded px-3 py-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.fixada}
              onChange={(e) => setForm({ ...form, fixada: e.target.checked })}
            />
            Fixar no topo
          </label>
        </div>

        <input
          placeholder="Tags separadas por vírgula (ex.: pix, appium, regressao)"
          value={form.tagsTexto}
          onChange={(e) => setForm({ ...form, tagsTexto: e.target.value })}
          className="w-full bg-[#1A1A1A] border border-[#5C5A58] rounded px-3 py-1.5 text-sm"
        />

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-[#B8B6B4]">Conteúdo (Markdown)</span>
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
              dangerouslySetInnerHTML={{ __html: renderSafeMarkdownPreview(form.conteudoMd) }}
            />
          ) : (
            <textarea
              required
              rows={4}
              placeholder="Comandos, queries sanitizadas, hipóteses de teste ou rascunhos..."
              value={form.conteudoMd}
              onChange={(e) => setForm({ ...form, conteudoMd: e.target.value })}
              className="w-full bg-[#1A1A1A] border border-[#5C5A58] rounded p-3 text-sm font-mono"
            />
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="submit"
            className="px-4 py-2 rounded bg-[#2563EB] hover:bg-[#3B82F6] text-sm font-medium"
          >
            {editingId ? "Atualizar anotação" : "Salvar anotação"}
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
        <p className="text-sm text-[#B8B6B4]">Carregando anotações...</p>
      ) : itens.length === 0 ? (
        <div className="bg-[#2B2A29] border border-[#454443] rounded-lg p-6 text-sm text-[#B8B6B4]">
          Nenhuma anotação avulsa encontrada.
        </div>
      ) : (
        <div className="space-y-3">
          {itens.map((item) => (
            <div
              key={item.id}
              className="bg-[#2B2A29] border border-[#454443] rounded-lg p-4 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {item.fixada && (
                    <span className="px-2 py-0.5 text-xs font-medium rounded border bg-[#14B8A6]/15 text-[#5EEAD4] border-[#14B8A6]/40">
                      FIXADA
                    </span>
                  )}
                  <h2 className="font-semibold text-base">{item.titulo}</h2>
                  {item.sistemaSigla && (
                    <span className="px-2 py-0.5 text-xs rounded border border-[#5C5A58] text-[#B8B6B4]">
                      {item.sistemaSigla}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleFixada(item.id)}
                    className="px-2.5 py-1 rounded bg-[#454443] hover:bg-[#545352] text-xs"
                  >
                    {item.fixada ? "Desafixar" : "Fixar"}
                  </button>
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

              {Array.isArray(item.tags) && item.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {item.tags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setFiltroTag(tag)}
                      className="px-2 py-0.5 text-xs rounded bg-[#1A1A1A] border border-[#5C5A58] text-[#C4B5FD] hover:border-[#8B5CF6]"
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              )}

              <div
                className="text-sm text-[#B8B6B4]"
                dangerouslySetInnerHTML={{ __html: renderSafeMarkdownPreview(item.conteudoMd) }}
              />

              <div className="text-xs text-[#7A7876]">
                Atualizado: {new Date(item.atualizadoEm).toLocaleString("pt-BR")}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
