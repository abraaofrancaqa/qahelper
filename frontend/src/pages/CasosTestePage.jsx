import React, { useEffect, useMemo, useState } from "react";
import {
  duplicarCasoTeste,
  inativarCasoTeste,
  listarCasosTeste,
  salvarCasoTeste,
} from "../services/casosTesteService";
import { listarArvoreModulos } from "../services/testesModulosService";

const INITIAL_FORM = {
  sistemaId: "",
  moduloId: "",
  submoduloId: "",
  titulo: "",
  tipo: "FUNCIONAL",
  tipoExecucao: "MANUAL",
  prioridade: "MEDIA",
  preCondicoesMd: "",
  passosMd: "",
  resultadoEsperadoMd: "",
  payloadRefId: "",
  ativo: true,
};

function extrairNumeroCodigo(codigo = "") {
  const parts = String(codigo).split("-");
  const n = Number(parts[parts.length - 1]);
  return Number.isFinite(n) ? n : Number.MAX_SAFE_INTEGER;
}

function formatarProximoCodigo(modSigla, subSigla, seqAtual = 0) {
  if (!modSigla || !subSigla) return "CT-<MOD>-<SBM>-NNN";
  const proximo = (Number(seqAtual) || 0) + 1;
  const nnn = proximo < 1000 ? String(proximo).padStart(3, "0") : String(proximo);
  return `CT-${modSigla}-${subSigla}-${nnn}`;
}

export default function CasosTestePage({ filters, searchQuery }) {
  const [modulos, setModulos] = useState([]);
  const [casos, setCasos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const [feedback, setFeedback] = useState("");

  // Barra superior
  const [busca, setBusca] = useState("");
  const [filtroModulo, setFiltroModulo] = useState("all");
  const [filtroSubmodulo, setFiltroSubmodulo] = useState("all");

  // Filtros adicionais do sistema
  const [filtroTipo, setFiltroTipo] = useState("all");
  const [filtroPrioridade, setFiltroPrioridade] = useState("all");
  const [filtroAtivo, setFiltroAtivo] = useState("all");

  // Submódulos expandidos (chave: String(submoduloId))
  const [expandidos, setExpandidos] = useState({});

  // Frame de cadastro / edição
  const [frameModo, setFrameModo] = useState(null); // null | 'novo' | 'editar'
  const [editingId, setEditingId] = useState(null);
  const [editingCodigo, setEditingCodigo] = useState("");
  const [form, setForm] = useState(INITIAL_FORM);

  // Frame de duplicação com escolha de destino
  const [dupCaso, setDupCaso] = useState(null);
  const [dupForm, setDupForm] = useState({
    sistemaId: "",
    moduloId: "",
    submoduloId: "",
    titulo: "",
  });

  const termoBusca = (busca || searchQuery || "").trim().toLowerCase();

  async function carregar() {
    setLoading(true);
    setErro("");
    try {
      const [modsRes, casosRes] = await Promise.all([
        listarArvoreModulos({ sistemaId: filters?.sistema_id, apenasAtivos: false }),
        listarCasosTeste({ sistemaId: filters?.sistema_id }),
      ]);
      const mods = Array.isArray(modsRes) ? modsRes : [];
      const lista = Array.isArray(casosRes) ? casosRes : [];
      setModulos(mods);
      setCasos(lista);

      setExpandidos((prev) => {
        if (Object.keys(prev).length > 0) return prev;
        const inicial = {};
        mods.forEach((m) =>
          (m.submodulos || []).forEach((s) => {
            inicial[String(s.id)] = true;
          })
        );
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

  // Apenas módulos e submódulos que possuem casos atribuídos nos filtros da barra superior
  const modulosComCasos = useMemo(() => {
    const idsModulo = new Set(casos.map((c) => Number(c.moduloId)));
    return modulos.filter((m) => idsModulo.has(Number(m.id)));
  }, [modulos, casos]);

  const submodulosFiltro = useMemo(() => {
    if (filtroModulo === "all") return [];
    const mod = modulos.find((m) => String(m.id) === String(filtroModulo));
    const idsSub = new Set(
      casos
        .filter((c) => Number(c.moduloId) === Number(filtroModulo))
        .map((c) => Number(c.submoduloId))
    );
    return (mod?.submodulos || []).filter((s) => idsSub.has(Number(s.id)));
  }, [modulos, casos, filtroModulo]);

  // Árvore completa nos frames de criação / duplicação
  const submodulosForm = useMemo(() => {
    const mod = modulos.find((m) => String(m.id) === String(form.moduloId));
    return mod?.submodulos || [];
  }, [modulos, form.moduloId]);

  const submodulosDup = useMemo(() => {
    const mod = modulos.find((m) => String(m.id) === String(dupForm.moduloId));
    return mod?.submodulos || [];
  }, [modulos, dupForm.moduloId]);

  const previaCodigo = useMemo(() => {
    if (frameModo === "editar") return editingCodigo;
    const mod = modulos.find((m) => String(m.id) === String(form.moduloId));
    const sub = mod?.submodulos?.find((s) => String(s.id) === String(form.submoduloId));
    return formatarProximoCodigo(mod?.sigla, sub?.sigla, sub?.sequenciaCt);
  }, [frameModo, editingCodigo, modulos, form.moduloId, form.submoduloId]);

  const gruposOrganizados = useMemo(() => {
    const casosFiltrados = casos.filter((c) => {
      if (filtroModulo !== "all" && String(c.moduloId) !== String(filtroModulo)) return false;
      if (filtroSubmodulo !== "all" && String(c.submoduloId) !== String(filtroSubmodulo)) return false;
      if (filtroTipo !== "all" && c.tipo !== filtroTipo) return false;
      if (filtroPrioridade !== "all" && c.prioridade !== filtroPrioridade) return false;
      if (filtroAtivo === "ativos" && c.ativo === false) return false;
      if (filtroAtivo === "inativos" && c.ativo !== false) return false;
      if (termoBusca) {
        const cod = String(c.codigo || "").toLowerCase();
        const tit = String(c.titulo || "").toLowerCase();
        if (!cod.includes(termoBusca) && !tit.includes(termoBusca)) return false;
      }
      return true;
    });

    const modulosAlvo =
      filtroModulo === "all"
        ? modulos
        : modulos.filter((m) => String(m.id) === String(filtroModulo));

    return modulosAlvo
      .map((mod) => {
        const subgrupos = (mod.submodulos || [])
          .filter((s) => filtroSubmodulo === "all" || String(s.id) === String(filtroSubmodulo))
          .map((sub) => {
            const itens = casosFiltrados
              .filter((c) => Number(c.submoduloId) === Number(sub.id))
              .sort((a, b) => {
                const nA = extrairNumeroCodigo(a.codigo);
                const nB = extrairNumeroCodigo(b.codigo);
                return nA !== nB ? nA - nB : String(a.codigo).localeCompare(String(b.codigo));
              });
            return { submodulo: sub, casos: itens };
          })
          .filter((g) => g.casos.length > 0);

        const totalModulo = subgrupos.reduce((acc, g) => acc + g.casos.length, 0);
        return { modulo: mod, subgrupos, totalModulo };
      })
      .filter((m) => m.totalModulo > 0);
  }, [
    modulos,
    casos,
    filtroModulo,
    filtroSubmodulo,
    filtroTipo,
    filtroPrioridade,
    filtroAtivo,
    termoBusca,
  ]);

  function abrirNovoCaso(preset = {}) {
    const modId = preset.moduloId || (filtroModulo !== "all" ? filtroModulo : "");
    const subId = preset.submoduloId || (filtroSubmodulo !== "all" ? filtroSubmodulo : "");
    const sistId =
      preset.sistemaId ||
      (filters?.sistema_id && filters.sistema_id !== "all" ? String(filters.sistema_id) : "");

    setEditingId(null);
    setEditingCodigo("");
    setForm({
      ...INITIAL_FORM,
      sistemaId: String(sistId || ""),
      moduloId: String(modId || ""),
      submoduloId: String(subId || ""),
    });
    setFrameModo("novo");
  }

  function abrirEditarCaso(caso) {
    setEditingId(caso.id);
    setEditingCodigo(caso.codigo);
    setForm({
      sistemaId: String(caso.sistemaId),
      moduloId: String(caso.moduloId),
      submoduloId: String(caso.submoduloId),
      titulo: caso.titulo || "",
      tipo: caso.tipo || "FUNCIONAL",
      tipoExecucao: caso.tipoExecucao || "MANUAL",
      prioridade: caso.prioridade || "MEDIA",
      preCondicoesMd: caso.preCondicoesMd || "",
      passosMd: caso.passosMd || "",
      resultadoEsperadoMd: caso.resultadoEsperadoMd || "",
      payloadRefId: caso.payloadRefId != null ? String(caso.payloadRefId) : "",
      ativo: caso.ativo !== false,
    });
    setFrameModo("editar");
  }

  function abrirDuplicarCaso(caso) {
    setDupCaso(caso);
    setDupForm({
      sistemaId: String(caso.sistemaId),
      moduloId: String(caso.moduloId),
      submoduloId: String(caso.submoduloId),
      titulo: `${caso.titulo} (cópia)`,
    });
  }

  async function handleSalvarFrame(e) {
    e.preventDefault();
    setErro("");
    setFeedback("");
    try {
      const salvo = await salvarCasoTeste(frameModo === "editar" ? editingId : null, {
        sistemaId: Number(form.sistemaId),
        moduloId: Number(form.moduloId),
        submoduloId: Number(form.submoduloId),
        titulo: form.titulo.trim(),
        tipo: form.tipo,
        tipoExecucao: form.tipoExecucao,
        prioridade: form.prioridade,
        preCondicoesMd: form.preCondicoesMd || null,
        passosMd: form.passosMd,
        resultadoEsperadoMd: form.resultadoEsperadoMd,
        payloadRefId: form.payloadRefId ? Number(form.payloadRefId) : null,
        ativo: form.ativo,
      });
      setFrameModo(null);
      setExpandidos((prev) => ({ ...prev, [String(salvo.submoduloId)]: true }));
      setFeedback(`Caso ${salvo.codigo} salvo.`);
      await carregar();
    } catch (err) {
      setErro(err.message);
    }
  }

  async function handleConfirmarDuplicacao(e) {
    e.preventDefault();
    if (!dupCaso) return;
    setErro("");
    setFeedback("");
    try {
      const copia = await duplicarCasoTeste(dupCaso.id, {
        sistemaId: Number(dupForm.sistemaId),
        moduloId: Number(dupForm.moduloId),
        submoduloId: Number(dupForm.submoduloId),
        titulo: dupForm.titulo.trim(),
      });
      setDupCaso(null);
      setExpandidos((prev) => ({ ...prev, [String(copia.submoduloId)]: true }));
      setFeedback(`Duplicado como ${copia.codigo}.`);
      await carregar();
    } catch (err) {
      setErro(err.message);
    }
  }

  async function handleInativar(caso) {
    setErro("");
    try {
      await inativarCasoTeste(caso.id);
      setFeedback(`Caso ${caso.codigo} inativado.`);
      await carregar();
    } catch (err) {
      setErro(err.message);
    }
  }

  return (
    <div className="space-y-5 text-[#F5F5F5]">
      {/* Barra superior */}
      <section className="bg-[#2B2A29] border border-[#454443] rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por código ou título..."
            className="flex-1 min-w-[220px] bg-[#1A1A1A] border border-[#5C5A58] rounded-lg px-3 py-2 text-sm"
          />

          <select
            value={filtroModulo}
            onChange={(e) => {
              setFiltroModulo(e.target.value);
              setFiltroSubmodulo("all");
            }}
            className="bg-[#1A1A1A] border border-[#5C5A58] rounded-lg px-3 py-2 text-sm"
          >
            <option value="all">Todos os módulos</option>
            {modulosComCasos.map((m) => (
              <option key={m.id} value={m.id}>
                {m.sigla} — {m.nome}
              </option>
            ))}
          </select>

          <select
            value={filtroSubmodulo}
            onChange={(e) => setFiltroSubmodulo(e.target.value)}
            disabled={filtroModulo === "all"}
            className="bg-[#1A1A1A] border border-[#5C5A58] rounded-lg px-3 py-2 text-sm disabled:opacity-50"
          >
            <option value="all">Todos os submódulos</option>
            {submodulosFiltro.map((s) => (
              <option key={s.id} value={s.id}>
                {s.sigla} — {s.nome}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => abrirNovoCaso()}
            className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#3B82F6] text-sm font-medium whitespace-nowrap"
          >
            Novo caso
          </button>
        </div>

        {/* Filtros adicionais do sistema */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={filtroTipo}
            onChange={(e) => setFiltroTipo(e.target.value)}
            className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2.5 py-1.5"
          >
            <option value="all">Tipo: Todos</option>
            <option value="FUNCIONAL">FUNCIONAL</option>
            <option value="REGRESSAO">REGRESSAO</option>
            <option value="WEB">WEB</option>
            <option value="API">API</option>
            <option value="MOBILE">MOBILE</option>
            <option value="SEGURANCA">SEGURANCA</option>
            <option value="AUTOMATIZADO">AUTOMATIZADO</option>
          </select>

          <select
            value={filtroPrioridade}
            onChange={(e) => setFiltroPrioridade(e.target.value)}
            className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2.5 py-1.5"
          >
            <option value="all">Prioridade: Todas</option>
            <option value="BAIXA">BAIXA</option>
            <option value="MEDIA">MEDIA</option>
            <option value="ALTA">ALTA</option>
            <option value="CRITICA">CRITICA</option>
          </select>

          <select
            value={filtroAtivo}
            onChange={(e) => setFiltroAtivo(e.target.value)}
            className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2.5 py-1.5"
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

      {/* Hierarquia Módulo -> Submódulo -> Casos (somente nós com casos) */}
      {loading ? (
        <div className="bg-[#2B2A29] border border-[#454443] rounded-xl p-6 text-sm text-[#B8B6B4]">
          Carregando casos de testes...
        </div>
      ) : gruposOrganizados.length === 0 ? (
        <div className="bg-[#2B2A29] border border-[#454443] rounded-xl p-8 text-center text-sm text-[#B8B6B4]">
          Nenhum caso encontrado
        </div>
      ) : (
        <div className="space-y-4">
          {gruposOrganizados.map(({ modulo, subgrupos, totalModulo }) => (
            <section
              key={modulo.id}
              className="bg-[#2B2A29] border border-[#454443] rounded-xl overflow-hidden"
            >
              <div className="flex items-center justify-between px-4 py-3 bg-[#1A1A1A]/70 border-b border-[#454443]">
                <div className="flex items-center gap-2.5">
                  <span className="px-2 py-0.5 rounded bg-[#2563EB]/20 border border-[#2563EB]/40 text-[#93C5FD] font-mono text-xs font-semibold">
                    {modulo.sigla}
                  </span>
                  <h2 className="font-semibold text-base">{modulo.nome}</h2>
                </div>
                <span className="text-xs text-[#B8B6B4]">
                  {totalModulo} {totalModulo === 1 ? "caso" : "casos"}
                </span>
              </div>

              <div className="divide-y divide-[#3A3938]">
                {subgrupos.map(({ submodulo, casos: listaSub }) => {
                  const key = String(submodulo.id);
                  const aberta = termoBusca ? true : Boolean(expandidos[key]);

                  return (
                    <div key={submodulo.id}>
                      <div className="flex items-center justify-between px-4 py-2.5 bg-[#2B2A29]">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandidos((prev) => ({ ...prev, [key]: !prev[key] }))
                          }
                          className="flex items-center gap-2 text-left text-sm font-medium hover:text-white"
                        >
                          <span className="text-xs text-[#9A9896]">{aberta ? "▾" : "▸"}</span>
                          <span>{submodulo.nome}</span>
                          <span className="text-xs text-[#9A9896]">({listaSub.length})</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            abrirNovoCaso({
                              sistemaId: submodulo.sistemaId,
                              moduloId: modulo.id,
                              submoduloId: submodulo.id,
                            })
                          }
                          className="px-2.5 py-1 rounded bg-[#454443] hover:bg-[#545352] text-xs font-medium"
                        >
                          + Caso
                        </button>
                      </div>

                      {aberta && (
                        <div className="bg-[#1A1A1A]/50 divide-y divide-[#2B2A29]">
                          {listaSub.map((caso) => (
                            <div
                              key={caso.id}
                              className="flex flex-wrap items-center justify-between gap-3 px-8 py-2.5 text-sm"
                            >
                              <div className="flex flex-wrap items-center gap-3 min-w-0">
                                <span className="font-mono text-xs px-2 py-0.5 rounded bg-[#2B2A29] border border-[#5C5A58] text-[#5EEAD4]">
                                  {caso.codigo}
                                </span>
                                <span className="text-[#F5F5F5] truncate">{caso.titulo}</span>
                                {caso.ativo === false && (
                                  <span className="text-[11px] px-1.5 py-0.5 rounded bg-[#E11D48]/20 text-[#FDA4AF]">
                                    INATIVO
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => abrirDuplicarCaso(caso)}
                                  className="px-2.5 py-1 rounded bg-[#454443] hover:bg-[#545352] text-xs"
                                >
                                  Duplicar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => abrirEditarCaso(caso)}
                                  className="px-2.5 py-1 rounded bg-[#454443] hover:bg-[#545352] text-xs"
                                >
                                  Editar
                                </button>
                                {caso.ativo !== false && (
                                  <button
                                    type="button"
                                    onClick={() => handleInativar(caso)}
                                    className="px-2.5 py-1 rounded bg-[#454443] hover:bg-[#545352] text-[#FDA4AF] text-xs"
                                  >
                                    Inativar
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Frame de Cadastro e Edição */}
      {frameModo && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSalvarFrame}
            className="w-full max-w-3xl bg-[#2B2A29] border border-[#5C5A58] rounded-xl p-5 space-y-3.5 my-auto"
          >
            <div className="flex items-center justify-between border-b border-[#454443] pb-3">
              <div>
                <h2 className="text-lg font-semibold">
                  {frameModo === "editar" ? "Editar Caso de Teste" : "Novo Caso de Teste"}
                </h2>
                <p className="text-xs font-mono text-[#5EEAD4]">Prévia: {previaCodigo}</p>
              </div>
              <button
                type="button"
                onClick={() => setFrameModo(null)}
                className="px-2.5 py-1 rounded bg-[#454443] text-xs"
              >
                Cancelar
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5">
              <input
                type="number"
                required
                disabled={frameModo === "editar"}
                placeholder="Sistema ID *"
                value={form.sistemaId}
                onChange={(e) =>
                  setForm({ ...form, sistemaId: e.target.value, moduloId: "", submoduloId: "" })
                }
                className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2.5 py-2 text-sm disabled:opacity-60"
              />
              <select
                required
                disabled={frameModo === "editar"}
                value={form.moduloId}
                onChange={(e) =>
                  setForm({ ...form, moduloId: e.target.value, submoduloId: "" })
                }
                className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2.5 py-2 text-sm disabled:opacity-60"
              >
                <option value="">Módulo *</option>
                {modulos.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.sigla} — {m.nome}
                  </option>
                ))}
              </select>
              <select
                required
                disabled={frameModo === "editar"}
                value={form.submoduloId}
                onChange={(e) => setForm({ ...form, submoduloId: e.target.value })}
                className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2.5 py-2 text-sm disabled:opacity-60"
              >
                <option value="">Submódulo *</option>
                {submodulosForm.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.sigla} — {s.nome}
                  </option>
                ))}
              </select>
              <input
                type="number"
                placeholder="Payload Ref ID"
                value={form.payloadRefId}
                onChange={(e) => setForm({ ...form, payloadRefId: e.target.value })}
                className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2.5 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5">
              <input
                required
                placeholder="Título do cenário *"
                value={form.titulo}
                onChange={(e) => setForm({ ...form, titulo: e.target.value })}
                className="md:col-span-2 bg-[#1A1A1A] border border-[#5C5A58] rounded px-3 py-2 text-sm"
              />
              <select
                value={form.tipo}
                onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2.5 py-2 text-sm"
              >
                <option value="FUNCIONAL">Funcional</option>
                <option value="REGRESSAO">Regressão</option>
                <option value="WEB">Web</option>
                <option value="API">API</option>
                <option value="MOBILE">Mobile</option>
                <option value="SEGURANCA">Segurança</option>
                <option value="AUTOMATIZADO">Automatizado</option>
              </select>
              <div className="flex gap-2">
                <select
                  value={form.tipoExecucao}
                  onChange={(e) => setForm({ ...form, tipoExecucao: e.target.value })}
                  className="w-1/2 bg-[#1A1A1A] border border-[#5C5A58] rounded px-2 py-2 text-xs"
                >
                  <option value="MANUAL">Manual</option>
                  <option value="AUTOMACAO">Automação</option>
                  <option value="MANUAL_AUTOMACAO">Manual + Automação</option>
                </select>
                <select
                  value={form.prioridade}
                  onChange={(e) => setForm({ ...form, prioridade: e.target.value })}
                  className="w-1/2 bg-[#1A1A1A] border border-[#5C5A58] rounded px-2 py-2 text-xs"
                >
                  <option value="BAIXA">Baixa</option>
                  <option value="MEDIA">Média</option>
                  <option value="ALTA">Alta</option>
                  <option value="CRITICA">Crítica</option>
                </select>
              </div>
            </div>

            <textarea
              rows={2}
              placeholder="Pré-condições (opcional)"
              value={form.preCondicoesMd}
              onChange={(e) => setForm({ ...form, preCondicoesMd: e.target.value })}
              className="w-full bg-[#1A1A1A] border border-[#5C5A58] rounded p-2.5 text-sm font-mono"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <textarea
                required
                rows={4}
                placeholder="Passos *"
                value={form.passosMd}
                onChange={(e) => setForm({ ...form, passosMd: e.target.value })}
                className="w-full bg-[#1A1A1A] border border-[#5C5A58] rounded p-2.5 text-sm font-mono"
              />
              <textarea
                required
                rows={4}
                placeholder="Resultado esperado *"
                value={form.resultadoEsperadoMd}
                onChange={(e) => setForm({ ...form, resultadoEsperadoMd: e.target.value })}
                className="w-full bg-[#1A1A1A] border border-[#5C5A58] rounded p-2.5 text-sm font-mono"
              />
            </div>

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
                  Salvar
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Frame de Duplicação com Destino */}
      {dupCaso && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmarDuplicacao}
            className="w-full max-w-lg bg-[#2B2A29] border border-[#5C5A58] rounded-xl p-5 space-y-3"
          >
            <h2 className="text-base font-semibold">Duplicar {dupCaso.codigo}</h2>
            <input
              required
              value={dupForm.titulo}
              onChange={(e) => setDupForm({ ...dupForm, titulo: e.target.value })}
              className="w-full bg-[#1A1A1A] border border-[#5C5A58] rounded px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <input
                type="number"
                required
                value={dupForm.sistemaId}
                onChange={(e) =>
                  setDupForm({ ...dupForm, sistemaId: e.target.value, moduloId: "", submoduloId: "" })
                }
                placeholder="Sistema ID"
                className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2.5 py-2 text-sm"
              />
              <select
                required
                value={dupForm.moduloId}
                onChange={(e) =>
                  setDupForm({ ...dupForm, moduloId: e.target.value, submoduloId: "" })
                }
                className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2.5 py-2 text-sm"
              >
                <option value="">Módulo destino</option>
                {modulos.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.sigla} — {m.nome}
                  </option>
                ))}
              </select>
              <select
                required
                value={dupForm.submoduloId}
                onChange={(e) => setDupForm({ ...dupForm, submoduloId: e.target.value })}
                className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2.5 py-2 text-sm"
              >
                <option value="">Submódulo destino</option>
                {submodulosDup.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.sigla} — {s.nome}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDupCaso(null)}
                className="px-3 py-1.5 rounded bg-[#454443] text-sm"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded bg-[#2563EB] text-sm font-medium"
              >
                Confirmar duplicação
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}