import React, { useEffect, useMemo, useState } from "react";
import {
  dispararCicloAutomacao,
  enviarCallbackCiclo,
  inativarCicloTeste,
  listarCiclosTeste,
  listarOpcoesCiclo,
  reprocessarCicloDisparo,
  salvarCicloTeste,
} from "../services/ciclosTesteService";

const INITIAL_FORM = {
  nome: "",
  sistemaId: "",
  versaoId: "",
  ambienteId: "",
  suiteId: "",
  origem: "MANUAL",
  status: "RASCUNHO",
  externalRunId: "",
  resumoMd: "",
  ativo: true,
};

const INITIAL_AUTO = {
  nome: "",
  sistemaId: "",
  versaoId: "",
  ambienteId: "",
  suiteId: "",
  pipelineKey: "regression-main",
  externalRunId: "",
  webhookUrl: "",
  resumoMd: "",
};

function badgeStatus(status) {
  switch (status) {
    case "CONCLUIDO":
      return "bg-[#10B981]/20 text-[#6EE7B7] border-[#10B981]/50";
    case "EM_EXECUCAO":
      return "bg-[#8B5CF6]/20 text-[#C4B5FD] border-[#8B5CF6]/50";
    case "FALHA_DISPARO":
      return "bg-[#E11D48]/20 text-[#FDA4AF] border-[#E11D48]/50";
    case "AGENDADO":
      return "bg-[#2563EB]/20 text-[#93C5FD] border-[#2563EB]/50";
    default:
      return "bg-[#454443]/60 text-[#E5E5E5] border-[#5C5A58]";
  }
}

function extrairSistemaId(versao) {
  const raw = versao?.sistemaId ?? versao?.sistema_id ?? versao?.sistema?.id;
  return raw !== undefined && raw !== null ? String(raw) : "";
}

export default function CiclosTestePage({ filters, searchQuery }) {
  const [ciclos, setCiclos] = useState([]);
  const [sistemas, setSistemas] = useState([]);
  const [versoes, setVersoes] = useState([]);
  const [ambientes, setAmbientes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const [feedback, setFeedback] = useState("");

  const [filtroStatus, setFiltroStatus] = useState("all");
  const [filtroOrigem, setFiltroOrigem] = useState("all");
  const [busca, setBusca] = useState("");

  // Modal manual / edição
  const [modalCiclo, setModalCiclo] = useState(null); // null | 'novo' | 'editar'
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);

  // Modal disparar automação
  const [modalAuto, setModalAuto] = useState(false);
  const [autoForm, setAutoForm] = useState(INITIAL_AUTO);

  const termoBusca = (busca || searchQuery || "").trim();

  async function carregarOpcoes() {
    const { sistemas: sist, versoes: vers, ambientes: amb } = await listarOpcoesCiclo();
    setSistemas(sist);
    setVersoes(vers);
    setAmbientes(amb);
  }

  async function carregar() {
    setLoading(true);
    setErro("");
    try {
      const data = await listarCiclosTeste({
        sistemaId: filters?.sistema_id,
        versaoId: filters?.versao_id,
        ambienteId: filters?.ambiente_id,
        status: filtroStatus,
        origem: filtroOrigem,
        q: termoBusca || undefined,
      });
      setCiclos(Array.isArray(data) ? data : []);
    } catch (e) {
      setErro(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    carregarOpcoes();
  }, []);

  useEffect(() => {
    carregar();
  }, [
    filters?.sistema_id,
    filters?.versao_id,
    filters?.ambiente_id,
    filtroStatus,
    filtroOrigem,
    termoBusca,
  ]);

  const versoesForm = useMemo(() => {
    if (!form.sistemaId) return [];
    const alvo = String(form.sistemaId);
    return versoes.filter((v) => extrairSistemaId(v) === alvo);
  }, [versoes, form.sistemaId]);

  const versoesAuto = useMemo(() => {
    if (!autoForm.sistemaId) return [];
    const alvo = String(autoForm.sistemaId);
    return versoes.filter((v) => extrairSistemaId(v) === alvo);
  }, [versoes, autoForm.sistemaId]);

  function abrirNovo() {
    setEditingId(null);
    setForm({
      ...INITIAL_FORM,
      sistemaId:
        filters?.sistema_id && filters.sistema_id !== "all"
          ? String(filters.sistema_id)
          : "",
      versaoId:
        filters?.versao_id && filters.versao_id !== "all"
          ? String(filters.versao_id)
          : "",
      ambienteId:
        filters?.ambiente_id && filters.ambiente_id !== "all"
          ? String(filters.ambiente_id)
          : "",
    });
    setModalCiclo("novo");
  }

  function abrirEditar(ciclo) {
    setEditingId(ciclo.id);
    setForm({
      nome: ciclo.nome || "",
      sistemaId: String(ciclo.sistemaId),
      versaoId: String(ciclo.versaoId),
      ambienteId: String(ciclo.ambienteId),
      suiteId: ciclo.suiteId != null ? String(ciclo.suiteId) : "",
      origem: ciclo.origem || "MANUAL",
      status: ciclo.status || "RASCUNHO",
      externalRunId: ciclo.externalRunId || "",
      resumoMd: ciclo.resumoMd || "",
      ativo: ciclo.ativo !== false,
    });
    setModalCiclo("editar");
  }

  function abrirAutomacao() {
    setAutoForm({
      ...INITIAL_AUTO,
      sistemaId:
        filters?.sistema_id && filters.sistema_id !== "all"
          ? String(filters.sistema_id)
          : "",
      versaoId:
        filters?.versao_id && filters.versao_id !== "all"
          ? String(filters.versao_id)
          : "",
      ambienteId:
        filters?.ambiente_id && filters.ambiente_id !== "all"
          ? String(filters.ambiente_id)
          : "",
    });
    setModalAuto(true);
  }

  async function handleSalvarManual(e) {
    e.preventDefault();
    setErro("");
    setFeedback("");
    try {
      const salvo = await salvarCicloTeste(
        modalCiclo === "editar" ? editingId : null,
        {
          nome: form.nome.trim(),
          sistemaId: Number(form.sistemaId),
          versaoId: Number(form.versaoId),
          ambienteId: Number(form.ambienteId),
          suiteId: form.suiteId ? Number(form.suiteId) : null,
          origem: form.origem,
          status: form.status,
          externalRunId: form.externalRunId.trim() || null,
          resumoMd: form.resumoMd || null,
          ativo: form.ativo,
        }
      );
      setModalCiclo(null);
      setFeedback(`Ciclo ${salvo.codigo} salvo.`);
      await carregar();
    } catch (e) {
      setErro(e.message);
    }
  }

  async function handleDispararAuto(e) {
    e.preventDefault();
    setErro("");
    setFeedback("");
    try {
      const ciclo = await dispararCicloAutomacao({
        nome: autoForm.nome.trim(),
        sistemaId: Number(autoForm.sistemaId),
        versaoId: Number(autoForm.versaoId),
        ambienteId: Number(autoForm.ambienteId),
        suiteId: autoForm.suiteId ? Number(autoForm.suiteId) : null,
        pipelineKey: autoForm.pipelineKey.trim(),
        externalRunId: autoForm.externalRunId.trim() || null,
        webhookUrl: autoForm.webhookUrl.trim() || null,
        resumoMd: autoForm.resumoMd || null,
      });
      setModalAuto(false);
      setFeedback(`Ciclo ${ciclo.codigo} em status ${ciclo.status}.`);
      await carregar();
    } catch (e) {
      setErro(e.message);
    }
  }

  async function handleReprocessar(ciclo) {
    setErro("");
    try {
      const atualizado = await reprocessarCicloDisparo(ciclo.id, {
        pipelineKey: "retry",
      });
      setFeedback(`Reprocessado ${atualizado.codigo} -> ${atualizado.status}.`);
      await carregar();
    } catch (e) {
      setErro(e.message);
    }
  }

  async function handleConcluirCallback(ciclo) {
    setErro("");
    try {
      const atualizado = await enviarCallbackCiclo({
        cicloId: ciclo.id,
        externalRunId: ciclo.externalRunId,
        status: "CONCLUIDO",
        resumoMd: "- Callback recebido e consolidado.",
      });
      setFeedback(`Ciclo ${atualizado.codigo} concluído via callback.`);
      await carregar();
    } catch (e) {
      setErro(e.message);
    }
  }

  async function handleInativar(ciclo) {
    setErro("");
    try {
      await inativarCicloTeste(ciclo.id);
      setFeedback(`Ciclo ${ciclo.codigo} arquivado/inativado.`);
      await carregar();
    } catch (e) {
      setErro(e.message);
    }
  }

  const labelCls = "block text-xs font-medium text-[#B8B6B4] mb-1";
  const inputCls =
    "w-full bg-[#1A1A1A] border border-[#5C5A58] rounded px-3 py-2 text-sm text-[#F5F5F5] focus:outline-none focus:border-[#2563EB]";

  return (
    <div className="space-y-5 text-[#F5F5F5]">
      <section className="bg-[#2B2A29] border border-[#454443] rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[#B8B6B4]">02 — Testes</p>
            <h1 className="text-2xl font-semibold">Ciclos de Testes</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={abrirAutomacao}
              className="px-3.5 py-2 rounded-lg bg-[#8B5CF6]/25 border border-[#8B5CF6]/50 text-[#C4B5FD] text-sm font-medium"
            >
              Executar Automação
            </button>
            <button
              type="button"
              onClick={abrirNovo}
              className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#3B82F6] text-sm font-medium"
            >
              + Novo Ciclo
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por código (CIC-2026-001), nome ou run_id..."
            className="flex-1 min-w-[220px] bg-[#1A1A1A] border border-[#5C5A58] rounded-lg px-3 py-2 text-sm"
          />
          <select
            value={filtroOrigem}
            onChange={(e) => setFiltroOrigem(e.target.value)}
            className="bg-[#1A1A1A] border border-[#5C5A58] rounded-lg px-3 py-2 text-sm"
          >
            <option value="all">Origem: Todas</option>
            <option value="MANUAL">MANUAL</option>
            <option value="AUTOMACAO">AUTOMACAO</option>
            <option value="HIBRIDO">HIBRIDO</option>
          </select>
          <select
            value={filtroStatus}
            onChange={(e) => setFiltroStatus(e.target.value)}
            className="bg-[#1A1A1A] border border-[#5C5A58] rounded-lg px-3 py-2 text-sm"
          >
            <option value="all">Status: Todos</option>
            <option value="RASCUNHO">RASCUNHO</option>
            <option value="AGENDADO">AGENDADO</option>
            <option value="EM_EXECUCAO">EM_EXECUCAO</option>
            <option value="CONCLUIDO">CONCLUIDO</option>
            <option value="FALHA_DISPARO">FALHA_DISPARO</option>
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

      {loading ? (
        <div className="bg-[#2B2A29] border border-[#454443] rounded-xl p-6 text-sm text-[#B8B6B4]">
          Carregando ciclos...
        </div>
      ) : ciclos.length === 0 ? (
        <div className="bg-[#2B2A29] border border-[#454443] rounded-xl p-8 text-center text-sm text-[#B8B6B4]">
          Nenhum ciclo de teste encontrado.
        </div>
      ) : (
        <div className="space-y-3">
          {ciclos.map((ciclo) => (
            <article
              key={ciclo.id}
              className="bg-[#2B2A29] border border-[#454443] rounded-xl p-4 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs px-2.5 py-0.5 rounded bg-[#1A1A1A] border border-[#5C5A58] text-[#5EEAD4]">
                    {ciclo.codigo}
                  </span>
                  <h2 className="font-semibold text-base">{ciclo.nome}</h2>
                  <span className="text-xs px-2 py-0.5 rounded bg-[#454443] text-[#E5E5E5]">
                    {ciclo.origem}
                  </span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded border ${badgeStatus(ciclo.status)}`}
                  >
                    {ciclo.status}
                  </span>
                  {ciclo.ativo === false && (
                    <span className="text-xs px-2 py-0.5 rounded bg-[#E11D48]/20 text-[#FDA4AF]">
                      ARQUIVADO
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {ciclo.status === "FALHA_DISPARO" && (
                    <button
                      type="button"
                      onClick={() => handleReprocessar(ciclo)}
                      className="px-2.5 py-1 rounded bg-[#2563EB] text-xs font-medium"
                    >
                      Reprocessar
                    </button>
                  )}
                  {ciclo.status === "EM_EXECUCAO" && (
                    <button
                      type="button"
                      onClick={() => handleConcluirCallback(ciclo)}
                      className="px-2.5 py-1 rounded bg-[#10B981]/20 text-[#6EE7B7] text-xs"
                    >
                      Consolidar Callback
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => abrirEditar(ciclo)}
                    className="px-2.5 py-1 rounded bg-[#454443] text-xs"
                  >
                    Editar
                  </button>
                  {ciclo.ativo !== false && (
                    <button
                      type="button"
                      onClick={() => handleInativar(ciclo)}
                      className="px-2.5 py-1 rounded bg-[#454443] text-[#FDA4AF] text-xs"
                    >
                      Arquivar
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-4 text-xs text-[#B8B6B4]">
                <span>
                  Sistema:{" "}
                  <strong className="text-[#F5F5F5]">{ciclo.sistemaSigla}</strong>
                </span>
                <span>
                  Versão:{" "}
                  <strong className="text-[#F5F5F5]">{ciclo.versaoCodigo}</strong>
                </span>
                <span>
                  Ambiente:{" "}
                  <strong className="text-[#F5F5F5]">{ciclo.ambienteNome}</strong>
                </span>
                {ciclo.externalRunId && (
                  <span>
                    Run ID:{" "}
                    <code className="text-[#93C5FD]">{ciclo.externalRunId}</code>
                  </span>
                )}
              </div>

              {ciclo.motivoFalha && (
                <p className="text-xs text-[#FDA4AF] bg-[#E11D48]/10 border border-[#E11D48]/30 rounded px-3 py-1.5">
                  Falha no disparo: {ciclo.motivoFalha}
                </p>
              )}

              {ciclo.resumoMd && (
                <pre className="text-xs font-mono whitespace-pre-wrap bg-[#1A1A1A] border border-[#454443] rounded p-3 text-[#D4D4D4]">
                  {ciclo.resumoMd}
                </pre>
              )}
            </article>
          ))}
        </div>
      )}

      {/* Modal Criar / Editar Ciclo */}
      {modalCiclo && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSalvarManual}
            className="w-full max-w-2xl bg-[#2B2A29] border border-[#5C5A58] rounded-xl p-5 space-y-4 my-auto"
          >
            <div className="flex items-center justify-between border-b border-[#454443] pb-2.5">
              <h2 className="text-lg font-semibold">
                {modalCiclo === "editar" ? "Editar Ciclo" : "Novo Ciclo de Testes"}
              </h2>
              <button
                type="button"
                onClick={() => setModalCiclo(null)}
                className="px-2.5 py-1 rounded bg-[#454443] text-xs"
              >
                Cancelar
              </button>
            </div>

            <div>
              <label className={labelCls}>Nome *</label>
              <input
                required
                placeholder="Ex.: Regressão HMG v1.4.0"
                value={form.nome}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
                className={inputCls}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className={labelCls}>Sistema *</label>
                <select
                  required
                  value={form.sistemaId}
                  onChange={(e) =>
                    setForm({ ...form, sistemaId: e.target.value, versaoId: "" })
                  }
                  className={inputCls}
                >
                  <option value="">Selecione...</option>
                  {sistemas.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.sigla ? `${s.sigla} — ${s.nome}` : s.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelCls}>Versão *</label>
                <select
                  required
                  disabled={!form.sistemaId}
                  value={form.versaoId}
                  onChange={(e) => setForm({ ...form, versaoId: e.target.value })}
                  className={`${inputCls} disabled:opacity-60`}
                >
                  <option value="">
                    {form.sistemaId
                      ? versoesForm.length > 0
                        ? "Selecione..."
                        : "Sem versões vinculadas"
                      : "Selecione um sistema"}
                  </option>
                  {versoesForm.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.nome || v.versao || `Versão #${v.id}`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelCls}>Ambiente *</label>
                <select
                  required
                  value={form.ambienteId}
                  onChange={(e) => setForm({ ...form, ambienteId: e.target.value })}
                  className={inputCls}
                >
                  <option value="">Selecione...</option>
                  {ambientes.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.nome}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div>
                <label className={labelCls}>Origem</label>
                <select
                  value={form.origem}
                  onChange={(e) => setForm({ ...form, origem: e.target.value })}
                  className={inputCls}
                >
                  <option value="MANUAL">MANUAL</option>
                  <option value="AUTOMACAO">AUTOMACAO</option>
                  <option value="HIBRIDO">HIBRIDO</option>
                </select>
              </div>

              <div>
                <label className={labelCls}>Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className={inputCls}
                >
                  <option value="RASCUNHO">RASCUNHO</option>
                  <option value="AGENDADO">AGENDADO</option>
                  <option value="EM_EXECUCAO">EM_EXECUCAO</option>
                  <option value="CONCLUIDO">CONCLUIDO</option>
                  <option value="FALHA_DISPARO">FALHA_DISPARO</option>
                </select>
              </div>

              <div>
                <label className={labelCls}>Suite ID (opcional)</label>
                <input
                  type="number"
                  placeholder="Ex.: 1"
                  value={form.suiteId}
                  onChange={(e) => setForm({ ...form, suiteId: e.target.value })}
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>External Run ID</label>
                <input
                  placeholder="Opcional"
                  value={form.externalRunId}
                  onChange={(e) =>
                    setForm({ ...form, externalRunId: e.target.value })
                  }
                  className={`${inputCls} font-mono`}
                />
              </div>
            </div>

            <div>
              <label className={labelCls}>Resumo em Markdown</label>
              <textarea
                rows={4}
                placeholder="Sem tokens ou segredos"
                value={form.resumoMd}
                onChange={(e) => setForm({ ...form, resumoMd: e.target.value })}
                className={`${inputCls} font-mono`}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalCiclo(null)}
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
          </form>
        </div>
      )}

      {/* Modal Disparar Automação */}
      {modalAuto && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleDispararAuto}
            className="w-full max-w-2xl bg-[#2B2A29] border border-[#5C5A58] rounded-xl p-5 space-y-4 my-auto"
          >
            <div className="flex items-center justify-between border-b border-[#454443] pb-2.5">
              <div>
                <h2 className="text-lg font-semibold">Executar Automação</h2>
                <p className="text-xs text-[#9A9896]">
                  Idempotente por external_run_id; não expõe tokens no frontend.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalAuto(false)}
                className="px-2.5 py-1 rounded bg-[#454443] text-xs"
              >
                Cancelar
              </button>
            </div>

            <div>
              <label className={labelCls}>Nome do ciclo *</label>
              <input
                required
                placeholder="Ex.: Regressão Automatizada HMG"
                value={autoForm.nome}
                onChange={(e) => setAutoForm({ ...autoForm, nome: e.target.value })}
                className={inputCls}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className={labelCls}>Sistema *</label>
                <select
                  required
                  value={autoForm.sistemaId}
                  onChange={(e) =>
                    setAutoForm({
                      ...autoForm,
                      sistemaId: e.target.value,
                      versaoId: "",
                    })
                  }
                  className={inputCls}
                >
                  <option value="">Selecione...</option>
                  {sistemas.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.sigla ? `${s.sigla} — ${s.nome}` : s.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelCls}>Versão *</label>
                <select
                  required
                  disabled={!autoForm.sistemaId}
                  value={autoForm.versaoId}
                  onChange={(e) =>
                    setAutoForm({ ...autoForm, versaoId: e.target.value })
                  }
                  className={`${inputCls} disabled:opacity-60`}
                >
                  <option value="">
                    {autoForm.sistemaId
                      ? versoesAuto.length > 0
                        ? "Selecione..."
                        : "Sem versões vinculadas"
                      : "Selecione um sistema"}
                  </option>
                  {versoesAuto.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.nome || v.versao || `Versão #${v.id}`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelCls}>Ambiente *</label>
                <select
                  required
                  value={autoForm.ambienteId}
                  onChange={(e) =>
                    setAutoForm({ ...autoForm, ambienteId: e.target.value })
                  }
                  className={inputCls}
                >
                  <option value="">Selecione...</option>
                  {ambientes.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.nome}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className={labelCls}>Pipeline / Conector *</label>
                <input
                  required
                  value={autoForm.pipelineKey}
                  onChange={(e) =>
                    setAutoForm({ ...autoForm, pipelineKey: e.target.value })
                  }
                  className={`${inputCls} font-mono`}
                />
              </div>

              <div>
                <label className={labelCls}>External Run ID</label>
                <input
                  placeholder="Idempotência"
                  value={autoForm.externalRunId}
                  onChange={(e) =>
                    setAutoForm({ ...autoForm, externalRunId: e.target.value })
                  }
                  className={`${inputCls} font-mono`}
                />
              </div>

              <div>
                <label className={labelCls}>Suite ID (opcional)</label>
                <input
                  type="number"
                  placeholder="Ex.: 1"
                  value={autoForm.suiteId}
                  onChange={(e) =>
                    setAutoForm({ ...autoForm, suiteId: e.target.value })
                  }
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className={labelCls}>Webhook URL (opcional)</label>
              <input
                placeholder="Deixe vazio para iniciar EM_EXECUCAO local"
                value={autoForm.webhookUrl}
                onChange={(e) =>
                  setAutoForm({ ...autoForm, webhookUrl: e.target.value })
                }
                className={`${inputCls} font-mono`}
              />
            </div>

            <div>
              <label className={labelCls}>Resumo inicial em Markdown</label>
              <textarea
                rows={3}
                placeholder="Opcional"
                value={autoForm.resumoMd}
                onChange={(e) =>
                  setAutoForm({ ...autoForm, resumoMd: e.target.value })
                }
                className={`${inputCls} font-mono`}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalAuto(false)}
                className="px-3.5 py-2 rounded-lg bg-[#454443] text-sm"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#3B82F6] text-sm font-medium"
              >
                Disparar Automação
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}