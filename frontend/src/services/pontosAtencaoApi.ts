import type {
  PontoAtencao,
  PontoAtencaoPayload,
  PontoRapidoPayload,
  SeveridadePonto,
  StatusPonto,
} from "../types/pontoAtencao";
import { api } from "./api";

/** "ABERTOS" = ABERTO + EM_TRATAMENTO (padrão); "TODOS" inclui resolvidos e descartados. */
export type FiltroStatusPonto = "ABERTOS" | "TODOS" | StatusPonto;

export interface FiltrosPontos {
  busca: string;
  status: FiltroStatusPonto;
  severidade: SeveridadePonto | "";
  sistemaId: string;
  versaoId: string;
}

export function listarPontos(f: FiltrosPontos) {
  const params = new URLSearchParams();
  if (f.busca.trim()) params.set("busca", f.busca.trim());
  if (f.status === "TODOS") params.set("incluirEncerrados", "true");
  else if (f.status !== "ABERTOS") params.set("status", f.status);
  if (f.severidade) params.set("severidade", f.severidade);
  if (f.sistemaId) params.set("sistemaId", f.sistemaId);
  if (f.versaoId) params.set("versaoId", f.versaoId);
  return api<PontoAtencao[]>(`/pontos-atencao?${params.toString()}`);
}

/** Fonte do botão "Pontos de atenção" da daily: ABERTO / EM_TRATAMENTO por severidade. */
export function listarPontosAbertos({ busca, limite = 50 }: { busca: string; limite?: number }) {
  const params = new URLSearchParams({ limite: String(limite) });
  if (busca.trim()) params.set("busca", busca.trim());
  return api<PontoAtencao[]>(`/pontos-atencao/abertos?${params.toString()}`);
}

export const criarPonto = (dados: PontoAtencaoPayload) =>
  api<PontoAtencao>("/pontos-atencao", { method: "POST", body: JSON.stringify(dados) });

export const criarPontoRapido = (dados: PontoRapidoPayload) =>
  api<PontoAtencao>("/pontos-atencao/rapido", { method: "POST", body: JSON.stringify(dados) });

export const atualizarPonto = (id: string, dados: PontoAtencaoPayload) =>
  api<PontoAtencao>(`/pontos-atencao/${id}`, { method: "PUT", body: JSON.stringify(dados) });

export const alterarStatusPonto = (id: string, status: StatusPonto) =>
  api<PontoAtencao>(`/pontos-atencao/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
