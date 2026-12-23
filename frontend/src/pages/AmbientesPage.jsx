import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Globe,
  Plus,
  Power,
  Search,
  Server,
  X,
} from 'lucide-react';
import {
  alterarStatusAmbiente,
  atualizarAmbiente,
  criarAmbiente,
  listarAmbientes,
} from '../services/ambientesService';
import { renderSafeMarkdown } from '../utils/safeMarkdown';

const TIPOS_AMBIENTE = [
  { value: 'DEV', label: 'DEV', badge: 'bg-[#8B5CF6]/20 text-[#C4B5FD]' },
  { value: 'HMG', label: 'HMG', badge: 'bg-[#2563EB]/20 text-[#60A5FA]' },
  { value: 'SANDBOX', label: 'SANDBOX', badge: 'bg-[#14B8A6]/20 text-[#2DD4BF]' },
  { value: 'PRD', label: 'PRD (Consulta)', badge: 'bg-[#E11D48]/20 text-[#FDA4AF]' },
];

const EMPTY_FORM = {
  sistemaId: '1',
  nome: '',
  codigo: '',
  tipo: 'HMG',
  baseUrl: '',
  descricaoMd: '',
  ativo: true,
};

export default function AmbientesPage() {
  const [ambientes, setAmbientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState('');
  const [filtroSistema, setFiltroSistema] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('');
  const [filtroAtivo, setFiltroAtivo] = useState('');
  const [erro, setErro] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [previewMd, setPreviewMd] = useState(false);

  const carregar = async () => {
    setLoading(true);
    setErro('');
    try {
      const data = await listarAmbientes({
        sistemaId: filtroSistema,
        tipo: filtroTipo,
        ativo: filtroAtivo,
        busca,
      });
      setAmbientes(data);
    } catch (e) {
      setErro(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregar();
  }, [busca, filtroSistema, filtroTipo, filtroAtivo]);

  const abrirNovo = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setPreviewMd(false);
    setErro('');
    setModalOpen(true);
  };

  const abrirEditar = (a) => {
    setEditingId(a.id);
    setForm({
      sistemaId: String(a.sistemaId ?? '1'),
      nome: a.nome || '',
      codigo: a.codigo || '',
      tipo: a.tipo || 'HMG',
      baseUrl: a.baseUrl || '',
      descricaoMd: a.descricaoMd || '',
      ativo: Boolean(a.ativo),
    });
    setPreviewMd(false);
    setErro('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErro('');
    const payload = {
      ...form,
      sistemaId: Number(form.sistemaId),
      codigo: form.codigo.trim().toUpperCase(),
    };
    try {
      if (editingId) {
        await atualizarAmbiente(editingId, payload);
      } else {
        await criarAmbiente(payload);
      }
      setModalOpen(false);
      await carregar();
    } catch (err) {
      setErro(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (a) => {
    if (a.ativo) {
      const ok = window.confirm(
        `Deseja inativar o ambiente "${a.nome} (${a.codigo})"? Execuções, bugs e massas de dados vinculados serão preservados no histórico.`
      );
      if (!ok) return;
    }
    try {
      await alterarStatusAmbiente(a.id, !a.ativo);
      await carregar();
    } catch (err) {
      setErro(err.message);
    }
  };

  const getTipoBadge = (tipo) => {
    const found = TIPOS_AMBIENTE.find((t) => t.value === tipo);
    return found ? found.badge : 'bg-[#454443] text-[#F5F5F5]';
  };

  return (
    <div className="space-y-5">
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#545352] bg-[#2B2A29] p-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Server className="h-5 w-5 text-[#2DD4BF]" />
            <h1 className="text-xl font-semibold text-white">Ambientes</h1>
          </div>
          <p className="text-xs text-[#B8B6B4]">
            Padronize URLs base e contextos (DEV, HMG, SANDBOX e PRD apenas para consulta) sem expor credenciais.
          </p>
        </div>

        <button
          type="button"
          onClick={abrirNovo}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#3B82F6]"
        >
          <Plus className="h-4 w-4" />
          Novo Ambiente
        </button>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#545352] bg-[#2B2A29] p-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A3A19E]" />
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome, código ou URL base..."
            className="w-full rounded-lg border border-[#545352] bg-[#1A1A1A] py-2 pl-9 pr-3 text-xs text-white placeholder-[#7A7876] focus:border-[#2563EB] focus:outline-none"
          />
        </div>

        <input
          type="number"
          min="1"
          value={filtroSistema}
          onChange={(e) => setFiltroSistema(e.target.value)}
          placeholder="Sistema ID"
          className="w-28 rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 text-xs text-white placeholder-[#7A7876] focus:border-[#2563EB] focus:outline-none"
        />

        <select
          value={filtroTipo}
          onChange={(e) => setFiltroTipo(e.target.value)}
          className="rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 text-xs text-white focus:border-[#2563EB] focus:outline-none"
        >
          <option value="">Tipo: Todos</option>
          {TIPOS_AMBIENTE.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>

        <select
          value={filtroAtivo}
          onChange={(e) => setFiltroAtivo(e.target.value)}
          className="rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 text-xs text-white focus:border-[#2563EB] focus:outline-none"
        >
          <option value="">Status: Todos</option>
          <option value="true">Ativos</option>
          <option value="false">Inativos</option>
        </select>
      </div>

      {erro && (
        <div className="rounded-lg border border-[#E11D48]/40 bg-[#E11D48]/15 px-4 py-2.5 text-xs text-[#FDA4AF]">
          {erro}
        </div>
      )}

      {/* Tabela */}
      <div className="overflow-hidden rounded-xl border border-[#545352] bg-[#2B2A29]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#545352] bg-[#1A1A1A]/70 text-[#B8B6B4]">
            <tr>
              <th className="px-4 py-3 font-medium">Sistema</th>
              <th className="px-4 py-3 font-medium">Código</th>
              <th className="px-4 py-3 font-medium">Nome</th>
              <th className="px-4 py-3 font-medium">Tipo</th>
              <th className="px-4 py-3 font-medium">URL Base</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#545352]/60">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-[#B8B6B4]">
                  Carregando ambientes...
                </td>
              </tr>
            ) : ambientes.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-[#B8B6B4]">
                  Nenhum ambiente encontrado com os filtros atuais.
                </td>
              </tr>
            ) : (
              ambientes.map((a) => (
                <tr key={a.id} className="transition-colors hover:bg-[#454443]/40">
                  <td className="px-4 py-3 text-[#A3A19E]">#{a.sistemaId}</td>
                  <td className="px-4 py-3 font-mono font-semibold text-white">{a.codigo}</td>
                  <td className="px-4 py-3 text-[#F5F5F5]">{a.nome}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${getTipoBadge(a.tipo)}`}>
                      {a.tipo}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#B8B6B4]">
                    {a.baseUrl ? (
                      <span className="inline-flex items-center gap-1.5">
                        <Globe className="h-3.5 w-3.5 text-[#2DD4BF]" />
                        {a.baseUrl}
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        a.ativo
                          ? 'bg-[#10B981]/15 text-[#10B981]'
                          : 'bg-[#E11D48]/15 text-[#E11D48]'
                      }`}
                    >
                      {a.ativo ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => abrirEditar(a)}
                        title="Editar"
                        className="rounded-md p-1.5 text-[#D1CFCB] transition-colors hover:bg-[#545352] hover:text-white"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(a)}
                        title={a.ativo ? 'Inativar' : 'Reativar'}
                        className={`rounded-md p-1.5 transition-colors ${
                          a.ativo
                            ? 'text-[#E11D48] hover:bg-[#E11D48]/20'
                            : 'text-[#10B981] hover:bg-[#10B981]/20'
                        }`}
                      >
                        {a.ativo ? <Power className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Cadastro / Edição */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-xl border border-[#545352] bg-[#2B2A29] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#545352] px-5 py-4">
              <h2 className="text-sm font-semibold text-white">
                {editingId ? 'Editar Ambiente' : 'Novo Ambiente'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-md p-1 text-[#A3A19E] hover:bg-[#454443] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5 text-xs">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[#B8B6B4]">Sistema ID *</label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={form.sistemaId}
                    onChange={(e) => setForm({ ...form, sistemaId: e.target.value })}
                    className="w-full rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 text-white focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[#B8B6B4]">Tipo *</label>
                  <select
                    value={form.tipo}
                    onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                    className="w-full rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 text-white focus:border-[#2563EB] focus:outline-none"
                  >
                    {TIPOS_AMBIENTE.map((t) => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[#B8B6B4]">Nome *</label>
                  <input
                    required
                    type="text"
                    value={form.nome}
                    onChange={(e) => setForm({ ...form, nome: e.target.value })}
                    placeholder="Ex.: Homologação Principal"
                    className="w-full rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 text-white placeholder-[#7A7876] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[#B8B6B4]">Código *</label>
                  <input
                    required
                    type="text"
                    maxLength={20}
                    value={form.codigo}
                    onChange={(e) => setForm({ ...form, codigo: e.target.value.toUpperCase() })}
                    placeholder="Ex.: DEV, HMG, SBX, PRD"
                    className="w-full rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 font-mono text-white placeholder-[#7A7876] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[#B8B6B4]">URL Base (sem tokens ou senhas)</label>
                  <input
                    type="url"
                    value={form.baseUrl}
                    onChange={(e) => setForm({ ...form, baseUrl: e.target.value })}
                    placeholder="https://hmg.exemplo.com"
                    className="w-full rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 text-white placeholder-[#7A7876] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-[#B8B6B4]">Descrição / Notas (Markdown)</label>
                    <button
                      type="button"
                      onClick={() => setPreviewMd((v) => !v)}
                      className="text-[11px] text-[#2DD4BF] hover:underline"
                    >
                      {previewMd ? 'Editar Markdown' : 'Pré-visualizar'}
                    </button>
                  </div>
                  {previewMd ? (
                    <div
                      className="min-h-[88px] rounded-lg border border-[#545352] bg-[#1A1A1A] p-3 text-[#F5F5F5]"
                      dangerouslySetInnerHTML={{
                        __html: renderSafeMarkdown(form.descricaoMd) || '<span class="text-[#7A7876]">Sem observações.</span>',
                      }}
                    />
                  ) : (
                    <textarea
                      rows={4}
                      value={form.descricaoMd}
                      onChange={(e) => setForm({ ...form, descricaoMd: e.target.value })}
                      placeholder="Notas de uso do ambiente em Markdown (sem credenciais)..."
                      className="w-full rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 text-white placeholder-[#7A7876] focus:border-[#2563EB] focus:outline-none"
                    />
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-[#545352] pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-[#545352] px-4 py-2 text-[#D1CFCB] hover:bg-[#454443]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#2563EB] px-4 py-2 font-medium text-white hover:bg-[#3B82F6] disabled:opacity-60"
                >
                  {saving ? 'Salvando...' : 'Salvar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
