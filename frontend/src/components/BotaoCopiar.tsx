import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";

interface Props {
  obterTexto: () => string;
  rotulo?: string;
  className?: string;
}

/** Copia para a área de transferência e mostra confirmação visual por 2 segundos. */
export function BotaoCopiar({ obterTexto, rotulo = "Copiar", className = "" }: Props) {
  const [estado, setEstado] = useState<"parado" | "copiado" | "erro">("parado");

  useEffect(() => {
    if (estado === "parado") return;
    const t = setTimeout(() => setEstado("parado"), 2000);
    return () => clearTimeout(t);
  }, [estado]);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(obterTexto());
      setEstado("copiado");
    } catch {
      setEstado("erro");
    }
  }

  const texto = estado === "copiado" ? "Copiado!" : estado === "erro" ? "Não foi possível copiar" : rotulo;
  const cor =
    estado === "copiado" ? "text-ok" : estado === "erro" ? "text-rose-300" : "text-neutral-300 hover:text-white";

  return (
    <button
      type="button"
      onClick={copiar}
      aria-live="polite"
      className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs hover:bg-white/10 ${cor} ${className}`}
    >
      {estado === "copiado" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      {texto}
    </button>
  );
}
