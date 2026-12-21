import { Link } from "react-router-dom";

// Atalhos globais (regra 7): visíveis em qualquer rota.
export function Topbar() {
  return (
    <header className="flex items-center justify-end gap-2 border-b border-rail-line bg-rail px-6 py-3">
      <Link
        to="/testes/casos/novo"
        className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-white hover:bg-primary-hover"
      >
        + Cadastrar Caso de Teste
      </Link>
      <Link
        to="/anotacoes/daily/novo"
        className="rounded-md border border-rail-line px-3 py-1.5 text-sm font-medium text-neutral-200 hover:bg-white/5"
      >
        + Registro de Daily
      </Link>
    </header>
  );
}
