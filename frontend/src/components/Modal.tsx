import { useEffect, useId, type ReactNode } from "react";
import { X } from "lucide-react";

interface Props {
  titulo: string;
  onFechar: () => void;
  children: ReactNode;
  largura?: "md" | "lg";
}

export function Modal({ titulo, onFechar, children, largura = "md" }: Props) {
  const tituloId = useId();

  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") onFechar();
    };
    document.addEventListener("keydown", aoTeclar);
    return () => document.removeEventListener("keydown", aoTeclar);
  }, [onFechar]);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 sm:p-8">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        className={`w-full ${largura === "lg" ? "max-w-2xl" : "max-w-lg"} rounded-xl border border-line bg-surface shadow-xl`}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 id={tituloId} className="text-base font-semibold text-white">
            {titulo}
          </h2>
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar"
            className="rounded-md p-1 text-neutral-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
