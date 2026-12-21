const BASE = "/api";

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    ...init,
  });
  if (!res.ok) throw new Error(`Erro ${res.status} ao chamar ${path}`);
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}
