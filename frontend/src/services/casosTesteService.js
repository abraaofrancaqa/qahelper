const API_BASE = "/api/testes/casos";

async function parseResponse(res, fallback) {
  if (res.status === 204) return null;
  const rawText = await res.text().catch(() => "");
  let data = {};
  try {
    data = rawText ? JSON.parse(rawText) : {};
  } catch {
    data = {};
  }
  if (!res.ok) {
    throw new Error(data.message || data.detail || fallback || "Erro em Casos de Testes.");
  }
  return data;
}

export async function listarCasosTeste(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "" && v !== "all") {
      qs.set(k, String(v));
    }
  });
  const url = qs.toString() ? `${API_BASE}?${qs.toString()}` : API_BASE;
  const res = await fetch(url);
  return parseResponse(res, "Falha ao listar casos de teste.");
}

export async function salvarCasoTeste(id, payload) {
  const res = await fetch(id ? `${API_BASE}/${id}` : API_BASE, {
    method: id ? "PUT" : "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseResponse(res, "Falha ao salvar caso de teste.");
}

export async function duplicarCasoTeste(id, destinoPayload = null) {
  const res = await fetch(`${API_BASE}/${id}/duplicar`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: destinoPayload ? JSON.stringify(destinoPayload) : undefined,
  });
  return parseResponse(res, "Falha ao duplicar caso de teste.");
}

export async function inativarCasoTeste(id) {
  const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
  return parseResponse(res, "Falha ao inativar caso de teste.");
}