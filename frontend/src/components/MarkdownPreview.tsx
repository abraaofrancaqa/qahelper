import { useMemo } from "react";
import DOMPurify from "dompurify";
import { marked } from "marked";

// Links externos abrem em nova aba, sem acesso à janela de origem.
DOMPurify.addHook("afterSanitizeAttributes", (node) => {
  if (node.tagName === "A") {
    node.setAttribute("target", "_blank");
    node.setAttribute("rel", "noopener noreferrer");
  }
});

/** Renderiza Markdown como HTML sanitizado (a fonte da verdade continua sendo o Markdown). */
export function MarkdownPreview({ markdown }: { markdown: string }) {
  const html = useMemo(
    () =>
      DOMPurify.sanitize(marked.parse(markdown, { async: false, gfm: true, breaks: true }) as string, {
        USE_PROFILES: { html: true },
      }),
    [markdown],
  );

  if (!markdown.trim()) {
    return <p className="text-sm text-neutral-500">Sem descrição.</p>;
  }
  return <div className="md" dangerouslySetInnerHTML={{ __html: html }} />;
}
