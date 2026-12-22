import React from 'react';
import { Activity, Layers } from 'lucide-react';

export default function ModulePlaceholder({ activeRoute, backendStatus }) {
  const isUp = backendStatus === 'UP';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#545352] bg-[#2B2A29] p-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-[#2DD4BF]" />
            <h1 className="text-xl font-semibold text-white">{activeRoute.itemLabel}</h1>
          </div>
          <p className="text-sm text-[#B8B6B4]">
            Módulo <span className="text-[#F5F5F5]">{activeRoute.moduleLabel}</span> pronto para
            receber a implementação incremental.
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
            isUp
              ? 'bg-[#10B981]/15 text-[#10B981]'
              : 'bg-[#E11D48]/15 text-[#E11D48]'
          }`}
        >
          <Activity className="h-3.5 w-3.5" />
          API: {isUp ? 'Online (UP)' : backendStatus}
        </span>
      </div>

      <div className="rounded-xl border border-dashed border-[#545352] bg-[#2B2A29]/50 p-10 text-center">
        <p className="text-sm text-[#D1CFCB]">
          Base do projeto carregada com sucesso. Envie a especificação da próxima feature para
          acoplar os novos arquivos diretamente nesta rota.
        </p>
      </div>
    </div>
  );
}
