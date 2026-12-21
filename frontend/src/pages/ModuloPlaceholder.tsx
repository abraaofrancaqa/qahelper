import { useLocation } from "react-router-dom";
import { MODULOS } from "../routes/modules";

export function ModuloPlaceholder() {
  const { pathname } = useLocation();
  const modulo = MODULOS.find((m) => pathname === m.path || pathname.startsWith(m.path + "/"));
  const slug = modulo ? pathname.slice(modulo.path.length).replace(/^\//, "").split("/")[0] : "";
  const item = modulo?.itens.find((i) => i.slug === slug);

  return (
    <section className="max-w-2xl">
      <p className="text-sm text-neutral-500">{modulo?.titulo}</p>
      <h1 className="mt-1 text-xl font-semibold text-white">{item?.titulo ?? modulo?.titulo ?? "QAHelper"}</h1>
      <p className="mt-2 text-sm text-neutral-400">Esta tela ainda não foi implementada.</p>
    </section>
  );
}
