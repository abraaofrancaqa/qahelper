import React from 'react';
import {
  ChevronDown,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
} from 'lucide-react';
import { MODULES } from '../data/navigation';

export default function Sidebar({
  collapsed,
  onToggleCollapse,
  expandedModules,
  onToggleModule,
  onExpandAll,
  onCollapseAll,
  activeRoute,
  onSelectRoute,
}) {
  return (
    <aside
      className={`fixed left-0 top-0 z-30 flex h-screen flex-col border-r border-[#545352] bg-[#2B2A29] transition-all duration-300 ${
        collapsed ? 'w-[72px]' : 'w-[280px]'
      }`}
    >
      {/* Logo / Topo */}
      <div
        className={`flex h-16 shrink-0 items-center border-b border-[#545352] ${
          collapsed ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        {!collapsed && (
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2563EB] text-white shadow-sm">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="truncate">
              <p className="text-sm font-semibold tracking-tight text-white">QA Helper</p>
              <p className="text-[11px] text-[#B8B6B4]">Ciclo de Vida de QA</p>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={onToggleCollapse}
          title={collapsed ? 'Expandir barra lateral' : 'Recolher barra lateral'}
          className={`flex items-center justify-center rounded-md text-[#D1CFCB] transition-colors hover:bg-[#454443] hover:text-white ${
            collapsed ? 'h-9 w-9 bg-[#1A1A1A]/40' : 'p-1.5'
          }`}
        >
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>
      </div>

      {/* Controles Expandir / Recolher todos */}
      {!collapsed && (
        <div className="flex items-center gap-1.5 border-b border-[#545352]/70 px-3 py-2">
          <button
            type="button"
            onClick={onExpandAll}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-[#545352] bg-[#1A1A1A]/60 px-2 py-1 text-[11px] font-medium text-[#D1CFCB] transition-colors hover:bg-[#454443] hover:text-white"
          >
            <ChevronsUpDown className="h-3.5 w-3.5" />
            Expandir todos
          </button>
          <button
            type="button"
            onClick={onCollapseAll}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-[#545352] bg-[#1A1A1A]/60 px-2 py-1 text-[11px] font-medium text-[#D1CFCB] transition-colors hover:bg-[#454443] hover:text-white"
          >
            <ChevronsDownUp className="h-3.5 w-3.5" />
            Recolher todos
          </button>
        </div>
      )}

      {/* Lista de Módulos */}
      <nav className="flex-1 overflow-y-auto px-2 py-3">
        <div className="space-y-1">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            const isExpanded = Boolean(expandedModules[mod.id]);
            const hasActiveChild = mod.items.some((item) => item.id === activeRoute.itemId);

            return (
              <div key={mod.id}>
                <button
                  type="button"
                  title={collapsed ? mod.label : undefined}
                  onClick={() => {
                    if (collapsed) {
                      onSelectRoute(mod, mod.items[0]);
                    } else {
                      onToggleModule(mod.id);
                    }
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                    hasActiveChild
                      ? 'bg-[#454443] text-white'
                      : 'text-[#D1CFCB] hover:bg-[#454443]/60 hover:text-white'
                  } ${collapsed ? 'justify-center' : 'justify-between'}`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        hasActiveChild ? 'text-[#2DD4BF]' : 'text-[#A3A19E]'
                      }`}
                    />
                    {!collapsed && <span className="truncate">{mod.label}</span>}
                  </div>
                  {!collapsed &&
                    (isExpanded ? (
                      <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#A3A19E]" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#A3A19E]" />
                    ))}
                </button>

                {!collapsed && isExpanded && (
                  <div className="ml-5 mt-1 space-y-0.5 border-l border-[#545352] pl-2.5">
                    {mod.items.map((item) => {
                      const isActive = activeRoute.itemId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onSelectRoute(mod, item)}
                          className={`block w-full truncate rounded-md px-2.5 py-1.5 text-left text-xs transition-colors ${
                            isActive
                              ? 'bg-[#2563EB]/20 font-medium text-[#3B82F6]'
                              : 'text-[#B8B6B4] hover:bg-[#454443]/50 hover:text-white'
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </nav>
    </aside>
  );
}
