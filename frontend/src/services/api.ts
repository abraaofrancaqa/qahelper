const BASE = "/api";

export class ApiError extends Error {
  constructor(
    public status: number,
    mensagem: string,
    public campos: Record<string, string> = {},
  ) {
    super(mensagem);
  }
}

interface CorpoErro {
  mensagem?: string;
  campos?: Record<string, string>;
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    });
  } catch {
    throw new ApiError(0, "Não foi possível conectar ao servidor");
  }

  if (!res.ok) {
    const corpo = (await res.json().catch(() => null)) as CorpoErro | null;
    throw new ApiError(res.status, corpo?.mensagem ?? `Erro ${res.status}`, corpo?.campos ?? {});
  }
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}
