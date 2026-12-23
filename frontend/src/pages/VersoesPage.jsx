import React, { useEffect, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  Edit3,
  GitBranch,
  Plus,
  Search,
  X,
} from 'lucide-react';
import {
  alterarStatusVersao,
  atualizarVersao,
  criarVersao,
  listarVersoes,
} from '../services/versoesService';
import { listarSistemas } from '../services/sistemasService';
import MarkdownEditor from '../components/MarkdownEditor';

const STATUS_META = {
  PLANEJADA: { label: 'PLANEJADA', badge: 'bg-[#454443] text-[#F5F5F5]' },
  EM_TESTE: { label: 'EM_TESTE', badge: 'bg-[#2E1065] text-[#C4B5FD]' },
  LIBERADA: { label: 'LIBERADA', badge: 'bg-[#19322A] text-[#10B981]' },
  ARQUIVADA: { label: 'ARQUIVADA', badge: 'bg-[#381A21] text-[#E11D48]' },
};

const EMPTY_FORM = {
  sistemaId: '',
  codigoVersao: '',
  nome: '',
  status: 'PLANEJADA',
  dataPrevistaRelease: '',
  dataLiberacao: '',
  notasMd: '',
  ativo: true,
};

export default function VersoesPage({ filters, searchQuery = '', onNavigateShortcut }) {
  const [versoes, setVersoes] = useState([]);
  const [sistemas, setSistemas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState('');
  const [filtroSistema, setFiltroSistema] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('');
  const [filtroAtivo, setFiltroAtivo] = useState('');
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const sistemaEfetivo =
    filters?.sistema_id && filters.sistema_id !== 'all'
      ? filters.sistema_id
      : filtroSistema;

  const buscaEfetiva = busca.trim() || searchQuery.trim();

  const carregar = async () => {
    setLoading(true);
    setErro('');
    try {
      const [listaSistemas, listaVersoes] = await Promise.all([
        listarSistemas({ ativo: 'true' }),
        listarVersoes({
          sistemaId: sistemaEfetivo,
          status: filtroStatus,
          ativo: filtroAtivo,
          busca: buscaEfetiva,
        }),
      ]);
      setSistemas(listaSistemas);
      setVersoes(listaVersoes);
    } catch (e) {
      setErro(e.message || 'Erro ao carregar versões.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregar();
  }, [sistemaEfetivo, filtroStatus, filtroAtivo, buscaEfetiva]);

  const abrirNovo = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      sistemaId: sistemaEfetivo || (sistemas[0]?.id ? String(sistemas[0].id) : ''),
    });
    setErro('');
    setModalOpen(true);
  };

  const abrirEditar = (v) => {
    setEditingId(v.id);
    setForm({
      sistemaId: String(v.sistemaId),
      codigoVersao: v.codigoVersao || '',
      nome: v.nome || '',
      status: v.status || 'PLANEJADA',
      dataPrevistaRelease: v.dataPrevistaRelease || '',
      dataLiberacao: v.dataLiberacao || '',
      notasMd: v.notasMd || '',
      ativo: Boolean(v.ativo),
    });
    setErro('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErro('');
    setAviso('');

    if (form.status === 'LIBERADA' && !editingId) {
      const ok = window.confirm(
        `Confirmar criação da versão "${form.codigoVersao}" já como LIBERADA?`
      );
      if (!ok) {
        setSaving(false);
        return;
      }
    }

    const payload = {
      sistemaId: Number(form.sistemaId),
      codigoVersao: form.codigoVersao.trim(),
      nome: form.nome.trim() || null,
      status: form.status,
      dataPrevistaRelease: form.dataPrevistaRelease || null,
      dataLiberacao: form.dataLiberacao || null,
      notasMd: form.notasMd,
      ativo: form.status === 'ARQUIVADA' ? false : form.ativo,
    };

    try {
      if (editingId) {
        await atualizarVersao(editingId, payload);
        setAviso('Versão atualizada com sucesso.');
      } else {
        await criarVersao(payload);
        setAviso('Versão cadastrada com sucesso.');
      }
      setModalOpen(false);
      await carregar();
    } catch (err) {
      setErro(err.message || 'Erro ao salvar versão.');
    } finally {
      setSaving(false);
    }
  };

  const handleLiberar = async (v) => {
    setErro('');
    setAviso('');
    const dataPadrao = new Date().toISOString().slice(0, 10);
    const dataInformada = window.prompt(
      `Confirmar liberação da versão ${v.codigoVersao} (${v.sistemaSigla}). Informe a data de liberação (YYYY-MM-DD):`,
      v.dataLiberacao || dataPadrao
    );
    if (!dataInformada) return;

    try {
      await alterarStatusVersao(v.id, {
        status: 'LIBERADA',
        dataLiberacao: dataInformada,
        confirmarLiberacao: true,
      });
      setAviso(`Versão ${v.codigoVersao} marcada como LIBERADA.`);
      await carregar();
    } catch (err) {
      setErro(err.message || 'Erro ao liberar versão.');
    }
  };

  const handleArquivar = async (v) => {
    setErro('');
    setAviso('');
    const ok = window.confirm(
      `Arquivar/inativar a versão ${v.codigoVersao} (${v.sistemaSigla})? Ela não será excluída e permanecerá no histórico e na exportação JSON.`
    );
    if (!ok) return;

    try {
      await alterarStatusVersao(v.id, { status: 'ARQUIVADA' });
      setAviso(`Versão ${v.codigoVersao} arquivada.`);
      await carregar();
    } catch (err) {
      setErro(err.message || 'Erro ao arquivar versão.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#545352] bg-[#2B2A29] p-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <GitBranch className="h-5 w-5 text-[#8B5CF6]" />
            <h1 className="text-xl font-semibold text-white">Versões</h1>
          </div>
          <p className="text-xs text-[#B8B6B4]">
            Controle de releases por sistema (SemVer), datas de homologação/liberação e histórico preservado.
          </p>
        </div>

        <button
          type="button"
          onClick={abrirNovo}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#3B82F6]"
        >
          <Plus className="h-4 w-4" />
          Nova Versão
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#545352] bg-[#2B2A29] p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A3A19E]" />
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por código, rótulo ou sistema..."
            className="w-full rounded-lg border border-[#545352] bg-[#1A1A1A] py-2 pl-9 pr-3 text-xs text-white placeholder-[#7A7876] focus:border-[#2563EB] focus:outline-none"
          />
        </div>

        <select
          value={filtroSistema}
          onChange={(e) => setFiltroSistema(e.target.value)}
          disabled={Boolean(filters?.sistema_id && filters.sistema_id !== 'all')}
          className="rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 text-xs text-white focus:border-[#2563EB] focus:outline-none disabled:opacity-60"
        >
          <option value="">Sistema: Todos</option>
          {sistemas.map((s) => (
            <option key={s.id} value={s.id}>
              {s.sigla} — {s.nome}
            </option>
          ))}
        </select>

        <select
          value={filtroStatus}
          onChange={(e) => setFiltroStatus(e.target.value)}
          className="rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 text-xs text-white focus:border-[#2563EB] focus:outline-none"
        >
          <option value="">Status: Todos</option>
          {Object.keys(STATUS_META).map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>

        <select
          value={filtroAtivo}
          onChange={(e) => setFiltroAtivo(e.target.value)}
          className="rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 text-xs text-white focus:border-[#2563EB] focus:outline-none"
        >
          <option value="">Ativo: Todos</option>
          <option value="true">Ativas</option>
          <option value="false">Arquivadas / Inativas</option>
        </select>
      </div>

      {aviso && (
        <div className="rounded-lg border border-[#10B981]/40 bg-[#19322A] px-4 py-2.5 text-xs text-[#6EE7B7]">
          {aviso}
        </div>
      )}

      {erro && (
        <div className="rounded-lg border border-[#E11D48]/40 bg-[#381A21] px-4 py-2.5 text-xs text-[#FDA4AF]">
          {erro}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-[#545352] bg-[#2B2A29]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#545352] bg-[#1A1A1A]/70 text-[#B8B6B4]">
            <tr>
              <th className="px-4 py-3 font-medium">Sistema</th>
              <th className="px-4 py-3 font-medium">Versão</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Prevista / Liberação</th>
              <th className="px-4 py-3 font-medium">Vínculos</th>
              <th className="px-4 py-3 text-right font-medium">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#545352]/60">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-[#B8B6B4]">
                  Carregando versões...
                </td>
              </tr>
            ) : versoes.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-[#B8B6B4]">
                  Nenhuma versão encontrada com os filtros atuais.
                </td>
              </tr>
            ) : (
              versoes.map((v) => {
                const st = STATUS_META[v.status] || STATUS_META.PLANEJADA;
                return (
                  <tr key={v.id} className="transition-colors hover:bg-[#454443]/40">
                    <td className="px-4 py-3">
                      <span className="font-mono font-semibold text-white">{v.sistemaSigla}</span>
                      <div className="text-[11px] text-[#B8B6B4]">{v.sistemaNome}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-mono font-semibold text-white">{v.codigoVersao}</div>
                      {v.nome && <div className="text-[11px] text-[#B8B6B4]">{v.nome}</div>}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${st.badge}`}>
                        {st.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#D1CFCB]">
                      <div>Prev.: {v.dataPrevistaRelease || '—'}</div>
                      <div className="text-[11px] text-[#B8B6B4]">
                        Lib.: {v.dataLiberacao || '—'}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => onNavigateShortcut?.('relatorio-liberacao-versao', v.sistemaId)}
                          className="rounded border border-[#545352] bg-[#1A1A1A] px-2 py-0.5 text-[11px] text-[#D1CFCB] hover:border-[#10B981] hover:text-white"
                        >
                          Relatório
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigateShortcut?.('termo-liberacao-feature', v.sistemaId)}
                          className="rounded border border-[#545352] bg-[#1A1A1A] px-2 py-0.5 text-[11px] text-[#D1CFCB] hover:border-[#8B5CF6] hover:text-white"
                        >
                          Termo
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => abrirEditar(v)}
                          title="Editar"
                          className="rounded-md p-1.5 text-[#D1CFCB] hover:bg-[#545352] hover:text-white"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        {v.status !== 'LIBERADA' && (
                          <button
                            type="button"
                            onClick={() => handleLiberar(v)}
                            title="Marcar como LIBERADA"
                            className="rounded-md p-1.5 text-[#10B981] hover:bg-[#19322A]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {v.status !== 'ARQUIVADA' && (
                          <button
                            type="button"
                            onClick={() => handleArquivar(v)}
                            title="Arquivar versão"
                            className="rounded-md p-1.5 text-[#E11D48] hover:bg-[#381A21]"
                          >
                            <Archive className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#545352] bg-[#2B2A29] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#545352] px-5 py-4">
              <h2 className="text-sm font-semibold text-white">
                {editingId ? 'Editar Versão' : 'Nova Versão'}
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
                  <label className="mb-1 block text-[#B8B6B4]">Sistema *</label>
                  <select
                    required
                    value={form.sistemaId}
                    onChange={(e) => setForm({ ...form, sistemaId: e.target.value })}
                    className="w-full rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 text-white focus:border-[#2563EB] focus:outline-none"
                  >
                    <option value="">Selecione...</option>
                    {sistemas.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.sigla} — {s.nome}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[#B8B6B4]">Código da Versão *</label>
                  <input
                    required
                    type="text"
                    value={form.codigoVersao}
                    onChange={(e) => setForm({ ...form, codigoVersao: e.target.value })}
                    placeholder="Ex.: 1.4.0, 2.0.0-hmg.1"
                    className="w-full rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 font-mono text-white placeholder-[#7A7876] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[#B8B6B4]">Rótulo / Nome</label>
                  <input
                    type="text"
                    value={form.nome}
                    onChange={(e) => setForm({ ...form, nome: e.target.value })}
                    placeholder="Ex.: Release Pix v2"
                    className="w-full rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 text-white placeholder-[#7A7876] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[#B8B6B4]">Status *</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 text-white focus:border-[#2563EB] focus:outline-none"
                  >
                    {Object.keys(STATUS_META).map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[#B8B6B4]">Data Prevista de Release</label>
                  <input
                    type="date"
                    value={form.dataPrevistaRelease}
                    onChange={(e) => setForm({ ...form, dataPrevistaRelease: e.target.value })}
                    className="w-full rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 text-white focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[#B8B6B4]">Data de Liberação</label>
                  <input
                    type="date"
                    value={form.dataLiberacao}
                    onChange={(e) => setForm({ ...form, dataLiberacao: e.target.value })}
                    className="w-full rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 text-white focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <MarkdownEditor
                    label="Notas da Versão (Markdown)"
                    rows={5}
                    value={form.notasMd}
                    onChange={(val) => setForm({ ...form, notasMd: val })}
                    placeholder="Escopo, riscos, mudanças relevantes (sem credenciais)..."
                  />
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
