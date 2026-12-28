import React, { useEffect, useMemo, useState } from "react";
import {
  excluirDaily,
  listarDailies,
  obterTemplateDaily,
  salvarDaily,
} from "../services/registrosDailyService";
import { listarAtividadesDaily, salvarAtividade } from "../services/minhasAtividadesService";
import { listarPontosAtencao, salvarPontoAtencao } from "../services/pontosAtencaoService";

const MESES_PT = {
  "01": "Janeiro",
  "02": "Fevereiro",
  "03": "Março",
  "04": "Abril",
  "05": "Maio",
  "06": "Junho",
  "07": "Julho",
  "08": "Agosto",
  "09": "Setembro",
  "10": "Outubro",
  "11": "Novembro",
  "12": "Dezembro",
};

function formatarDataBr(isoDate) {
  if (!isoDate) return "";
  const [y, m, d] = String(isoDate).split("-");
  return `${d}-${m}-${y}`;
}

function agruparArvore(registros) {
  const tree = {};
  for (const r of registros) {
    const [y, m] = String(r.dataReferencia || "").split("-");
    if (!y || !m) continue;
    const mesLabel = `${m} - ${MESES_PT[m] || m}`;
    tree[y] ??= {};
    tree[y][mesLabel] ??= [];
    tree[y][mesLabel].push(r);
  }
  return tree;
}

function inserirNaSecao(md, cabecalho, linhasNovas) {
  if (!linhasNovas.length) return md;
  const bloco = linhasNovas.join("\n");
  if (md.includes(cabecalho)) {
    return md.replace(cabecalho, `${cabecalho}\n${bloco}`);
  }
  return `${md.trim()}\n\n${cabecalho}\n${bloco}`.trim();
}

function sincronizarPontosReport(md, bugsSelecionados) {
  const header = "### Pontos de report";
  const linhas = bugsSelecionados.map(
    (b) => `- [${b.codigo || b.id}] ${b.titulo} (${b.severidade || "MEDIA"}${b.versao ? ` · ${b.versao}` : ""})`
  );

  if (!md.includes(header)) {
    return `${md.trim()}\n\n${header}\n${linhas.join("\n")}`.trim();
  }

  const idx = md.indexOf(header);
  const antes = md.slice(0, idx + header.length);
  const resto = md.slice(idx + header.length);
  const proxSecaoIdx = resto.search(/\n###\s/);
  const secaoAtual = proxSecaoIdx >= 0 ? resto.slice(0, proxSecaoIdx) : resto;
  const depois = proxSecaoIdx >= 0 ? resto.slice(proxSecaoIdx) : "";

  const existentes = secaoAtual
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const codigosExistentes = new Set(
    existentes.map((l) => {
      const match = l.match(/\[([^\]]+)\]/);
      return match ? match[1] : l;
    })
  );

  const novas = linhas.filter((l) => {
    const match = l.match(/\[([^\]]+)\]/);
    const cod = match ? match[1] : l;
    return !codigosExistentes.has(cod);
  });

  const atualizada = [...existentes, ...novas].join("\n");
  return `${antes}\n${atualizada}${depois}`;
}

const hojeIso = () => new Date().toISOString().slice(0, 10);

export default function RegistrosDailyPage({ filters }) {
  const [registros, setRegistros] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [dataReferencia, setDataReferencia] = useState(hojeIso());
  const [sistemaId, setSistemaId] = useState("");
  const [versaoId, setVersaoId] = useState("");
  const [conteudoMd, setConteudoMd] = useState("");
  const [atividadesIds, setAtividadesIds] = useState([]);
  const [pontosAtencaoIds, setPontosAtencaoIds] = useState([]);
  const [bugsReportadosIds, setBugsReportadosIds] = useState([]);

  const [erro, setErro] = useState("");
  const [feedback, setFeedback] = useState("");
  const [copiado, setCopiado] = useState(false);

  // Seletores rápidos
  const [pickerTipo, setPickerTipo] = useState(null); // 'atividades' | 'pontos' | null
  const [opcoesPicker, setOpcoesPicker] = useState([]);
  const [selecionadosPicker, setSelecionadosPicker] = useState([]);

  // Painel lateral de bugs (Termo de Reporte Bug)
  const [bugs, setBugs] = useState([]);
  const [camadaBug, setCamadaBug] = useState("all");

  // Modal + Ponto de Atenção (CRITICA / ABERTO)
  const [modalPontoAberto, setModalPontoAberto] = useState(false);
  const [pontoForm, setPontoForm] = useState({
    titulo: "",
    detalhesMd: "",
    responsavelId: "",
    sistemaId: "",
    versaoId: "",
    criarAtividadeCritica: true,
  });

  async function carregarHistorico() {
    setErro("");
    try {
      const data = await listarDailies({
        sistemaId: filters?.sistema_id,
        versaoId: filters?.versao_id,
      });
      setRegistros(Array.isArray(data) ? data : []);
    } catch (e) {
      setErro(e.message);
    }
  }

  async function carregarBugsLaterais() {
    try {
      const qs = new URLSearchParams();
      if (filters?.sistema_id && filters.sistema_id !== "all") qs.set("sistemaId", filters.sistema_id);
      if (filters?.versao_id && filters.versao_id !== "all") qs.set("versaoId", filters.versao_id);
      if (camadaBug !== "all") qs.set("camada", camadaBug);
      const res = await fetch(`/api/bugs/termos-reporte${qs.toString() ? `?${qs}` : ""}`);
      if (!res.ok) {
        setBugs([]);
        return;
      }
      const data = await res.json().catch(() => []);
      setBugs(Array.isArray(data) ? data : data.content || []);
    } catch {
      setBugs([]);
    }
  }

  async function iniciarNovoRegistro() {
    setEditingId(null);
    setDataReferencia(hojeIso());
    setSistemaId(filters?.sistema_id && filters.sistema_id !== "all" ? filters.sistema_id : "");
    setVersaoId(filters?.versao_id && filters.versao_id !== "all" ? filters.versao_id : "");
    setAtividadesIds([]);
    setPontosAtencaoIds([]);
    setBugsReportadosIds([]);
    setFeedback("");
    try {
      const tpl = await obterTemplateDaily();
      setConteudoMd(tpl?.conteudoMd || "### Time (Daily)\n- ");
    } catch {
      setConteudoMd("### Time (Daily)\n- \n\n### Entregas / Atividades\n- \n\n### Pontos de atenção / Riscos\n- \n\n### Pontos de report\n");
    }
  }

  useEffect(() => {
    carregarHistorico();
    iniciarNovoRegistro();
  }, [filters?.sistema_id, filters?.versao_id]);

  useEffect(() => {
    carregarBugsLaterais();
  }, [filters?.sistema_id, filters?.versao_id, camadaBug]);

  const arvore = useMemo(() => agruparArvore(registros), [registros]);

  function selecionarRegistro(r) {
    setEditingId(r.id);
    setDataReferencia(r.dataReferencia);
    setSistemaId(r.sistemaId != null ? String(r.sistemaId) : "");
    setVersaoId(r.versaoId != null ? String(r.versaoId) : "");
    setConteudoMd(r.conteudoMd || "");
    setAtividadesIds(r.atividadesIds || []);
    setPontosAtencaoIds(r.pontosAtencaoIds || []);
    setBugsReportadosIds(r.bugsReportadosIds || []);
    setFeedback("");
  }

  async function abrirPicker(tipo) {
    setErro("");
    setSelecionadosPicker([]);
    try {
      if (tipo === "atividades") {
        const lista = await listarAtividadesDaily();
        setOpcoesPicker(lista || []);
      } else {
        const lista = await listarPontosAtencao({ status: "ABERTO" });
        setOpcoesPicker(lista || []);
      }
      setPickerTipo(tipo);
    } catch (e) {
      setErro(e.message);
    }
  }

  function confirmarPicker() {
    if (!selecionadosPicker.length) {
      setPickerTipo(null);
      return;
    }
    if (pickerTipo === "atividades") {
      const escolhidas = opcoesPicker.filter((o) => selecionadosPicker.includes(o.id));
      const linhas = escolhidas.map((a) => `- ${a.titulo}${a.sistemaSigla ? ` (${a.sistemaSigla})` : ""}`);
      setConteudoMd((prev) => inserirNaSecao(prev, "### Entregas / Atividades", linhas));
      setAtividadesIds((prev) => Array.from(new Set([...prev, ...escolhidas.map((a) => a.id)])));
    } else if (pickerTipo === "pontos") {
      const escolhidos = opcoesPicker.filter((o) => selecionadosPicker.includes(o.id));
      const linhas = escolhidos.map((p) => `- [${p.severidade}] ${p.titulo}`);
      setConteudoMd((prev) => inserirNaSecao(prev, "### Pontos de atenção / Riscos", linhas));
      setPontosAtencaoIds((prev) => Array.from(new Set([...prev, ...escolhidos.map((p) => p.id)])));
    }
    setPickerTipo(null);
  }

  function toggleBugLateral(bug) {
    const codigo = String(bug.codigo || bug.id);
    const jaSelecionado = bugsReportadosIds.includes(codigo);
    const proximoIds = jaSelecionado
      ? bugsReportadosIds.filter((c) => c !== codigo)
      : [...bugsReportadosIds, codigo];

    setBugsReportadosIds(proximoIds);

    const selecionadosObj = bugs.filter((b) => proximoIds.includes(String(b.codigo || b.id)));
    if (selecionadosObj.length) {
      setConteudoMd((prev) => sincronizarPontosReport(prev, selecionadosObj));
    }
  }

  async function handleCriarPontoCritico(e) {
    e.preventDefault();
    setErro("");
    try {
      const ponto = await salvarPontoAtencao(null, {
        titulo: pontoForm.titulo.trim(),
        detalhesMd: pontoForm.detalhesMd || null,
        responsavelId: pontoForm.responsavelId ? Number(pontoForm.responsavelId) : null,
        sistemaId: pontoForm.sistemaId ? Number(pontoForm.sistemaId) : sistemaId ? Number(sistemaId) : null,
        versaoId: pontoForm.versaoId ? Number(pontoForm.versaoId) : versaoId ? Number(versaoId) : null,
        severidade: "CRITICA",
        status: "ABERTO",
      });

      let origemAtividadeId = null;
      if (pontoForm.criarAtividadeCritica) {
        const atividade = await salvarAtividade(null, {
          titulo: pontoForm.titulo.trim(),
          membroId: pontoForm.responsavelId ? Number(pontoForm.responsavelId) : null,
          sistemaId: ponto.sistemaId || null,
          versaoId: ponto.versaoId || null,
          status: "A_FAZER",
          prioridade: "CRITICA",
          descricaoMd: pontoForm.detalhesMd || `Gerada via Daily a partir do Ponto de atenção #${ponto.id}.`,
        });
        origemAtividadeId = atividade?.id || null;
      }

      setPontosAtencaoIds((prev) => Array.from(new Set([...prev, ponto.id])));
      setConteudoMd((prev) =>
        inserirNaSecao(prev, "### Pontos de atenção / Riscos", [
          `- [CRITICA] ${ponto.titulo}${origemAtividadeId ? ` (Ativ. #${origemAtividadeId})` : ""}`,
        ])
      );
      setModalPontoAberto(false);
      setPontoForm({
        titulo: "",
        detalhesMd: "",
        responsavelId: "",
        sistemaId: "",
        versaoId: "",
        criarAtividadeCritica: true,
      });
      setFeedback("Ponto de atenção CRÍTICO criado e inserido na Daily.");
    } catch (err) {
      setErro(err.message);
    }
  }

  async function handleSalvarDaily(e) {
    e.preventDefault();
    setErro("");
    setFeedback("");
    try {
      const salvo = await salvarDaily(editingId, {
        dataReferencia,
        sistemaId: sistemaId ? Number(sistemaId) : null,
        versaoId: versaoId ? Number(versaoId) : null,
        conteudoMd,
        atividadesIds,
        pontosAtencaoIds,
        bugsReportadosIds,
      });
      setEditingId(salvo.id);
      setFeedback("Registro de Daily salvo.");
      await carregarHistorico();
    } catch (err) {
      setErro(err.message);
    }
  }

  async function handleCopiar() {
    try {
      await navigator.clipboard.writeText(conteudoMd);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      setErro("Não foi possível copiar para a área de transferência.");
    }
  }

  async function handleExcluir(id) {
    setErro("");
    try {
      await excluirDaily(id);
      if (editingId === id) {
        await iniciarNovoRegistro();
      }
      setFeedback("Registro de Daily excluído.");
      await carregarHistorico();
    } catch (err) {
      setErro(err.message);
    }
  }

  return (
    <div className="space-y-6 text-[#F5F5F5]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#545352] pb-4">
        <div>
          <p className="text-xs text-[#B8B6B4]">05 — Anotações</p>
          <h1 className="text-2xl font-semibold">Registros de Daily</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={iniciarNovoRegistro}
            className="px-3 py-1.5 rounded bg-[#2563EB] hover:bg-[#3B82F6] text-sm font-medium"
          >
            + Nova Daily
          </button>
          <button
            type="button"
            onClick={handleCopiar}
            className="px-3 py-1.5 rounded bg-[#454443] hover:bg-[#545352] text-sm"
          >
            {copiado ? "Copiado!" : "Copiar"}
          </button>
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Árvore ANO -> MÊS -> DIA */}
        <aside className="lg:col-span-3 bg-[#2B2A29] border border-[#454443] rounded-lg p-4 space-y-3">
          <h2 className="text-sm font-semibold text-[#E5E5E5]">Histórico</h2>
          {Object.keys(arvore).length === 0 ? (
            <p className="text-xs text-[#7A7876]">Nenhum registro ainda.</p>
          ) : (
            Object.entries(arvore).map(([ano, meses]) => (
              <details key={ano} open className="space-y-1">
                <summary className="cursor-pointer text-sm font-medium text-[#C4B5FD]">
                  {ano}
                </summary>
                <div className="pl-3 space-y-1.5">
                  {Object.entries(meses).map(([mesLabel, dias]) => (
                    <details key={mesLabel} open className="space-y-1">
                      <summary className="cursor-pointer text-xs text-[#B8B6B4]">
                        {mesLabel}
                      </summary>
                      <div className="pl-3 space-y-1">
                        {dias.map((r) => (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => selecionarRegistro(r)}
                            className={`block w-full text-left text-xs px-2 py-1 rounded ${
                              editingId === r.id
                                ? "bg-[#2563EB] text-white"
                                : "text-[#E5E5E5] hover:bg-[#454443]"
                            }`}
                          >
                            {formatarDataBr(r.dataReferencia)}
                          </button>
                        ))}
                      </div>
                    </details>
                  ))}
                </div>
              </details>
            ))
          )}
        </aside>

        {/* Editor principal */}
        <form
          onSubmit={handleSalvarDaily}
          className="lg:col-span-6 bg-[#2B2A29] border border-[#454443] rounded-lg p-4 space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            <input
              type="date"
              required
              value={dataReferencia}
              onChange={(e) => setDataReferencia(e.target.value)}
              className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2.5 py-1.5 text-sm"
            />
            <input
              type="number"
              placeholder="Sistema ID (opcional)"
              value={sistemaId}
              onChange={(e) => setSistemaId(e.target.value)}
              className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2.5 py-1.5 text-sm"
            />
            <input
              type="number"
              placeholder="Versão ID (opcional)"
              value={versaoId}
              onChange={(e) => setVersaoId(e.target.value)}
              className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2.5 py-1.5 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => abrirPicker("atividades")}
              className="px-3 py-1.5 rounded bg-[#10B981]/20 text-[#6EE7B7] text-xs font-medium"
            >
              Atividades
            </button>
            <button
              type="button"
              onClick={() => abrirPicker("pontos")}
              className="px-3 py-1.5 rounded bg-[#8B5CF6]/20 text-[#C4B5FD] text-xs font-medium"
            >
              Pontos de atenção
            </button>
            <button
              type="button"
              onClick={() => setModalPontoAberto(true)}
              className="px-3 py-1.5 rounded bg-[#E11D48]/20 text-[#FDA4AF] text-xs font-medium"
            >
              + Ponto de Atenção
            </button>
          </div>

          <textarea
            required
            rows={16}
            value={conteudoMd}
            onChange={(e) => setConteudoMd(e.target.value)}
            className="w-full bg-[#1A1A1A] border border-[#5C5A58] rounded p-3 text-sm font-mono"
          />

          <div className="flex items-center justify-between">
            <button
              type="submit"
              className="px-4 py-2 rounded bg-[#2563EB] hover:bg-[#3B82F6] text-sm font-medium"
            >
              {editingId ? "Atualizar Daily" : "Salvar Daily"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => handleExcluir(editingId)}
                className="px-3 py-2 rounded bg-[#454443] hover:bg-[#545352] text-[#FDA4AF] text-xs"
              >
                Excluir registro
              </button>
            )}
          </div>
        </form>

        {/* Painel lateral de Bugs (Termo de Reporte Bug) */}
        <aside className="lg:col-span-3 bg-[#2B2A29] border border-[#454443] rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#E5E5E5]">Bugs (Reporte)</h2>
            <select
              value={camadaBug}
              onChange={(e) => setCamadaBug(e.target.value)}
              className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2 py-1 text-xs"
            >
              <option value="all">Todas</option>
              <option value="WEB">WEB</option>
              <option value="API">API</option>
              <option value="MOBILE">MOBILE</option>
            </select>
          </div>

          {bugs.length === 0 ? (
            <p className="text-xs text-[#7A7876]">
              Nenhum bug recente encontrado (ou endpoint de Termo de Reporte ainda não ativo).
            </p>
          ) : (
            <div className="space-y-2">
              {bugs.map((b) => {
                const codigo = String(b.codigo || b.id);
                const marcado = bugsReportadosIds.includes(codigo);
                return (
                  <button
                    key={codigo}
                    type="button"
                    onClick={() => toggleBugLateral(b)}
                    className={`w-full text-left p-2.5 rounded border text-xs space-y-1 ${
                      marcado
                        ? "bg-[#2563EB]/20 border-[#2563EB]"
                        : "bg-[#1A1A1A] border-[#5C5A58] hover:border-[#7A7876]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[#C4B5FD]">{codigo}</span>
                      <span className="text-[#FDA4AF]">{b.severidade || "MEDIA"}</span>
                    </div>
                    <p className="font-medium text-[#F5F5F5]">{b.titulo}</p>
                    {b.versao && <p className="text-[#7A7876]">Versão: {b.versao}</p>}
                  </button>
                );
              })}
            </div>
          )}
        </aside>
      </div>

      {/* Picker de Atividades / Pontos de atenção */}
      {pickerTipo && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="bg-[#2B2A29] border border-[#5C5A58] rounded-lg p-5 w-full max-w-lg space-y-4">
            <h3 className="text-base font-semibold">
              {pickerTipo === "atividades" ? "Selecionar Atividades Finalizadas" : "Selecionar Pontos de Atenção"}
            </h3>
            <div className="max-h-64 overflow-y-auto space-y-2">
              {opcoesPicker.map((op) => (
                <label key={op.id} className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selecionadosPicker.includes(op.id)}
                    onChange={(e) =>
                      setSelecionadosPicker((prev) =>
                        e.target.checked ? [...prev, op.id] : prev.filter((x) => x !== op.id)
                      )
                    }
                  />
                  <span>{op.titulo}</span>
                </label>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPickerTipo(null)}
                className="px-3 py-1.5 rounded bg-[#454443] text-sm"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmarPicker}
                className="px-4 py-1.5 rounded bg-[#2563EB] text-sm font-medium"
              >
                Inserir na Daily
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal + Ponto de Atenção (CRITICA / ABERTO) */}
      {modalPontoAberto && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleCriarPontoCritico}
            className="bg-[#2B2A29] border border-[#5C5A58] rounded-lg p-5 w-full max-w-lg space-y-3"
          >
            <h3 className="text-base font-semibold text-[#FDA4AF]">
              + Ponto de Atenção (CRÍTICA / ABERTO)
            </h3>
            <input
              required
              placeholder="Título do risco/bloqueio"
              value={pontoForm.titulo}
              onChange={(e) => setPontoForm({ ...pontoForm, titulo: e.target.value })}
              className="w-full bg-[#1A1A1A] border border-[#5C5A58] rounded px-3 py-2 text-sm"
            />
            <textarea
              rows={3}
              placeholder="Detalhes em Markdown (opcional)"
              value={pontoForm.detalhesMd}
              onChange={(e) => setPontoForm({ ...pontoForm, detalhesMd: e.target.value })}
              className="w-full bg-[#1A1A1A] border border-[#5C5A58] rounded p-2.5 text-sm font-mono"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                placeholder="Resp. ID"
                value={pontoForm.responsavelId}
                onChange={(e) => setPontoForm({ ...pontoForm, responsavelId: e.target.value })}
                className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2 py-1.5 text-xs"
              />
              <input
                type="number"
                placeholder="Sistema ID"
                value={pontoForm.sistemaId}
                onChange={(e) => setPontoForm({ ...pontoForm, sistemaId: e.target.value })}
                className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2 py-1.5 text-xs"
              />
              <input
                type="number"
                placeholder="Versão ID"
                value={pontoForm.versaoId}
                onChange={(e) => setPontoForm({ ...pontoForm, versaoId: e.target.value })}
                className="bg-[#1A1A1A] border border-[#5C5A58] rounded px-2 py-1.5 text-xs"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-[#E5E5E5] cursor-pointer">
              <input
                type="checkbox"
                checked={pontoForm.criarAtividadeCritica}
                onChange={(e) =>
                  setPontoForm({ ...pontoForm, criarAtividadeCritica: e.target.checked })
                }
              />
              Gerar atividade correspondente em Minhas Atividades (CRITICA / A_FAZER)
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalPontoAberto(false)}
                className="px-3 py-1.5 rounded bg-[#454443] text-sm"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded bg-[#E11D48] hover:bg-[#F43F5E] text-sm font-medium"
              >
                Salvar e inserir
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}