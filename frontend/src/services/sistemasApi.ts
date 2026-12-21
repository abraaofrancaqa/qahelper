import type { Dependencias, Sistema, SistemaPayload, StatusFiltro, TipoAplicacao } from "../types/sistema";
import { api } from "./api";

export interface FiltrosSistemas {
  busca: string;
  tipo: TipoAplicacao | "";
  status: StatusFiltro;
}

export function listarSistemas({ busca, tipo, status }: FiltrosSistemas) {
  const params = new URLSearchParams({ status });
  if (busca.trim()) params.set("busca", busca.trim());
  if (tipo) params.set("tipo", tipo);
  return api<Sistema[]>(`/sistemas?${params.toString()}`);
}

export const criarSistema = (dados: SistemaPayload) =>
  api<Sistema>("/sistemas", { method: "POST", body: JSON.stringify(dados) });

export const atualizarSistema = (id: string, dados: SistemaPayload) =>
  api<Sistema>(`/sistemas/${id}`, { method: "PUT", body: JSON.stringify(dados) });

export const inativarSistema = (id: string) => api<Sistema>(`/sistemas/${id}/inativar`, { method: "PATCH" });

export const reativarSistema = (id: string) => api<Sistema>(`/sistemas/${id}/reativar`, { method: "PATCH" });

export const dependenciasDoSistema = (id: string) => api<Dependencias>(`/sistemas/${id}/dependencias`);
