import React from 'react';
import { ChevronRight, Plus, Search } from 'lucide-react';

export default function TopHeader({
  collapsed,
  activeRoute,
  filters,
  onFilterChange,
  searchQuery,
  onSearchChange,
  onQuickAction,
}) {
  return (
    <header
      className={`fixed right-0 top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[#545352] bg-[#1A1A1A]/95 px-6 backdrop-blur transition-all duration-300 ${
        collapsed ? 'left-[72px]' : 'left-[280px]'
      }`}
    >
      {/* Breadcrumb */}
      <div className="flex min-w-0 items-center gap-1.5 text-xs">
        <span className="truncate text-[#A3A19E]">{activeRoute.moduleLabel}</span>
        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#5C5A58]" />
        <span className="truncate font-semibold text-white">{activeRoute.itemLabel}</span>
      </div>

      {/* Filtros Globais + Busca + Atalhos */}
      <div className="flex shrink-0 items-center gap-2.5">
        <select
          aria-label="Filtrar por sistema"
          value={filters.sistema_id}
          onChange={(e) => onFilterChange('sistema_id', e.target.value)}
          className="rounded-md border border-[#545352] bg-[#2B2A29] px-2.5 py-1.5 text-xs text-[#F5F5F5] focus:border-[#2563EB] focus:outline-none"
        >
          <option value="all">Sistema: Todos</option>
        </select>

        <select
          aria-label="Filtrar por versão"
          value={filters.versao_id}
          onChange={(e) => onFilterChange('versao_id', e.target.value)}
          className="rounded-md border border-[#545352] bg-[#2B2A29] px-2.5 py-1.5 text-xs text-[#F5F5F5] focus:border-[#2563EB] focus:outline-none"
        >
          <option value="all">Versão: Todas</option>
        </select>

        <select
          aria-label="Filtrar por ambiente"
          value={filters.ambiente_id}
          onChange={(e) => onFilterChange('ambiente_id', e.target.value)}
          className="rounded-md border border-[#545352] bg-[#2B2A29] px-2.5 py-1.5 text-xs text-[#F5F5F5] focus:border-[#2563EB] focus:outline-none"
        >
          <option value="all">Ambiente: Todos</option>
        </select>

        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A3A19E]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Busca rápida..."
            className="w-40 rounded-md border border-[#545352] bg-[#2B2A29] py-1.5 pl-8 pr-2.5 text-xs text-white placeholder-[#8A8885] focus:border-[#2563EB] focus:outline-none lg:w-52"
          />
        </div>

        <button
          type="button"
          onClick={() => onQuickAction('casos-testes')}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#3B82F6]"
        >
          <Plus className="h-3.5 w-3.5" />
          Caso de Teste
        </button>

        <button
          type="button"
          onClick={() => onQuickAction('registros-daily')}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#14B8A6]/60 bg-[#14B8A6]/15 px-3 py-1.5 text-xs font-medium text-[#2DD4BF] transition-colors hover:bg-[#14B8A6]/25"
        >
          <Plus className="h-3.5 w-3.5" />
          Registro de Daily
        </button>
      </div>
    </header>
  );
}
