import type { AnotacaoAvulsa, AnotacaoAvulsaPayload, TagContagem } from "../types/anotacaoAvulsa";
import { api } from "./api";

export interface FiltrosAnotacoes {
  busca: string;
  sistemaId: string;
  tag: string;
  somenteFixadas: boolean;
}

export function listarAnotacoes({ busca, sistemaId, tag, somenteFixadas }: FiltrosAnotacoes) {
  const params = new URLSearchParams();
  if (busca.trim()) params.set("busca", busca.trim());
  if (sistemaId) params.set("sistemaId", sistemaId);
  if (tag) params.set("tag", tag);
  if (somenteFixadas) params.set("somenteFixadas", "true");
  return api<AnotacaoAvulsa[]>(`/anotacoes-avulsas?${params.toString()}`);
}

export const listarTags = () => api<TagContagem[]>("/anotacoes-avulsas/tags");

export const criarAnotacao = (dados: AnotacaoAvulsaPayload) =>
  api<AnotacaoAvulsa>("/anotacoes-avulsas", { method: "POST", body: JSON.stringify(dados) });

export const atualizarAnotacao = (id: string, dados: AnotacaoAvulsaPayload) =>
  api<AnotacaoAvulsa>(`/anotacoes-avulsas/${id}`, { method: "PUT", body: JSON.stringify(dados) });

export const fixarAnotacao = (id: string, fixar: boolean) =>
  api<AnotacaoAvulsa>(`/anotacoes-avulsas/${id}/${fixar ? "fixar" : "desafixar"}`, { method: "PATCH" });

export const excluirAnotacao = (id: string) => api<void>(`/anotacoes-avulsas/${id}`, { method: "DELETE" });
