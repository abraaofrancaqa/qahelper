import type { Atividade, AtividadePayload, PrioridadeAtividade, StatusAtividade } from "../types/atividade";
import { api } from "./api";

export interface FiltrosAtividades {
  busca: string;
  status: StatusAtividade | "";
  prioridade: PrioridadeAtividade | "";
  sistemaId: string;
  versaoId: string;
  membroId: string;
}

export function listarAtividades(f: FiltrosAtividades) {
  const params = new URLSearchParams();
  if (f.busca.trim()) params.set("busca", f.busca.trim());
  if (f.status) params.set("status", f.status);
  if (f.prioridade) params.set("prioridade", f.prioridade);
  if (f.sistemaId) params.set("sistemaId", f.sistemaId);
  if (f.versaoId) params.set("versaoId", f.versaoId);
  if (f.membroId) params.set("membroId", f.membroId);
  return api<Atividade[]>(`/atividades?${params.toString()}`);
}

/** Fonte do botão "Atividades" da daily: FINALIZADA, por data de conclusão decrescente. */
export function listarFinalizadas({ busca, limite = 50 }: { busca: string; limite?: number }) {
  const params = new URLSearchParams({ limite: String(limite) });
  if (busca.trim()) params.set("busca", busca.trim());
  return api<Atividade[]>(`/atividades/finalizadas?${params.toString()}`);
}

export const criarAtividade = (dados: AtividadePayload) =>
  api<Atividade>("/atividades", { method: "POST", body: JSON.stringify(dados) });

export const atualizarAtividade = (id: string, dados: AtividadePayload) =>
  api<Atividade>(`/atividades/${id}`, { method: "PUT", body: JSON.stringify(dados) });

export const alterarStatusAtividade = (id: string, status: StatusAtividade) =>
  api<Atividade>(`/atividades/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });

export const excluirAtividade = (id: string) => api<void>(`/atividades/${id}`, { method: "DELETE" });
