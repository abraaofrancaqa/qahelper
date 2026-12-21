import type { TomBadge } from "../components/Badge";

export type StatusVersao = "PLANEJADA" | "EM_TESTE" | "LIBERADA" | "ARQUIVADA";

export const STATUS_VERSAO: { valor: StatusVersao; rotulo: string; tom: TomBadge }[] = [
  { valor: "PLANEJADA", rotulo: "Planejada", tom: "primary" },
  { valor: "EM_TESTE", rotulo: "Em teste", tom: "violet" },
  { valor: "LIBERADA", rotulo: "Liberada", tom: "ok" },
  { valor: "ARQUIVADA", rotulo: "Arquivada", tom: "neutral" },
];

export const infoDoStatus = (s: StatusVersao) => STATUS_VERSAO.find((x) => x.valor === s)!;

export interface Vinculo {
  nome: string;
  quantidade: number;
}

export interface Versao {
  id: string;
  sistemaId: string;
  sistemaNome: string;
  sistemaSigla: string;
  codigoVersao: string;
  nome: string | null;
  status: StatusVersao;
  dataPrevistaRelease: string | null;
  dataLiberacao: string | null;
  notasMd: string | null;
  ativo: boolean;
  vinculos: Vinculo[];
  criadoEm: string;
  atualizadoEm: string;
}

export interface VersaoPayload {
  sistemaId: string;
  codigoVersao: string;
  nome: string | null;
  status: StatusVersao;
  dataPrevistaRelease: string | null;
  notasMd: string | null;
}

export interface VersaoForm {
  sistemaId: string;
  codigoVersao: string;
  nome: string;
  status: StatusVersao;
  dataPrevistaRelease: string;
  notasMd: string;
}

export interface VersaoDependencias {
  versaoId: string;
  total: number;
  itens: Vinculo[];
}
