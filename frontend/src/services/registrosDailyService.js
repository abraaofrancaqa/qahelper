const API_BASE = "/api/anotacoes/daily";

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
    throw new Error(data.message || data.detail || fallback || "Erro em Registros de Daily.");
  }
  return data;
}

export async function listarDailies(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "" && v !== "all") {
      qs.set(k, String(v));
    }
  });
  const url = qs.toString() ? `${API_BASE}?${qs.toString()}` : API_BASE;
  const res = await fetch(url);
  return parseResponse(res, "Não foi possível carregar os registros de Daily.");
}

export async function obterTemplateDaily() {
  const res = await fetch(`${API_BASE}/template`);
  return parseResponse(res, "Não foi possível carregar o template da Daily.");
}

export async function salvarDaily(id, payload) {
  const res = await fetch(id ? `${API_BASE}/${id}` : API_BASE, {
    method: id ? "PUT" : "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseResponse(res, "Não foi possível salvar o registro de Daily.");
}

export async function excluirDaily(id) {
  const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
  return parseResponse(res, "Não foi possível excluir o registro de Daily.");
}