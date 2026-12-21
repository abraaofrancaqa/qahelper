import type { Membro, MembroDependencias, MembroPayload, PapelMembro, StatusMembroFiltro } from "../types/membro";
import { api } from "./api";

export interface FiltrosMembros {
  busca: string;
  papel: PapelMembro | "";
  status: StatusMembroFiltro;
}

export function listarMembros({ busca, papel, status }: FiltrosMembros) {
  const params = new URLSearchParams({ status });
  if (busca.trim()) params.set("busca", busca.trim());
  if (papel) params.set("papel", papel);
  return api<Membro[]>(`/membros?${params.toString()}`);
}

export const criarMembro = (dados: MembroPayload) =>
  api<Membro>("/membros", { method: "POST", body: JSON.stringify(dados) });

export const atualizarMembro = (id: number, dados: MembroPayload) =>
  api<Membro>(`/membros/${id}`, { method: "PUT", body: JSON.stringify(dados) });

export const inativarMembro = (id: number) => api<Membro>(`/membros/${id}/inativar`, { method: "PATCH" });

export const reativarMembro = (id: number) => api<Membro>(`/membros/${id}/reativar`, { method: "PATCH" });

export const dependenciasDoMembro = (id: number) => api<MembroDependencias>(`/membros/${id}/dependencias`);
