import { useState, type KeyboardEvent } from "react";
import { X } from "lucide-react";

const PADRAO = /^[\p{L}\p{N}][\p{L}\p{N}_.-]{0,29}$/u;
export const MAX_TAGS = 20;

/** Normaliza como o servidor: minúsculas, sem "#", ou null se inválida. */
export function normalizarTag(texto: string): string | null {
  const t = texto.trim().toLowerCase().replace(/^#/, "");
  return PADRAO.test(t) ? t : null;
}

interface Props {
  id: string;
  valor: string[];
  onChange: (tags: string[]) => void;
  erro?: string;
}

/** Campo de tags: Enter ou vírgula adicionam; Backspace em campo vazio remove a última. */
export function TagsInput({ id, valor, onChange, erro }: Props) {
  const [texto, setTexto] = useState("");
  const [aviso, setAviso] = useState<string | null>(null);

  function adicionar(bruto: string) {
    const limpo = bruto.trim();
    if (!limpo) return;
    const tag = normalizarTag(limpo);
    if (!tag) {
      setAviso("Use letras, números, ponto, hífen ou _ (até 30 caracteres).");
      return;
    }
    if (valor.length >= MAX_TAGS && !valor.includes(tag)) {
      setAviso(`Use no máximo ${MAX_TAGS} tags.`);
      return;
    }
    setAviso(null);
    if (!valor.includes(tag)) onChange([...valor, tag]);
    setTexto("");
  }

  function aoTeclar(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      adicionar(texto);
    } else if (e.key === "Backspace" && texto === "" && valor.length > 0) {
      onChange(valor.slice(0, -1));
    }
  }

  const mensagem = erro ?? aviso;

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-neutral-200">
        Tags
      </label>
      <div className="flex flex-wrap items-center gap-1.5 rounded-md border border-line bg-base px-2 py-1.5">
        {valor.map((t) => (
          <span key={t} className="inline-flex items-center gap-1 rounded-full border border-teal/30 bg-teal/15 px-2 py-0.5 text-xs text-teal">
            #{t}
            <button
              type="button"
              aria-label={`Remover tag ${t}`}
              onClick={() => onChange(valor.filter((x) => x !== t))}
              className="rounded-full hover:text-white"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        <input
          id={id}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={aoTeclar}
          onBlur={() => adicionar(texto)}
          placeholder={valor.length === 0 ? "pix, appium, regressao" : ""}
          className="min-w-[8rem] flex-1 bg-transparent px-1 py-0.5 text-sm text-neutral-100 outline-none placeholder:text-neutral-500"
        />
      </div>
      {mensagem ? (
        <span role="alert" className="mt-1 block text-xs text-rose-400">
          {mensagem}
        </span>
      ) : (
        <span className="mt-1 block text-xs text-neutral-500">Enter ou vírgula para adicionar.</span>
      )}
    </div>
  );
}
