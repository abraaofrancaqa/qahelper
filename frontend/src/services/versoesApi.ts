import type { StatusVersao, Versao, VersaoDependencias, VersaoPayload } from "../types/versao";
import { api } from "./api";

export interface FiltrosVersoes {
  sistemaId: string;
  status: StatusVersao | "";
  incluirArquivadas: boolean;
  de: string;
  ate: string;
  busca: string;
}

export function listarVersoes(f: FiltrosVersoes) {
  const params = new URLSearchParams();
  if (f.sistemaId) params.set("sistemaId", f.sistemaId);
  if (f.status) params.set("status", f.status);
  if (f.incluirArquivadas) params.set("incluirArquivadas", "true");
  if (f.de) params.set("de", f.de);
  if (f.ate) params.set("ate", f.ate);
  if (f.busca.trim()) params.set("busca", f.busca.trim());
  return api<Versao[]>(`/versoes?${params.toString()}`);
}

export const criarVersao = (dados: VersaoPayload) =>
  api<Versao>("/versoes", { method: "POST", body: JSON.stringify(dados) });

export const atualizarVersao = (id: string, dados: VersaoPayload) =>
  api<Versao>(`/versoes/${id}`, { method: "PUT", body: JSON.stringify(dados) });

export const liberarVersao = (id: string, dataLiberacao: string) =>
  api<Versao>(`/versoes/${id}/liberar`, { method: "PATCH", body: JSON.stringify({ dataLiberacao }) });

export const arquivarVersao = (id: string) => api<Versao>(`/versoes/${id}/arquivar`, { method: "PATCH" });

export const reativarVersao = (id: string) => api<Versao>(`/versoes/${id}/reativar`, { method: "PATCH" });

export const dependenciasDaVersao = (id: string) => api<VersaoDependencias>(`/versoes/${id}/dependencias`);
