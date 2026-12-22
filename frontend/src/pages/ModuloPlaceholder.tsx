import type { ComponentType } from "react";
import { useLocation } from "react-router-dom";
import { MODULOS } from "../routes/modules";

/**
 * Telas conhecidas, por caminho. Se o arquivo da tela existir no projeto, ela é exibida aqui;
 * se não existir (módulo ainda não instalado), o placeholder é mostrado. Assim, uma tela nova aparece
 * assim que seus arquivos entram no projeto, sem precisar editar o AppRoutes.
 * Para registrar outra tela: acrescente uma linha em TELAS.
 */
const paginas = import.meta.glob("./**/*Page.tsx", { eager: true }) as Record<string, Record<string, unknown>>;

const TELAS: { prefixo: string; arquivo: string; exporta: string }[] = [
  { prefixo: "/extras/sistemas", arquivo: "./extras/SistemasPage.tsx", exporta: "SistemasPage" },
  { prefixo: "/extras/versoes", arquivo: "./extras/VersoesPage.tsx", exporta: "VersoesPage" },
  { prefixo: "/extras/membros", arquivo: "./extras/MembrosPage.tsx", exporta: "MembrosPage" },
  { prefixo: "/extras/ambientes", arquivo: "./extras/AmbientesPage.tsx", exporta: "AmbientesPage" },
  { prefixo: "/extras/dispositivos", arquivo: "./extras/DispositivosPage.tsx", exporta: "DispositivosPage" },
  { prefixo: "/anotacoes/avulsas", arquivo: "./anotacoes/AnotacoesAvulsasPage.tsx", exporta: "AnotacoesAvulsasPage" },
  { prefixo: "/anotacoes/daily", arquivo: "./anotacoes/DailyPage.tsx", exporta: "DailyPage" },
  { prefixo: "/atividades/minhas", arquivo: "./atividades/MinhasAtividadesPage.tsx", exporta: "MinhasAtividadesPage" },
  { prefixo: "/atividades/pontos-de-atencao", arquivo: "./atividades/PontosAtencaoPage.tsx", exporta: "PontosAtencaoPage" },
];

function resolver(pathname: string): ComponentType | null {
  for (const t of TELAS) {
    if (pathname === t.prefixo || pathname.startsWith(t.prefixo + "/")) {
      const componente = paginas[t.arquivo]?.[t.exporta];
      if (typeof componente === "function") return componente as ComponentType;
    }
  }
  return null;
}

export function ModuloPlaceholder() {
  const { pathname } = useLocation();

  const Pagina = resolver(pathname);
  if (Pagina) return <Pagina />;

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
