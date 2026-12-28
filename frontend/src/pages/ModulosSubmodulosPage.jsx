import React, { useEffect, useState } from "react";
import {
  alternarAtivoModulo,
  excluirOuInativarModulo,
  listarArvoreModulos,
  salvarModuloTeste,
} from "../services/testesModulosService";

const INITIAL_FORM = {
  sistemaId: "",
  paiId: "",
  nome: "",
  sigla: "",
  descricaoMd: "",
  ativo: true,
};

export default function ModulosSubmodulosPage({ filters }) {
  const [arvore, setArvore] = useState([]);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const [feedback, setFeedback] = useState("");
  const [apenasAtivos, setApenasAtivos] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    ...INITIAL_FORM,
    sistemaId: filters?.sistema_id && filters.sistema_id !== "all" ? filters.sistema_id : "",
  });

  async function carregar() {
    setLoading(true);
    setErro("");
    try {
      const data = await listarArvoreModulos({
        sistemaId: filters?.sistema_id,
        apenasAtivos,
      });
      setArvore(Array.isArray(data) ? data : []);
    } catch (e) {
      setErro(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    carregar();
    if (filters?.sistema_id && filters.sistema_id !== "all" && !editingId) {
      setForm((prev) => ({ ...prev, sistemaId: String(filters.sistema_id) }));
    }
  }, [filters?.sistema_id, apenasAtivos]);

  async function handleSubmit(e) {
    e.preventDefault();
    setErro("");
    setFeedback("");
    try {
      await salvarModuloTeste(editingId, {
        sistemaId: Number(form.sistemaId),
        paiId: form.paiId ? Number(form.paiId) : null,
        nome: form.nome.trim(),
        sigla: form.sigla.trim().toUpperCase(),
        descricaoMd: form.descricaoMd || null,
        ativo: form.ativo,
      });
      setEditingId(null);
      setForm({
        ...INITIAL_FORM,
        sistemaId: form.sistemaId,
      });
      setFeedback("Módulo/Submódulo salvo com sucesso.");
      await carregar();
    } catch (e) {
      setErro(e.message);
    }
  }

  function iniciarEdicao(node) {
    setEditingId(node.id);
    setErro("");
    setFeedback("");
    setForm({
      sistemaId: String(node.sistemaId),
      paiId: node.paiId != null ? String(node.paiId) : "",
      nome: node.nome,
      sigla: node.sigla,
      descricaoMd: node.descricaoMd || "",
      ativo: Boolean(node.ativo),
    });
  }

  function prepararSubmodulo(raiz) {
    setEditingId(null);
    setForm({
      sistemaId: String(raiz.sistemaId),
      paiId: String(raiz.id),
      nome: "",
      sigla: "",
      descricaoMd: "",
      ativo: true,
    });
  }

  async function handleToggleAtivo(id) {
    setErro("");
    try {
      await alternarAtivoModulo(id);
      await carregar();
    } catch (e) {
      setErro(e.message);
    }
  }

  async function handleDelete(id) {
    setErro("");
    setFeedback("");
    try {
      await excluirOuInativarModulo(id);
      setFeedback("Operação concluída (inativado se houver vínculos).");
      await carregar();
    } catch (e) {
      setErro(e.message);
    }
  }

  return (
    <div className="space-y-6 text-[#F5F5F5]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#545352] pb-4">
        <div>
          <p className="text-xs text-[#B8B6B4]">02 — Testes</p>
          <h1 className="text-2xl font-semibold">Módulos e Submódulos</h1>
        </div>
        <label className="flex items-center gap-2 text-xs bg-[#2B2A29] border border-[#5C5A58] rounded px-3 py-1.5 cursor-pointer">
          <input
            type="checkbox"
            checked={apenasAtivos}
            onChange={(e) => setApenasAtivos(e.target.checked)}
          />
          Apenas ativos
        </label>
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
        className="bg-[#2B2A29] border border-[#454443] rounded-lg p-4 space-y-3"
      >
        <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5">
          <input
            type="number"
            required
            placeholder="Sistema ID *"
            value={form.sistemaId}
            onChange={(e) => setForm({ ...form, sistemaId: e.target.value })}
            className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2.5 py-2 text-sm"
          />
          <select
            value={form.paiId}
            onChange={(e) => setForm({ ...form, paiId: e.target.value })}
            className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2.5 py-2 text-sm"
          >
            <option value="">Módulo raiz (&lt;MOD&gt;)</option>
            {arvore.map((raiz) => (
              <option key={raiz.id} value={raiz.id}>
                Sub de: {raiz.nome} ({raiz.sigla})
              </option>
            ))}
          </select>
          <input
            required
            placeholder="Nome (ex.: Usuario / Login)"
            value={form.nome}
            onChange={(e) => setForm({ ...form, nome: e.target.value })}
            className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2.5 py-2 text-sm"
          />
          <input
            required
            maxLength={16}
            placeholder="Sigla (ex.: USR, LGN)"
            value={form.sigla}
            onChange={(e) => setForm({ ...form, sigla: e.target.value.toUpperCase() })}
            className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2.5 py-2 text-sm font-mono uppercase"
          />
          <label className="flex items-center gap-2 bg-[#1A1A1A] border border-[#5C5A58] rounded px-3 py-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.ativo}
              onChange={(e) => setForm({ ...form, ativo: e.target.checked })}
            />
            Ativo
          </label>
        </div>

        <textarea
          rows={2}
          placeholder="Descrição em Markdown (opcional)"
          value={form.descricaoMd}
          onChange={(e) => setForm({ ...form, descricaoMd: e.target.value })}
          className="w-full bg-[#1A1A1A] border border-[#5C5A58] rounded p-2.5 text-sm font-mono"
        />

        <div className="flex gap-2">
          <button
            type="submit"
            className="px-4 py-2 rounded bg-[#2563EB] hover:bg-[#3B82F6] text-sm font-medium"
          >
            {editingId ? "Atualizar" : "Salvar"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm({ ...INITIAL_FORM, sistemaId: form.sistemaId });
              }}
              className="px-3 py-2 rounded bg-[#454443] text-sm"
            >
              Cancelar
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <p className="text-sm text-[#B8B6B4]">Carregando árvore...</p>
      ) : arvore.length === 0 ? (
        <div className="bg-[#2B2A29] border border-[#454443] rounded-lg p-6 text-sm text-[#B8B6B4]">
          Nenhum módulo cadastrado para o filtro atual.
        </div>
      ) : (
        <div className="space-y-3">
          {arvore.map((raiz) => (
            <div
              key={raiz.id}
              className="bg-[#2B2A29] border border-[#454443] rounded-lg p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 text-xs font-mono rounded bg-[#1A1A1A] border border-[#5C5A58] text-[#C4B5FD]">
                    {raiz.sigla}
                  </span>
                  <h2 className="font-semibold text-base">{raiz.nome}</h2>
                  {raiz.sistemaSigla && (
                    <span className="text-xs text-[#B8B6B4]">· {raiz.sistemaSigla}</span>
                  )}
                  <span
                    className={`px-2 py-0.5 text-xs rounded border ${
                      raiz.ativo
                        ? "bg-[#10B981]/15 text-[#6EE7B7] border-[#10B981]/40"
                        : "bg-[#E11D48]/15 text-[#FDA4AF] border-[#E11D48]/40"
                    }`}
                  >
                    {raiz.ativo ? "ATIVO" : "INATIVO"}
                  </span>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => prepararSubmodulo(raiz)}
                    className="px-2.5 py-1 rounded bg-[#2563EB]/20 text-[#93C5FD] text-xs"
                  >
                    + Submódulo
                  </button>
                  <button
                    type="button"
                    onClick={() => iniciarEdicao(raiz)}
                    className="px-2.5 py-1 rounded bg-[#454443] text-xs"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleAtivo(raiz.id)}
                    className="px-2.5 py-1 rounded bg-[#454443] text-xs"
                  >
                    {raiz.ativo ? "Inativar" : "Ativar"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(raiz.id)}
                    className="px-2.5 py-1 rounded bg-[#454443] text-[#FDA4AF] text-xs"
                  >
                    Excluir
                  </button>
                </div>
              </div>

              {raiz.submodulos?.length > 0 && (
                <div className="pl-4 border-l border-[#545352] space-y-2">
                  {raiz.submodulos.map((sub) => (
                    <div
                      key={sub.id}
                      className="flex flex-wrap items-center justify-between gap-2 bg-[#1A1A1A] border border-[#454443] rounded px-3 py-2 text-sm"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-mono text-[#5EEAD4]">
                          CT-{raiz.sigla}-{sub.sigla}-NNN
                        </span>
                        <span>{sub.nome}</span>
                        <span className="text-xs text-[#7A7876]">seq: {sub.sequenciaCt}</span>
                        <span
                          className={`px-1.5 py-0.5 text-[11px] rounded border ${
                            sub.ativo
                              ? "bg-[#10B981]/15 text-[#6EE7B7] border-[#10B981]/40"
                              : "bg-[#E11D48]/15 text-[#FDA4AF] border-[#E11D48]/40"
                          }`}
                        >
                          {sub.ativo ? "ATIVO" : "INATIVO"}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => iniciarEdicao(sub)}
                          className="px-2 py-0.5 rounded bg-[#454443] text-xs"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleAtivo(sub.id)}
                          className="px-2 py-0.5 rounded bg-[#454443] text-xs"
                        >
                          {sub.ativo ? "Inativar" : "Ativar"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(sub.id)}
                          className="px-2 py-0.5 rounded bg-[#454443] text-[#FDA4AF] text-xs"
                        >
                          Excluir
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}