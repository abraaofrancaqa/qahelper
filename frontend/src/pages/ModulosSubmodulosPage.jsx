import React, { useEffect, useMemo, useState } from "react";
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

  // Barra superior e filtros
  const [busca, setBusca] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("all"); // all | ativos | inativos
  const [expandidos, setExpandidos] = useState({});

  // Frame/Modal de criação e edição
  const [frameModo, setFrameModo] = useState(null); // null | 'novo' | 'editar'
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    ...INITIAL_FORM,
    sistemaId: filters?.sistema_id && filters.sistema_id !== "all" ? String(filters.sistema_id) : "",
  });

  async function carregar() {
    setLoading(true);
    setErro("");
    try {
      const data = await listarArvoreModulos({
        sistemaId: filters?.sistema_id,
        apenasAtivos: false,
      });
      const lista = Array.isArray(data) ? data : [];
      setArvore(lista);
      setExpandidos((prev) => {
        if (Object.keys(prev).length > 0) return prev;
        const inicial = {};
        lista.forEach((m) => {
          inicial[String(m.id)] = true;
        });
        return inicial;
      });
    } catch (e) {
      setErro(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    carregar();
  }, [filters?.sistema_id]);

  const termoBusca = busca.trim().toLowerCase();

  const arvoreFiltrada = useMemo(() => {
    return arvore
      .map((raiz) => {
        const subsFiltrados = (raiz.submodulos || []).filter((sub) => {
          if (filtroStatus === "ativos" && sub.ativo === false) return false;
          if (filtroStatus === "inativos" && sub.ativo !== false) return false;
          if (!termoBusca) return true;
          return (
            String(sub.nome || "").toLowerCase().includes(termoBusca) ||
            String(sub.sigla || "").toLowerCase().includes(termoBusca)
          );
        });

        const raizMatchBusca =
          !termoBusca ||
          String(raiz.nome || "").toLowerCase().includes(termoBusca) ||
          String(raiz.sigla || "").toLowerCase().includes(termoBusca);

        const raizMatchStatus =
          filtroStatus === "all" ||
          (filtroStatus === "ativos" && raiz.ativo !== false) ||
          (filtroStatus === "inativos" && raiz.ativo === false);

        if (!raizMatchBusca && subsFiltrados.length === 0) return null;
        if (!raizMatchStatus && subsFiltrados.length === 0) return null;

        return {
          ...raiz,
          submodulos: subsFiltrados,
        };
      })
      .filter(Boolean);
  }, [arvore, filtroStatus, termoBusca]);

  function abrirNovoModulo(preset = {}) {
    const sistId =
      preset.sistemaId ||
      (filters?.sistema_id && filters.sistema_id !== "all" ? String(filters.sistema_id) : "");

    setEditingId(null);
    setErro("");
    setFeedback("");
    setForm({
      ...INITIAL_FORM,
      sistemaId: String(sistId || ""),
      paiId: preset.paiId ? String(preset.paiId) : "",
    });
    setFrameModo("novo");
  }

  function abrirEditarNode(node) {
    setEditingId(node.id);
    setErro("");
    setFeedback("");
    setForm({
      sistemaId: String(node.sistemaId),
      paiId: node.paiId != null ? String(node.paiId) : "",
      nome: node.nome || "",
      sigla: node.sigla || "",
      descricaoMd: node.descricaoMd || "",
      ativo: Boolean(node.ativo),
    });
    setFrameModo("editar");
  }

  async function handleSalvarFrame(e) {
    e.preventDefault();
    setErro("");
    setFeedback("");
    try {
      const salvo = await salvarModuloTeste(frameModo === "editar" ? editingId : null, {
        sistemaId: Number(form.sistemaId),
        paiId: form.paiId ? Number(form.paiId) : null,
        nome: form.nome.trim(),
        sigla: form.sigla.trim().toUpperCase(),
        descricaoMd: form.descricaoMd || null,
        ativo: form.ativo,
      });
      setFrameModo(null);
      if (salvo?.paiId) {
        setExpandidos((prev) => ({ ...prev, [String(salvo.paiId)]: true }));
      }
      setFeedback("Módulo/Submódulo salvo com sucesso.");
      await carregar();
    } catch (e) {
      setErro(e.message);
    }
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

  function expandirTodos() {
    const next = {};
    arvore.forEach((m) => {
      next[String(m.id)] = true;
    });
    setExpandidos(next);
  }

  function recolherTodos() {
    setExpandidos({});
  }

  return (
    <div className="space-y-5 text-[#F5F5F5]">
      {/* Barra superior */}
      <section className="bg-[#2B2A29] border border-[#454443] rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[#B8B6B4]">02 — Testes</p>
            <h1 className="text-2xl font-semibold">Módulos e Submódulos</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={expandirTodos}
              className="px-3 py-1.5 rounded-lg bg-[#454443] hover:bg-[#545352] text-xs"
            >
              Expandir
            </button>
            <button
              type="button"
              onClick={recolherTodos}
              className="px-3 py-1.5 rounded-lg bg-[#454443] hover:bg-[#545352] text-xs"
            >
              Recolher
            </button>
            <button
              type="button"
              onClick={() => abrirNovoModulo()}
              className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#3B82F6] text-sm font-medium"
            >
              Novo módulo
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome ou sigla (ex.: USR, LGN)..."
            className="flex-1 min-w-[220px] bg-[#1A1A1A] border border-[#5C5A58] rounded-lg px-3 py-2 text-sm"
          />

          <select
            value={filtroStatus}
            onChange={(e) => setFiltroStatus(e.target.value)}
            className="bg-[#1A1A1A] border border-[#5C5A58] rounded-lg px-3 py-2 text-sm"
          >
            <option value="all">Status: Todos</option>
            <option value="ativos">Ativos</option>
            <option value="inativos">Inativos</option>
          </select>
        </div>
      </section>

      {erro && (
        <div className="p-3 rounded-lg bg-[#E11D48]/15 border border-[#E11D48]/40 text-sm text-[#FDA4AF]">
          {erro}
        </div>
      )}
      {feedback && (
        <div className="p-3 rounded-lg bg-[#10B981]/15 border border-[#10B981]/40 text-sm text-[#6EE7B7]">
          {feedback}
        </div>
      )}

      {/* Árvore hierárquica */}
      {loading ? (
        <div className="bg-[#2B2A29] border border-[#454443] rounded-xl p-6 text-sm text-[#B8B6B4]">
          Carregando árvore...
        </div>
      ) : arvoreFiltrada.length === 0 ? (
        <div className="bg-[#2B2A29] border border-[#454443] rounded-xl p-8 text-center text-sm text-[#B8B6B4]">
          Nenhum módulo encontrado para o filtro atual.
        </div>
      ) : (
        <div className="space-y-3">
          {arvoreFiltrada.map((raiz) => {
            const key = String(raiz.id);
            const aberta = termoBusca ? true : Boolean(expandidos[key]);
            const totalSubs = raiz.submodulos?.length || 0;

            return (
              <section
                key={raiz.id}
                className="bg-[#2B2A29] border border-[#454443] rounded-xl overflow-hidden"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-[#1A1A1A]/70 border-b border-[#454443]">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandidos((prev) => ({ ...prev, [key]: !prev[key] }))
                      }
                      className="flex items-center gap-2 text-left"
                    >
                      <span className="text-xs text-[#9A9896]">{aberta ? "▾" : "▸"}</span>
                      <span className="px-2 py-0.5 text-xs font-mono rounded bg-[#2563EB]/20 border border-[#2563EB]/40 text-[#93C5FD]">
                        {raiz.sigla}
                      </span>
                      <h2 className="font-semibold text-base">{raiz.nome}</h2>
                    </button>

                    {raiz.sistemaSigla && (
                      <span className="text-xs text-[#B8B6B4]">· {raiz.sistemaSigla}</span>
                    )}
                    <span className="text-xs text-[#9A9896]">
                      ({totalSubs} {totalSubs === 1 ? "submódulo" : "submódulos"})
                    </span>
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

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        abrirNovoModulo({ sistemaId: raiz.sistemaId, paiId: raiz.id })
                      }
                      className="px-2.5 py-1 rounded bg-[#2563EB]/20 hover:bg-[#2563EB]/30 text-[#93C5FD] text-xs font-medium"
                    >
                      + Submódulo
                    </button>
                    <button
                      type="button"
                      onClick={() => abrirEditarNode(raiz)}
                      className="px-2.5 py-1 rounded bg-[#454443] hover:bg-[#545352] text-xs"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleAtivo(raiz.id)}
                      className="px-2.5 py-1 rounded bg-[#454443] hover:bg-[#545352] text-xs"
                    >
                      {raiz.ativo ? "Inativar" : "Ativar"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(raiz.id)}
                      className="px-2.5 py-1 rounded bg-[#454443] hover:bg-[#545352] text-[#FDA4AF] text-xs"
                    >
                      Excluir
                    </button>
                  </div>
                </div>

                {aberta && totalSubs > 0 && (
                  <div className="divide-y divide-[#3A3938] bg-[#1A1A1A]/40">
                    {raiz.submodulos.map((sub) => (
                      <div
                        key={sub.id}
                        className="flex flex-wrap items-center justify-between gap-2 px-6 py-2.5 text-sm"
                      >
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#2B2A29] border border-[#5C5A58] text-[#5EEAD4]">
                            CT-{raiz.sigla}-{sub.sigla}-NNN
                          </span>
                          <span className="font-medium">{sub.nome}</span>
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
                            onClick={() => abrirEditarNode(sub)}
                            className="px-2 py-0.5 rounded bg-[#454443] hover:bg-[#545352] text-xs"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleAtivo(sub.id)}
                            className="px-2 py-0.5 rounded bg-[#454443] hover:bg-[#545352] text-xs"
                          >
                            {sub.ativo ? "Inativar" : "Ativar"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(sub.id)}
                            className="px-2 py-0.5 rounded bg-[#454443] hover:bg-[#545352] text-[#FDA4AF] text-xs"
                          >
                            Excluir
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* Frame / Modal de Cadastro e Edição */}
      {frameModo && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSalvarFrame}
            className="w-full max-w-2xl bg-[#2B2A29] border border-[#5C5A58] rounded-xl p-5 space-y-3.5 my-auto"
          >
            <div className="flex items-center justify-between border-b border-[#454443] pb-3">
              <div>
                <h2 className="text-lg font-semibold">
                  {frameModo === "editar" ? "Editar Módulo / Submódulo" : "Novo Módulo / Submódulo"}
                </h2>
                <p className="text-xs text-[#9A9896]">
                  Siglas ativas são únicas por escopo e não alteram códigos CT já gerados.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFrameModo(null)}
                className="px-2.5 py-1 rounded bg-[#454443] text-xs"
              >
                Cancelar
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              <input
                type="number"
                required
                placeholder="Sistema ID *"
                value={form.sistemaId}
                onChange={(e) => setForm({ ...form, sistemaId: e.target.value, paiId: "" })}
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
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              <input
                required
                placeholder="Nome (ex.: Usuario / Login)"
                value={form.nome}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
                className="md:col-span-2 bg-[#1A1A1A] border border-[#5C5A58] rounded px-2.5 py-2 text-sm"
              />
              <input
                required
                maxLength={16}
                placeholder="Sigla (ex.: USR, LGN)"
                value={form.sigla}
                onChange={(e) => setForm({ ...form, sigla: e.target.value.toUpperCase() })}
                className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2.5 py-2 text-sm font-mono uppercase"
              />
            </div>

            <textarea
              rows={3}
              placeholder="Descrição em Markdown (opcional)"
              value={form.descricaoMd}
              onChange={(e) => setForm({ ...form, descricaoMd: e.target.value })}
              className="w-full bg-[#1A1A1A] border border-[#5C5A58] rounded p-2.5 text-sm font-mono"
            />

            <div className="flex items-center justify-between pt-2">
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.ativo}
                  onChange={(e) => setForm({ ...form, ativo: e.target.checked })}
                />
                Ativo
              </label>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setFrameModo(null)}
                  className="px-3.5 py-2 rounded-lg bg-[#454443] text-sm"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#3B82F6] text-sm font-medium"
                >
                  {frameModo === "editar" ? "Atualizar" : "Salvar"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}