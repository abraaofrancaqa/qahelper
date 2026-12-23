function escapeHtml(raw) {
  return raw
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function renderSafeMarkdown(md) {
  if (!md || !md.trim()) return '';
  let html = escapeHtml(md);

  // Negrito e itálico
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
  // Código inline
  html = html.replace(/`([^`]+)`/g, '<code class="rounded bg-[#1A1A1A] px-1 py-0.5 text-[#2DD4BF]">$1</code>');
  // Listas simples
  const lines = html.split('\n').map((line) => {
    if (line.trim().startsWith('- ')) {
      return `<li class="ml-4 list-disc">${line.trim().slice(2)}</li>`;
    }
    return line;
  });
  return lines.join('<br />');
}
