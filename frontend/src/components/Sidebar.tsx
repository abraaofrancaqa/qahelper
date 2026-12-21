import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { ChevronDown, ChevronsDownUp, ChevronsUpDown } from "lucide-react";
import { MODULOS } from "../routes/modules";

const CHAVE = "qahelper.sidebar.fechados";

function lerFechados(): string[] {
  try {
    const raw = localStorage.getItem(CHAVE);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function Sidebar() {
  const { pathname } = useLocation();
  const [fechados, setFechados] = useState<string[]>(lerFechados);

  useEffect(() => {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(fechados));
    } catch {
      /* armazenamento indisponível: segue sem persistir */
    }
  }, [fechados]);

  // Ao navegar para uma rota, garante que o grupo dela esteja aberto.
  useEffect(() => {
    const atual = MODULOS.find((m) => pathname === m.path || pathname.startsWith(m.path + "/"));
    if (atual) setFechados((f) => (f.includes(atual.path) ? f.filter((p) => p !== atual.path) : f));
  }, [pathname]);

  const todosFechados = MODULOS.every((m) => fechados.includes(m.path));

  const alternar = (path: string) =>
    setFechados((f) => (f.includes(path) ? f.filter((p) => p !== path) : [...f, path]));

  const alternarTodos = () => setFechados(todosFechados ? [] : MODULOS.map((m) => m.path));

  const rotuloTodos = todosFechados ? "Expandir todos os módulos" : "Recolher todos os módulos";

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-rail-line bg-rail md:flex">
      <div className="flex items-center justify-between px-5 py-4">
        <span className="text-lg font-semibold text-white">QAHelper</span>
        <button
          type="button"
          onClick={alternarTodos}
          title={rotuloTodos}
          aria-label={rotuloTodos}
          className="rounded-md p-1.5 text-neutral-400 transition-colors hover:bg-white/5 hover:text-neutral-200"
        >
          {todosFechados ? <ChevronsUpDown className="h-4 w-4" /> : <ChevronsDownUp className="h-4 w-4" />}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-6" aria-label="Módulos">
        {MODULOS.map((m) => {
          const aberto = !fechados.includes(m.path);
          const listaId = `grupo-${m.path.slice(1)}`;
          return (
            <section key={m.path} className="mb-3">
              <button
                type="button"
                onClick={() => alternar(m.path)}
                aria-expanded={aberto}
                aria-controls={listaId}
                className="flex w-full items-center justify-between rounded-md px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-500 transition-colors hover:text-neutral-300"
              >
                <span>{m.titulo}</span>
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${aberto ? "" : "-rotate-90"}`} />
              </button>

              {aberto && (
                <ul id={listaId} className="mt-1 space-y-1">
                  {m.itens.map(({ slug, titulo, icon: Icone }) => (
                    <li key={slug}>
                      <NavLink
                        to={`${m.path}/${slug}`}
                        title={titulo}
                        className={({ isActive }) =>
                          `flex items-center gap-3 rounded-lg border px-3 py-2 text-sm transition-colors ${
                            isActive
                              ? "border-primary/70 bg-primary/15 text-white"
                              : "border-transparent text-neutral-400 hover:bg-white/5 hover:text-neutral-200"
                          }`
                        }
                      >
                        <Icone className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="truncate">{titulo}</span>
                      </NavLink>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </nav>
    </aside>
  );
}
