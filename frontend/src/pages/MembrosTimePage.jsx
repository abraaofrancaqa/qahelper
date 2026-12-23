import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Plus,
  Power,
  Search,
  Users,
  X,
} from 'lucide-react';
import {
  alterarStatusMembro,
  atualizarMembro,
  criarMembro,
  listarMembros,
} from '../services/membrosService';
import { renderSafeMarkdown } from '../utils/safeMarkdown';

const PAPEIS = [
  { value: 'QA', label: 'QA' },
  { value: 'QA_AUTOMATION', label: 'QA Automation' },
  { value: 'DEV', label: 'DEV' },
  { value: 'TECH_LEAD', label: 'Tech Lead' },
  { value: 'PO_PM', label: 'PO / PM' },
  { value: 'STAKEHOLDER', label: 'Stakeholder' },
];

const EMPTY_FORM = {
  nome: '',
  email: '',
  papel: 'QA',
  frenteAtuacao: '',
  observacoesMd: '',
  ativo: true,
};

export default function MembrosTimePage() {
  const [membros, setMembros] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState('');
  const [filtroPapel, setFiltroPapel] = useState('');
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
      const data = await listarMembros({
        busca,
        papel: filtroPapel,
        ativo: filtroAtivo,
      });
      setMembros(data);
    } catch (e) {
      setErro(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregar();
  }, [busca, filtroPapel, filtroAtivo]);

  const abrirNovo = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setPreviewMd(false);
    setErro('');
    setModalOpen(true);
  };

  const abrirEditar = (m) => {
    setEditingId(m.id);
    setForm({
      nome: m.nome || '',
      email: m.email || '',
      papel: m.papel || 'QA',
      frenteAtuacao: m.frenteAtuacao || '',
      observacoesMd: m.observacoesMd || '',
      ativo: Boolean(m.ativo),
    });
    setPreviewMd(false);
    setErro('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErro('');
    try {
      if (editingId) {
        await atualizarMembro(editingId, form);
      } else {
        await criarMembro(form);
      }
      setModalOpen(false);
      await carregar();
    } catch (err) {
      setErro(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (m) => {
    if (m.ativo) {
      const ok = window.confirm(
        `Deseja inativar "${m.nome}"? Registros vinculados a execuções, bugs, atividades ou Dailies serão preservados.`
      );
      if (!ok) return;
    }
    try {
      await alterarStatusMembro(m.id, !m.ativo);
      await carregar();
    } catch (err) {
      setErro(err.message);
    }
  };

  return (
    <div className="space-y-5">
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#545352] bg-[#2B2A29] p-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-[#2DD4BF]" />
            <h1 className="text-xl font-semibold text-white">Membros do Time</h1>
          </div>
          <p className="text-xs text-[#B8B6B4]">
            Base de integrantes para atribuições, histórico e pré-preenchimento ordenado das Dailies.
          </p>
        </div>

        <button
          type="button"
          onClick={abrirNovo}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#3B82F6]"
        >
          <Plus className="h-4 w-4" />
          Novo Membro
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
            placeholder="Buscar por nome, e-mail ou frente..."
            className="w-full rounded-lg border border-[#545352] bg-[#1A1A1A] py-2 pl-9 pr-3 text-xs text-white placeholder-[#7A7876] focus:border-[#2563EB] focus:outline-none"
          />
        </div>

        <select
          value={filtroPapel}
          onChange={(e) => setFiltroPapel(e.target.value)}
          className="rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 text-xs text-white focus:border-[#2563EB] focus:outline-none"
        >
          <option value="">Papel: Todos</option>
          {PAPEIS.map((p) => (
            <option key={p.value} value={p.value}>{p.label}</option>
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
              <th className="px-4 py-3 font-medium">ID</th>
              <th className="px-4 py-3 font-medium">Nome</th>
              <th className="px-4 py-3 font-medium">Papel</th>
              <th className="px-4 py-3 font-medium">Frente de Atuação</th>
              <th className="px-4 py-3 font-medium">E-mail</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#545352]/60">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-[#B8B6B4]">
                  Carregando membros...
                </td>
              </tr>
            ) : membros.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-[#B8B6B4]">
                  Nenhum membro encontrado com os filtros atuais.
                </td>
              </tr>
            ) : (
              membros.map((m) => (
                <tr key={m.id} className="transition-colors hover:bg-[#454443]/40">
                  <td className="px-4 py-3 text-[#A3A19E]">#{m.id}</td>
                  <td className="px-4 py-3 font-medium text-white">{m.nome}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-md bg-[#8B5CF6]/20 px-2 py-0.5 text-[11px] font-medium text-[#C4B5FD]">
                      {m.papel}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#D1CFCB]">{m.frenteAtuacao || '—'}</td>
                  <td className="px-4 py-3 text-[#B8B6B4]">{m.email || '—'}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        m.ativo
                          ? 'bg-[#10B981]/15 text-[#10B981]'
                          : 'bg-[#E11D48]/15 text-[#E11D48]'
                      }`}
                    >
                      {m.ativo ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => abrirEditar(m)}
                        title="Editar"
                        className="rounded-md p-1.5 text-[#D1CFCB] transition-colors hover:bg-[#545352] hover:text-white"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(m)}
                        title={m.ativo ? 'Inativar' : 'Reativar'}
                        className={`rounded-md p-1.5 transition-colors ${
                          m.ativo
                            ? 'text-[#E11D48] hover:bg-[#E11D48]/20'
                            : 'text-[#10B981] hover:bg-[#10B981]/20'
                        }`}
                      >
                        {m.ativo ? <Power className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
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
                {editingId ? 'Editar Membro do Time' : 'Novo Membro do Time'}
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
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[#B8B6B4]">Nome *</label>
                  <input
                    required
                    type="text"
                    value={form.nome}
                    onChange={(e) => setForm({ ...form, nome: e.target.value })}
                    className="w-full rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 text-white focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[#B8B6B4]">Papel *</label>
                  <select
                    value={form.papel}
                    onChange={(e) => setForm({ ...form, papel: e.target.value })}
                    className="w-full rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 text-white focus:border-[#2563EB] focus:outline-none"
                  >
                    {PAPEIS.map((p) => (
                      <option key={p.value} value={p.value}>{p.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[#B8B6B4]">Frente de Atuação</label>
                  <input
                    type="text"
                    value={form.frenteAtuacao}
                    onChange={(e) => setForm({ ...form, frenteAtuacao: e.target.value })}
                    placeholder="Ex.: Web, Mobile, API, Pagamentos"
                    className="w-full rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 text-white placeholder-[#7A7876] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[#B8B6B4]">E-mail Corporativo</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="nome@empresa.com"
                    className="w-full rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 text-white placeholder-[#7A7876] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-[#B8B6B4]">Observações (Markdown)</label>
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
                        __html: renderSafeMarkdown(form.observacoesMd) || '<span class="text-[#7A7876]">Sem observações.</span>',
                      }}
                    />
                  ) : (
                    <textarea
                      rows={4}
                      value={form.observacoesMd}
                      onChange={(e) => setForm({ ...form, observacoesMd: e.target.value })}
                      placeholder="Anotações em Markdown (sem senhas ou tokens)..."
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
