import { useState } from "react";
import { MarkdownPreview } from "./MarkdownPreview";

interface Props {
  id: string;
  rotulo: string;
  valor: string;
  onChange: (valor: string) => void;
  erro?: string;
  placeholder?: string;
  maxLength?: number;
}

/** Textarea em Markdown com aba de prévia (HTML sanitizado). */
export function MarkdownEditor({ id, rotulo, valor, onChange, erro, placeholder, maxLength = 20000 }: Props) {
  const [aba, setAba] = useState<"escrever" | "previa">("escrever");
  const abaClasse = (ativa: boolean) =>
    `rounded-md px-3 py-1 text-xs font-medium ${ativa ? "bg-white/10 text-white" : "text-neutral-400 hover:text-neutral-200"}`;

  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-medium text-neutral-200">
          {rotulo}
        </label>
        <div className="flex gap-1" role="tablist" aria-label="Modo de edição">
          <button type="button" role="tab" aria-selected={aba === "escrever"} className={abaClasse(aba === "escrever")} onClick={() => setAba("escrever")}>
            Escrever
          </button>
          <button type="button" role="tab" aria-selected={aba === "previa"} className={abaClasse(aba === "previa")} onClick={() => setAba("previa")}>
            Prévia
          </button>
        </div>
      </div>
      {aba === "escrever" ? (
        <textarea
          id={id}
          className="min-h-36 w-full rounded-md border border-line bg-base px-3 py-2 font-mono text-sm text-neutral-100 placeholder:text-neutral-500"
          value={valor}
          maxLength={maxLength}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <div className="min-h-36 rounded-md border border-line bg-base px-3 py-2">
          <MarkdownPreview markdown={valor} />
        </div>
      )}
      {erro && (
        <span role="alert" className="mt-1 block text-xs text-rose-400">
          {erro}
        </span>
      )}
    </div>
  );
}
