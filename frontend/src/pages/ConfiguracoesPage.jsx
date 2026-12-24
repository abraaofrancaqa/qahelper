import React, { useEffect, useState } from "react";
import { exportarConfiguracoes, listarConfiguracoes, salvarConfiguracao } from "../services/configuracoesService";

const MODULOS = [
  "cadastros_base", "testes", "bugs", "atividades", "anotacoes",
  "documentos", "relatorios", "massa_de_dados", "integracoes",
];

export default function ConfiguracoesPage() {
  const [items, setItems] = useState([]);
  const [modulos, setModulos] = useState(["cadastros_base"]);
  const [fullSnapshot, setFullSnapshot] = useState(false);
  const [form, setForm] = useState({
    chave: "",
    escopo: "GLOBAL",
    sistemaId: "",
    valorJson: "{}",
    observacoesMd: "",
  });

  async function carregar() {
    const data = await listarConfiguracoes();
    setItems(data);
  }

  useEffect(() => {
    carregar().catch(console.error);
  }, []);

  async function handleSalvar(e) {
    e.preventDefault();
    await salvarConfiguracao(null, {
      ...form,
      sistemaId: form.sistemaId ? Number(form.sistemaId) : null,
    });
    setForm({ chave: "", escopo: "GLOBAL", sistemaId: "", valorJson: "{}", observacoesMd: "" });
    await carregar();
  }

  async function handleExportar() {
    const payload = await exportarConfiguracoes({ fullSnapshot, modulos });
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fullSnapshot ? "qa-helper-snapshot.json" : "qa-helper-export.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function toggleModulo(mod) {
    setModulos((prev) => prev.includes(mod) ? prev.filter((m) => m !== mod) : [...prev, mod]);
  }

  return (
    <div className="p-6 space-y-6 bg-[#1A1A1A] text-white min-h-screen">
      <h1 className="text-xl font-semibold">Configurações & Exportação JSON</h1>

      <form onSubmit={handleSalvar} className="p-4 rounded bg-[#2B2A29] border border-[#454443] space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            className="p-2 rounded bg-[#1A1A1A] border border-[#454443]"
            placeholder="chave"
            value={form.chave}
            onChange={(e) => setForm({ ...form, chave: e.target.value })}
            required
          />
          <select
            className="p-2 rounded bg-[#1A1A1A] border border-[#454443]"
            value={form.escopo}
            onChange={(e) => setForm({ ...form, escopo: e.target.value })}
          >
            <option value="GLOBAL">GLOBAL</option>
            <option value="SISTEMA">SISTEMA</option>
            <option value="EXPORTACAO">EXPORTACAO</option>
          </select>
          <input
            className="p-2 rounded bg-[#1A1A1A] border border-[#454443]"
            placeholder="sistemaId (opcional)"
            value={form.sistemaId}
            onChange={(e) => setForm({ ...form, sistemaId: e.target.value })}
          />
        </div>
        <textarea
          className="w-full p-2 rounded bg-[#1A1A1A] border border-[#454443] font-mono text-sm"
          rows={3}
          value={form.valorJson}
          onChange={(e) => setForm({ ...form, valorJson: e.target.value })}
          required
        />
        <button type="submit" className="px-4 py-2 rounded bg-[#2563EB] font-medium">
          Salvar configuração
        </button>
      </form>

      <div className="p-4 rounded bg-[#2B2A29] border border-[#454443] space-y-3">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={fullSnapshot} onChange={(e) => setFullSnapshot(e.target.checked)} />
          Snapshot completo
        </label>
        {!fullSnapshot && (
          <div className="flex flex-wrap gap-2">
            {MODULOS.map((mod) => (
              <button
                key={mod}
                type="button"
                onClick={() => toggleModulo(mod)}
                className={`px-3 py-1 rounded text-xs border ${
                  modulos.includes(mod) ? "bg-[#2563EB] border-[#2563EB]" : "bg-[#1A1A1A] border-[#454443]"
                }`}
              >
                {mod}
              </button>
            ))}
          </div>
        )}
        <button type="button" onClick={handleExportar} className="px-4 py-2 rounded bg-[#10B981] text-black font-medium">
          Exportar JSON
        </button>
      </div>

      <div className="space-y-2">
        {items.map((item) => (
          <div key={item.id} className="p-3 rounded bg-[#2B2A29] border border-[#454443] text-sm">
            <div className="font-medium">{item.chave} <span className="text-xs opacity-70">({item.escopo})</span></div>
            <pre className="text-xs mt-1 overflow-x-auto">{item.valorJson}</pre>
          </div>
        ))}
      </div>
    </div>
  );
}
