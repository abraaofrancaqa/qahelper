import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  Layers,
  Plus,
  Power,
  Search,
  Server,
  Webhook,
  X,
} from 'lucide-react';
import {
  alterarStatusSistema,
  atualizarSistema,
  consultarDependenciasSistema,
  criarSistema,
  listarSistemas,
} from '../services/sistemasService';
import MarkdownEditor from '../components/MarkdownEditor';

const TIPOS_APLICACAO = [
  { value: 'WEB', label: 'WEB', badge: 'bg-[#2563EB]/20 text-[#60A5FA]' },
  { value: 'MOBILE', label: 'MOBILE', badge: 'bg-[#14B8A6]/20 text-[#2DD4BF]' },
  { value: 'API', label: 'API', badge: 'bg-[#8B5CF6]/20 text-[#C4B5FD]' },
  { value: 'DESKTOP', label: 'DESKTOP', badge: 'bg-[#454443] text-[#F5F5F5]' },
  { value: 'INTEGRACAO', label: 'INTEGRACAO', badge: 'bg-[#0EA5E9]/20 text-[#7DD3FC]' },
];

const EMPTY_FORM = {
  nome: '',
  sigla: '',
  tipoAplicacao: 'WEB',
  repositorioUrl: '',
  descricaoMd: '',
  ativo: true,
};

export default function SistemasPage({ filters, searchQuery = '', onNavigateShortcut }) {
  const [sistemas, setSistemas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('');
  const [filtroAtivo, setFiltroAtivo] = useState('');
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const buscaEfetiva = busca.trim() || searchQuery.trim();

  const carregar = async () => {
    setLoading(true);
    setErro('');
    try {
      const data = await listarSistemas({
        busca: buscaEfetiva,
        tipoAplicacao: filtroTipo,
        ativo: filtroAtivo,
      });

      const sistemaFiltroGlobal = filters?.sistema_id;
      const filtrados =
        sistemaFiltroGlobal && sistemaFiltroGlobal !== 'all'
          ? data.filter((item) => String(item.id) === String(sistemaFiltroGlobal))
          : data;

      setSistemas(filtrados);
    } catch (e) {
      setErro(e.message || 'Erro ao carregar sistemas.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregar();
  }, [buscaEfetiva, filtroTipo, filtroAtivo, filters?.sistema_id]);

  const abrirNovo = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErro('');
    setModalOpen(true);
  };

  const abrirEditar = (s) => {
    setEditingId(s.id);
    setForm({
      nome: s.nome || '',
      sigla: s.sigla || '',
      tipoAplicacao: s.tipoAplicacao || 'WEB',
      repositorioUrl: s.repositorioUrl || '',
      descricaoMd: s.descricaoMd || '',
      ativo: Boolean(s.ativo),
    });
    setErro('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErro('');
    setAviso('');

    const payload = {
      nome: form.nome.trim(),
      sigla: form.sigla.trim().toUpperCase(),
      tipoAplicacao: form.tipoAplicacao,
      repositorioUrl: form.repositorioUrl.trim(),
      descricaoMd: form.descricaoMd,
      ativo: form.ativo,
    };

    try {
      if (editingId) {
        await atualizarSistema(editingId, payload);
        setAviso('Sistema atualizado com sucesso.');
      } else {
        await criarSistema(payload);
        setAviso('Sistema cadastrado com sucesso.');
      }
      setModalOpen(false);
      await carregar();
    } catch (err) {
      setErro(err.message || 'Erro ao salvar sistema.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (s) => {
    setErro('');
    setAviso('');

    if (s.ativo) {
      let resumoDeps = '';
      try {
        const deps = await consultarDependenciasSistema(s.id);
        resumoDeps = `\nDependências: ${deps.ambientesVinculados ?? 0} ambientes, ${deps.versoesVinculadas ?? 0} versões, ${deps.modulosVinculados ?? 0} módulos, ${deps.casosTesteVinculados ?? 0} CTs, ${deps.bugsVinculados ?? 0} bugs, ${deps.apisVinculadas ?? 0} APIs.`;
      } catch {
        resumoDeps = '';
      }

      const ok = window.confirm(
        `Deseja inativar o sistema "${s.nome} (${s.sigla})"? Ele não será excluído fisicamente.${resumoDeps}`
      );
      if (!ok) return;
    }

    try {
      await alterarStatusSistema(s.id, !s.ativo);
      await carregar();
    } catch (err) {
      setErro(err.message || 'Erro ao alterar status.');
    }
  };

  const getTipoBadge = (tipo) => {
    const found = TIPOS_APLICACAO.find((t) => t.value === tipo);
    return found ? found.badge : 'bg-[#454443] text-[#F5F5F5]';
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#545352] bg-[#2B2A29] p-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-[#2DD4BF]" />
            <h1 className="text-xl font-semibold text-white">Sistemas</h1>
          </div>
          <p className="text-xs text-[#B8B6B4]">
            Raiz de siglas para CT-..., ambientes, versões, ciclos de execução e exportações em JSON.
          </p>
        </div>

        <button
          type="button"
          onClick={abrirNovo}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#3B82F6]"
        >
          <Plus className="h-4 w-4" />
          Novo Sistema
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#545352] bg-[#2B2A29] p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A3A19E]" />
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome ou sigla..."
            className="w-full rounded-lg border border-[#545352] bg-[#1A1A1A] py-2 pl-9 pr-3 text-xs text-white placeholder-[#7A7876] focus:border-[#2563EB] focus:outline-none"
          />
        </div>

        <select
          value={filtroTipo}
          onChange={(e) => setFiltroTipo(e.target.value)}
          className="rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 text-xs text-white focus:border-[#2563EB] focus:outline-none"
        >
          <option value="">Tipo: Todos</option>
          {TIPOS_APLICACAO.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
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
              <th className="px-4 py-3 font-medium">Sigla</th>
              <th className="px-4 py-3 font-medium">Nome</th>
              <th className="px-4 py-3 font-medium">Tipo</th>
              <th className="px-4 py-3 font-medium">Atalhos</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#545352]/60">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-[#B8B6B4]">
                  Carregando sistemas...
                </td>
              </tr>
            ) : sistemas.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-[#B8B6B4]">
                  Nenhum sistema encontrado com os filtros atuais.
                </td>
              </tr>
            ) : (
              sistemas.map((s) => (
                <tr key={s.id} className="transition-colors hover:bg-[#454443]/40">
                  <td className="px-4 py-3 font-mono font-semibold text-white">{s.sigla}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-white">{s.nome}</div>
                    {s.repositorioUrl && (
                      <a
                        href={s.repositorioUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-[#2DD4BF] hover:underline"
                      >
                        Repositório <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${getTipoBadge(s.tipoAplicacao)}`}>
                      {s.tipoAplicacao}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => onNavigateShortcut?.('ambientes', s.id)}
                        className="inline-flex items-center gap-1 rounded border border-[#545352] bg-[#1A1A1A] px-2 py-0.5 text-[11px] text-[#D1CFCB] hover:border-[#2DD4BF] hover:text-white"
                      >
                        <Server className="h-3 w-3 text-[#2DD4BF]" /> Ambientes
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigateShortcut?.('apis-sistema', s.id)}
                        className="inline-flex items-center gap-1 rounded border border-[#545352] bg-[#1A1A1A] px-2 py-0.5 text-[11px] text-[#D1CFCB] hover:border-[#8B5CF6] hover:text-white"
                      >
                        <Webhook className="h-3 w-3 text-[#C4B5FD]" /> APIs
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        s.ativo ? 'bg-[#19322A] text-[#10B981]' : 'bg-[#381A21] text-[#E11D48]'
                      }`}
                    >
                      {s.ativo ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => abrirEditar(s)}
                        title="Editar"
                        className="rounded-md p-1.5 text-[#D1CFCB] transition-colors hover:bg-[#545352] hover:text-white"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(s)}
                        title={s.ativo ? 'Inativar' : 'Reativar'}
                        className={`rounded-md p-1.5 transition-colors ${
                          s.ativo ? 'text-[#E11D48] hover:bg-[#381A21]' : 'text-[#10B981] hover:bg-[#19322A]'
                        }`}
                      >
                        {s.ativo ? <Power className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#545352] bg-[#2B2A29] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#545352] px-5 py-4">
              <h2 className="text-sm font-semibold text-white">
                {editingId ? 'Editar Sistema' : 'Novo Sistema'}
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
                  <label className="mb-1 block text-[#B8B6B4]">Nome *</label>
                  <input
                    required
                    type="text"
                    value={form.nome}
                    onChange={(e) => setForm({ ...form, nome: e.target.value })}
                    placeholder="Ex.: Portal Bilhetagem"
                    className="w-full rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 text-white placeholder-[#7A7876] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[#B8B6B4]">Sigla *</label>
                  <input
                    required
                    type="text"
                    maxLength={20}
                    value={form.sigla}
                    onChange={(e) => setForm({ ...form, sigla: e.target.value.toUpperCase() })}
                    placeholder="Ex.: BIL, PAY"
                    className="w-full rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 font-mono text-white placeholder-[#7A7876] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[#B8B6B4]">Tipo de Aplicação *</label>
                  <select
                    value={form.tipoAplicacao}
                    onChange={(e) => setForm({ ...form, tipoAplicacao: e.target.value })}
                    className="w-full rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 text-white focus:border-[#2563EB] focus:outline-none"
                  >
                    {TIPOS_APLICACAO.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[#B8B6B4]">URL do Repositório</label>
                  <input
                    type="url"
                    value={form.repositorioUrl}
                    onChange={(e) => setForm({ ...form, repositorioUrl: e.target.value })}
                    placeholder="https://gitlab.com/org/repo"
                    className="w-full rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 text-white placeholder-[#7A7876] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <MarkdownEditor
                    label="Descrição"
                    rows={5}
                    value={form.descricaoMd}
                    onChange={(val) => setForm({ ...form, descricaoMd: val })}
                    placeholder="Contexto do sistema em Markdown (sem credenciais)..."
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