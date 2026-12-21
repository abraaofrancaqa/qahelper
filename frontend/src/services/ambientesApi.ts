import type {
  Ambiente,
  AmbienteDependencias,
  AmbientePayload,
  StatusAmbienteFiltro,
  TipoAmbiente,
} from "../types/ambiente";
import { api } from "./api";

export interface FiltrosAmbientes {
  sistemaId: string;
  tipo: TipoAmbiente | "";
  status: StatusAmbienteFiltro;
  busca: string;
}

export function listarAmbientes({ sistemaId, tipo, status, busca }: FiltrosAmbientes) {
  const params = new URLSearchParams({ status });
  if (sistemaId) params.set("sistemaId", sistemaId);
  if (tipo) params.set("tipo", tipo);
  if (busca.trim()) params.set("busca", busca.trim());
  return api<Ambiente[]>(`/ambientes?${params.toString()}`);
}

export const criarAmbiente = (dados: AmbientePayload) =>
  api<Ambiente>("/ambientes", { method: "POST", body: JSON.stringify(dados) });

export const atualizarAmbiente = (id: string, dados: AmbientePayload) =>
  api<Ambiente>(`/ambientes/${id}`, { method: "PUT", body: JSON.stringify(dados) });

export const inativarAmbiente = (id: string) => api<Ambiente>(`/ambientes/${id}/inativar`, { method: "PATCH" });

export const reativarAmbiente = (id: string) => api<Ambiente>(`/ambientes/${id}/reativar`, { method: "PATCH" });

export const dependenciasDoAmbiente = (id: string) => api<AmbienteDependencias>(`/ambientes/${id}/dependencias`);
