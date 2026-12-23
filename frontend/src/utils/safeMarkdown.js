export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function markdownToSafeHtml(md = '') {
  const escaped = escapeHtml(md);
  const lines = escaped.split('\n');
  const html = [];
  let inCode = false;
  let inList = false;

  for (const rawLine of lines) {
    const line = rawLine;

    if (line.trim().startsWith('```')) {
      if (inList) {
        html.push('</ul>');
        inList = false;
      }
      inCode = !inCode;
      html.push(
        inCode
          ? '<pre class="overflow-x-auto rounded bg-[#1A1A1A] p-3 text-[11px]"><code>'
          : '</code></pre>'
      );
      continue;
    }

    if (inCode) {
      html.push(`${line}\n`);
      continue;
    }

    const trimmed = line.trim();
    if (!trimmed) {
      if (inList) {
        html.push('</ul>');
        inList = false;
      }
      continue;
    }

    if (trimmed.startsWith('### ')) {
      if (inList) {
        html.push('</ul>');
        inList = false;
      }
      html.push(`<h3 class="mb-1 mt-2 text-sm font-semibold text-white">${trimmed.slice(4)}</h3>`);
      continue;
    }
    if (trimmed.startsWith('## ')) {
      if (inList) {
        html.push('</ul>');
        inList = false;
      }
      html.push(`<h2 class="mb-1 mt-3 text-base font-semibold text-white">${trimmed.slice(3)}</h2>`);
      continue;
    }
    if (trimmed.startsWith('# ')) {
      if (inList) {
        html.push('</ul>');
        inList = false;
      }
      html.push(`<h1 class="mb-1 mt-3 text-lg font-semibold text-white">${trimmed.slice(2)}</h1>`);
      continue;
    }

    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      if (!inList) {
        html.push('<ul class="list-disc space-y-1 pl-5">');
        inList = true;
      }
      const item = trimmed
        .slice(2)
        .replace(/\*\*(.+?)\*\*/g, '<strong class="text-white">$1</strong>')
        .replace(
          /`([^`]+)`/g,
          '<code class="rounded bg-[#1A1A1A] px-1 py-0.5 text-[#2DD4BF]">$1</code>'
        );
      html.push(`<li>${item}</li>`);
      continue;
    }

    if (inList) {
      html.push('</ul>');
      inList = false;
    }

    const formatted = trimmed
      .replace(/\*\*(.+?)\*\*/g, '<strong class="text-white">$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(
        /`([^`]+)`/g,
        '<code class="rounded bg-[#1A1A1A] px-1 py-0.5 text-[#2DD4BF]">$1</code>'
      );

    html.push(`<p class="mb-2 leading-relaxed">${formatted}</p>`);
  }

  if (inList) html.push('</ul>');
  if (inCode) html.push('</code></pre>');

  return html.join('');
}

export const renderSafeMarkdown = markdownToSafeHtml;