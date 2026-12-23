import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Plus,
  Power,
  Search,
  Smartphone,
  X,
} from 'lucide-react';
import {
  alterarStatusDispositivo,
  atualizarDispositivo,
  consultarVinculosDispositivo,
  criarDispositivo,
  listarDispositivos,
} from '../services/dispositivosService';
import MarkdownEditor from '../components/MarkdownEditor';

const TIPOS = [
  { value: 'MOBILE_FISICO', label: 'MOBILE_FISICO' },
  { value: 'EMULADOR_AVD', label: 'EMULADOR_AVD' },
  { value: 'WEB_BROWSER', label: 'WEB_BROWSER' },
];

const PLATAFORMAS = [
  { value: 'ANDROID', label: 'ANDROID' },
  { value: 'IOS', label: 'IOS' },
  { value: 'WINDOWS', label: 'WINDOWS' },
  { value: 'MACOS', label: 'MACOS' },
  { value: 'LINUX', label: 'LINUX' },
];

const EMPTY_FORM = {
  nome: '',
  tipo: 'MOBILE_FISICO',
  plataforma: 'ANDROID',
  versaoSo: '',
  identificador: '',
  observacoesMd: '',
  ativo: true,
};

export default function DispositivosPage({ searchQuery = '' }) {
  const [dispositivos, setDispositivos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('');
  const [filtroPlataforma, setFiltroPlataforma] = useState('');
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
      const data = await listarDispositivos({
        tipo: filtroTipo,
        plataforma: filtroPlataforma,
        ativo: filtroAtivo,
        busca: buscaEfetiva,
      });
      setDispositivos(data);
    } catch (e) {
      setErro(e.message || 'Erro ao carregar dispositivos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregar();
  }, [filtroTipo, filtroPlataforma, filtroAtivo, buscaEfetiva]);

  const abrirNovo = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErro('');
    setModalOpen(true);
  };

  const abrirEditar = (d) => {
    setEditingId(d.id);
    setForm({
      nome: d.nome || '',
      tipo: d.tipo || 'MOBILE_FISICO',
      plataforma: d.plataforma || 'ANDROID',
      versaoSo: d.versaoSo || '',
      identificador: d.identificador || '',
      observacoesMd: d.observacoesMd || '',
      ativo: Boolean(d.ativo),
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
      tipo: form.tipo,
      plataforma: form.plataforma,
      versaoSo: form.versaoSo.trim() || null,
      identificador: form.identificador.trim() || null,
      observacoesMd: form.observacoesMd,
      ativo: form.ativo,
    };

    try {
      if (editingId) {
        await atualizarDispositivo(editingId, payload);
        setAviso('Dispositivo atualizado com sucesso.');
      } else {
        await criarDispositivo(payload);
        setAviso('Dispositivo cadastrado com sucesso.');
      }
      setModalOpen(false);
      await carregar();
    } catch (err) {
      setErro(err.message || 'Erro ao salvar dispositivo.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (d) => {
    setErro('');
    setAviso('');

    if (d.ativo) {
      let extraMsg = '';
      try {
        const res = await consultarVinculosDispositivo(d.id);
        if ((res?.vinculos ?? 0) > 0) {
          extraMsg = `\nAtenção: há ${res.vinculos} vínculo(s) em execuções/bugs.`;
        }
      } catch {
        extraMsg = '';
      }

      const ok = window.confirm(
        `Inativar o dispositivo "${d.nome}"? Ele não será excluído e continuará no histórico e na exportação JSON.${extraMsg}`
      );
      if (!ok) return;
    }

    try {
      await alterarStatusDispositivo(d.id, !d.ativo);
      setAviso(d.ativo ? 'Dispositivo inativado.' : 'Dispositivo reativado.');
      await carregar();
    } catch (err) {
      setErro(err.message || 'Erro ao alterar status.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#545352] bg-[#2B2A29] p-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Smartphone className="h-5 w-5 text-[#14B8A6]" />
            <h1 className="text-xl font-semibold text-white">Dispositivos</h1>
          </div>
          <p className="text-xs text-[#B8B6B4]">
            Alvos físicos/virtuais Mobile e perfis Web (viewport/browser). APIs e credenciais ficam fora deste módulo.
          </p>
        </div>

        <button
          type="button"
          onClick={abrirNovo}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#3B82F6]"
        >
          <Plus className="h-4 w-4" />
          Novo Dispositivo
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#545352] bg-[#2B2A29] p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A3A19E]" />
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome, SO ou identificador..."
            className="w-full rounded-lg border border-[#545352] bg-[#1A1A1A] py-2 pl-9 pr-3 text-xs text-white placeholder-[#7A7876] focus:border-[#2563EB] focus:outline-none"
          />
        </div>

        <select
          value={filtroTipo}
          onChange={(e) => setFiltroTipo(e.target.value)}
          className="rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 text-xs text-white focus:border-[#2563EB] focus:outline-none"
        >
          <option value="">Tipo: Todos</option>
          {TIPOS.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>

        <select
          value={filtroPlataforma}
          onChange={(e) => setFiltroPlataforma(e.target.value)}
          className="rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 text-xs text-white focus:border-[#2563EB] focus:outline-none"
        >
          <option value="">Plataforma: Todas</option>
          {PLATAFORMAS.map((p) => (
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
              <th className="px-4 py-3 font-medium">Nome</th>
              <th className="px-4 py-3 font-medium">Tipo</th>
              <th className="px-4 py-3 font-medium">Plataforma</th>
              <th className="px-4 py-3 font-medium">SO / Identificador</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#545352]/60">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-[#B8B6B4]">
                  Carregando dispositivos...
                </td>
              </tr>
            ) : dispositivos.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-[#B8B6B4]">
                  Nenhum dispositivo encontrado com os filtros atuais.
                </td>
              </tr>
            ) : (
              dispositivos.map((d) => (
                <tr key={d.id} className="transition-colors hover:bg-[#454443]/40">
                  <td className="px-4 py-3 font-medium text-white">{d.nome}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-md bg-[#2E1065] px-2 py-0.5 text-[11px] font-medium text-[#C4B5FD]">
                      {d.tipo}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-[#D1CFCB]">{d.plataforma}</td>
                  <td className="px-4 py-3 text-[#D1CFCB]">
                    <div>{d.versaoSo || '—'}</div>
                    {d.identificador && (
                      <div className="font-mono text-[11px] text-[#B8B6B4]">{d.identificador}</div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        d.ativo ? 'bg-[#19322A] text-[#10B981]' : 'bg-[#381A21] text-[#E11D48]'
                      }`}
                    >
                      {d.ativo ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => abrirEditar(d)}
                        title="Editar"
                        className="rounded-md p-1.5 text-[#D1CFCB] hover:bg-[#545352] hover:text-white"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(d)}
                        title={d.ativo ? 'Inativar' : 'Reativar'}
                        className={`rounded-md p-1.5 ${
                          d.ativo ? 'text-[#E11D48] hover:bg-[#381A21]' : 'text-[#10B981] hover:bg-[#19322A]'
                        }`}
                      >
                        {d.ativo ? <Power className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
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
                {editingId ? 'Editar Dispositivo' : 'Novo Dispositivo'}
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
                    placeholder="Ex.: Galaxy M55, Pixel 8 API 35, Chrome 1366x768"
                    className="w-full rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 text-white placeholder-[#7A7876] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[#B8B6B4]">Tipo *</label>
                  <select
                    value={form.tipo}
                    onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                    className="w-full rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 text-white focus:border-[#2563EB] focus:outline-none"
                  >
                    {TIPOS.map((t) => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[#B8B6B4]">Plataforma *</label>
                  <select
                    value={form.plataforma}
                    onChange={(e) => setForm({ ...form, plataforma: e.target.value })}
                    className="w-full rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 text-white focus:border-[#2563EB] focus:outline-none"
                  >
                    {PLATAFORMAS.map((p) => (
                      <option key={p.value} value={p.value}>{p.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[#B8B6B4]">Versão do SO / Navegador</label>
                  <input
                    type="text"
                    value={form.versaoSo}
                    onChange={(e) => setForm({ ...form, versaoSo: e.target.value })}
                    placeholder="Ex.: Android 15, iOS 18, Chrome 131"
                    className="w-full rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 text-white placeholder-[#7A7876] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[#B8B6B4]">Identificador (Serial / UDID / AVD / Viewport)</label>
                  <input
                    type="text"
                    value={form.identificador}
                    onChange={(e) => setForm({ ...form, identificador: e.target.value })}
                    placeholder="Ex.: R58... ou 1366x768 (sem dados sensíveis)"
                    className="w-full rounded-lg border border-[#545352] bg-[#1A1A1A] px-3 py-2 font-mono text-white placeholder-[#7A7876] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <MarkdownEditor
                    label="Observações (Markdown)"
                    rows={4}
                    value={form.observacoesMd}
                    onChange={(val) => setForm({ ...form, observacoesMd: val })}
                    placeholder="Notas de tela, restrições ou observações (sem credenciais)..."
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
