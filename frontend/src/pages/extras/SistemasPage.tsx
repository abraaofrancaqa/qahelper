import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, Pencil, Plus, Power, RotateCcw, Search } from "lucide-react";
import { Badge, type TomBadge } from "../../components/Badge";
import { useDebounce } from "../../hooks/useDebounce";
import { listarSistemas, reativarSistema } from "../../services/sistemasApi";
import { rotuloDoTipo, TIPOS, type Sistema, type StatusFiltro, type TipoAplicacao } from "../../types/sistema";
import { mensagemDe } from "../../utils/erros";
import { InativarSistemaModal } from "./InativarSistemaModal";
import { SistemaFormModal } from "./SistemaFormModal";

const TOM_TIPO: Record<TipoAplicacao, TomBadge> = {
  WEB: "teal",
  MOBILE: "violet",
  API: "primary",
  DESKTOP: "neutral",
  INTEGRACAO: "neutral",
};

const entrada = "rounded-md border border-line bg-base px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500";
const botaoIcone = "inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-neutral-300 hover:bg-white/10 hover:text-white";

interface Aviso {
  tom: "ok" | "erro";
  texto: string;
}

export function SistemasPage() {
  const [busca, setBusca] = useState("");
  const buscaDebounced = useDebounce(busca, 300);
  const [tipo, setTipo] = useState<TipoAplicacao | "">("");
  const [status, setStatus] = useState<StatusFiltro>("ativos");

  const [sistemas, setSistemas] = useState<Sistema[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [recarregar, setRecarregar] = useState(0);

  const [form, setForm] = useState<{ sistema: Sistema | null } | null>(null);
  const [inativando, setInativando] = useState<Sistema | null>(null);
  const [aviso, setAviso] = useState<Aviso | null>(null);

  useEffect(() => {
    let cancelado = false;
    setCarregando(true);
    listarSistemas({ busca: buscaDebounced, tipo, status })
      .then((dados) => {
        if (cancelado) return;
        setSistemas(dados);
        setErro(null);
      })
      .catch((e) => !cancelado && setErro(mensagemDe(e)))
      .finally(() => !cancelado && setCarregando(false));
    return () => {
      cancelado = true;
    };
  }, [buscaDebounced, tipo, status, recarregar]);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 4000);
    return () => clearTimeout(t);
  }, [aviso]);

  const atualizarLista = () => setRecarregar((n) => n + 1);

  async function reativar(s: Sistema) {
    try {
      await reativarSistema(s.id);
      setAviso({ tom: "ok", texto: `${s.nome} reativado.` });
      atualizarLista();
    } catch (e) {
      setAviso({ tom: "erro", texto: mensagemDe(e) });
    }
  }

  return (
    <section>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-neutral-500">Extras</p>
          <h1 className="mt-1 text-xl font-semibold text-white">Sistemas</h1>
          <p className="mt-1 text-sm text-neutral-400">Aplicações e produtos sob gestão de QA.</p>
        </div>
        <button
          type="button"
          onClick={() => setForm({ sistema: null })}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-white hover:bg-primary-hover"
        >
          <Plus className="h-4 w-4" /> Cadastrar sistema
        </button>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-neutral-500" />
          <input
            className={`${entrada} w-64 pl-9`}
            placeholder="Buscar por nome ou sigla"
            aria-label="Buscar por nome ou sigla"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        <select className={entrada} aria-label="Filtrar por tipo" value={tipo} onChange={(e) => setTipo(e.target.value as TipoAplicacao | "")}>
          <option value="">Todos os tipos</option>
          {TIPOS.map((t) => (
            <option key={t.valor} value={t.valor}>
              {t.rotulo}
            </option>
          ))}
        </select>
        <select className={entrada} aria-label="Filtrar por status" value={status} onChange={(e) => setStatus(e.target.value as StatusFiltro)}>
          <option value="ativos">Ativos</option>
          <option value="inativos">Inativos</option>
          <option value="todos">Todos</option>
        </select>
      </div>

      {aviso && (
        <p
          role="status"
          className={`mt-4 rounded-md border px-3 py-2 text-sm ${
            aviso.tom === "ok" ? "border-ok/30 bg-ok/10 text-ok" : "border-danger/30 bg-danger/10 text-rose-300"
          }`}
        >
          {aviso.texto}
        </p>
      )}

      <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-surface">
        <table className="w-full min-w-[48rem] text-left text-sm">
          <thead className="text-xs text-neutral-400">
            <tr>
              <th className="px-4 py-3 font-medium">Nome</th>
              <th className="px-4 py-3 font-medium">Sigla</th>
              <th className="px-4 py-3 font-medium">Tipo</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Atalhos</th>
              <th className="px-4 py-3 text-right font-medium">Ações</th>
            </tr>
          </thead>
          <tbody>
            {erro && (
              <tr>
                <td colSpan={6} className="border-t border-line px-4 py-6 text-center text-rose-300">
                  {erro}{" "}
                  <button type="button" onClick={atualizarLista} className="underline">
                    Tentar novamente
                  </button>
                </td>
              </tr>
            )}

            {!erro && carregando && sistemas.length === 0 && (
              <tr>
                <td colSpan={6} className="border-t border-line px-4 py-6 text-center text-neutral-500">
                  Carregando…
                </td>
              </tr>
            )}

            {!erro && !carregando && sistemas.length === 0 && (
              <tr>
                <td colSpan={6} className="border-t border-line px-4 py-8 text-center text-neutral-400">
                  Nenhum sistema encontrado. Ajuste os filtros ou cadastre o primeiro sistema.
                </td>
              </tr>
            )}

            {!erro &&
              sistemas.map((s) => (
                <tr key={s.id} className="border-t border-line align-middle">
                  <td className={`px-4 py-3 ${s.ativo ? "text-white" : "text-neutral-500"}`}>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{s.nome}</span>
                      {s.repositorioUrl && (
                        <a
                          href={s.repositorioUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Abrir repositório"
                          aria-label={`Abrir repositório de ${s.nome}`}
                          className="text-neutral-500 hover:text-neutral-200"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-neutral-300">{s.sigla}</td>
                  <td className="px-4 py-3">
                    <Badge tom={TOM_TIPO[s.tipoAplicacao]}>{rotuloDoTipo(s.tipoAplicacao)}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tom={s.ativo ? "ok" : "danger"}>{s.ativo ? "Ativo" : "Inativo"}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-blue-300">
                      <Link className="hover:underline" to={`/extras/ambientes?sistema=${s.id}`}>Ambientes</Link>
                      <Link className="hover:underline" to={`/extras/versoes?sistema=${s.id}`}>Versões</Link>
                      <Link className="hover:underline" to={`/integracoes/apis?sistema=${s.id}`}>APIs</Link>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button type="button" className={botaoIcone} onClick={() => setForm({ sistema: s })}>
                        <Pencil className="h-3.5 w-3.5" /> Editar
                      </button>
                      {s.ativo ? (
                        <button type="button" className={botaoIcone} onClick={() => setInativando(s)}>
                          <Power className="h-3.5 w-3.5" /> Inativar
                        </button>
                      ) : (
                        <button type="button" className={botaoIcone} onClick={() => reativar(s)}>
                          <RotateCcw className="h-3.5 w-3.5" /> Reativar
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {form && (
        <SistemaFormModal
          sistema={form.sistema}
          onFechar={() => setForm(null)}
          onSalvo={(s, criado) => {
            setForm(null);
            setAviso({ tom: "ok", texto: criado ? `${s.nome} cadastrado.` : `${s.nome} atualizado.` });
            atualizarLista();
          }}
        />
      )}

      {inativando && (
        <InativarSistemaModal
          sistema={inativando}
          onFechar={() => setInativando(null)}
          onInativado={(s) => {
            setInativando(null);
            setAviso({ tom: "ok", texto: `${s.nome} inativado.` });
            atualizarLista();
          }}
        />
      )}
    </section>
  );
}
