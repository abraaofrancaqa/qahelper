import React, { useState } from 'react';
import { Bold, Code, Eye, List, Redo2, Undo2 } from 'lucide-react';
import { markdownToSafeHtml } from '../utils/safeMarkdown';

export default function MarkdownEditor({
  label = 'Descrição',
  value = '',
  onChange,
  rows = 5,
  placeholder = 'Escreva em Markdown...',
}) {
  const [preview, setPreview] = useState(false);
  const [history, setHistory] = useState([]);
  const [redoStack, setRedoStack] = useState([]);

  const updateValue = (nextValue) => {
    setHistory((prev) => [...prev.slice(-29), value]);
    setRedoStack([]);
    onChange?.(nextValue);
  };

  const handleUndo = () => {
    if (!history.length) return;
    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [value, ...prev]);
    onChange?.(previous);
  };

  const handleRedo = () => {
    if (!redoStack.length) return;
    const next = redoStack[0];
    setRedoStack((prev) => prev.slice(1));
    setHistory((prev) => [...prev, value]);
    onChange?.(next);
  };

  const applySnippet = (prefix, suffix = '') => {
    const base = value || '';
    const next = base ? `${base}\n${prefix}texto${suffix}` : `${prefix}texto${suffix}`;
    updateValue(next);
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs text-[#B8B6B4]">{label}</label>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => applySnippet('**', '**')}
            title="Negrito"
            className="rounded border border-[#545352] bg-[#1A1A1A] p-1 text-[#D1CFCB] hover:bg-[#454443]"
          >
            <Bold className="h-3.5 w-3.5"/>
          </button>
          <button
            type="button"
            onClick={() => applySnippet('- ')}
            title="Lista"
            className="rounded border border-[#545352] bg-[#1A1A1A] p-1 text-[#D1CFCB] hover:bg-[#454443]"
          >
            <List className="h-3.5 w-3.5"/>
          </button>
          <button
            type="button"
            onClick={() => applySnippet('`', '`')}
            title="Código"
            className="rounded border border-[#545352] bg-[#1A1A1A] p-1 text-[#D1CFCB] hover:bg-[#454443]"
          >
            <Code className="h-3.5 w-3.5"/>
          </button>
          <button
            type="button"
            onClick={handleUndo}
            disabled={!history.length}
            title="Desfazer"
            className="rounded border border-[#545352] bg-[#1A1A1A] p-1 text-[#D1CFCB] hover:bg-[#454443] disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5"/>
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={!redoStack.length}
            title="Refazer"
            className="rounded border border-[#545352] bg-[#1A1A1A] p-1 text-[#D1CFCB] hover:bg-[#454443] disabled:opacity-40"
          >
            <Redo2 className="h-3.5 w-3.5"/>
          </button>
          <button
            type="button"
            onClick={() => setPreview((prev) => !prev)}
            className={`ml-1 inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] ${
              preview
                ? 'border-[#2563EB] bg-[#2563EB]/20 text-[#93C5FD]'
                : 'border-[#545352] bg-[#1A1A1A] text-[#D1CFCB] hover:bg-[#454443]'
            }`}
          >
            <Eye className="h-3.5 w-3.5"/>
            {preview ? 'Editar' : 'Prévia'}
          </button>
        </div>
      </div>

      {preview ? (
        <div
          className="min-h-[120px] rounded-lg border border-[#545352] bg-[#1A1A1A] p-3 text-xs text-[#F5F5F5]"
          dangerouslySetInnerHTML={{ __html: markdownToSafeHtml(value) }}
        />
      ) : (
        <textarea
          rows={rows}
          value={value}
          onChange={(e) => updateValue(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-lg border border-[#545352] bg-[#1A1A1A] p-3 font-mono text-xs text-white placeholder-[#7A7876] focus:border-[#2563EB] focus:outline-none"
        />
      )}
    </div>
  );
}
