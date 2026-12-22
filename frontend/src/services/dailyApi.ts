import type { Membro } from "../types/membro";
import type { Daily, DailyPayload, DailyResumo } from "../types/daily";
import { api } from "./api";

export interface FiltrosDaily {
  busca: string;
  sistemaId: string;
}

export function listarDailies({ busca, sistemaId }: FiltrosDaily) {
  const params = new URLSearchParams();
  if (busca.trim()) params.set("busca", busca.trim());
  if (sistemaId) params.set("sistemaId", sistemaId);
  return api<DailyResumo[]>(`/registros-daily?${params.toString()}`);
}

export const obterDaily = (id: string) => api<Daily>(`/registros-daily/${id}`);

export const criarDaily = (dados: DailyPayload) =>
  api<Daily>("/registros-daily", { method: "POST", body: JSON.stringify(dados) });

export const atualizarDaily = (id: string, dados: DailyPayload) =>
  api<Daily>(`/registros-daily/${id}`, { method: "PUT", body: JSON.stringify(dados) });

export const excluirDaily = (id: string) => api<void>(`/registros-daily/${id}`, { method: "DELETE" });

/** Membros ativos por id crescente: a ordem usada no pré-preenchimento da daily. */
export const listarMembrosAtivosPorId = () => api<Membro[]>("/membros?status=ativos&ordem=id");
