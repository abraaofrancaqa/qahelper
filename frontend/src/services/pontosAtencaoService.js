const API_BASE = "/api/atividades/pontos-atencao";

async function parseResponse(res) {
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || "Erro na operação de Pontos de atenção.");
  }
  return data;
}

export async function listarPontosAtencao(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v && v !== "all") qs.set(k, v);
  });
  const url = qs.toString() ? `${API_BASE}?${qs.toString()}` : API_BASE;
  const res = await fetch(url);
  return parseResponse(res);
}

export async function listarPontosDaily() {
  const res = await fetch(`${API_BASE}/daily`);
  return parseResponse(res);
}

export async function salvarPontoAtencao(id, payload) {
  const res = await fetch(id ? `${API_BASE}/${id}` : API_BASE, {
    method: id ? "PUT" : "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseResponse(res);
}

export async function alterarStatusPontoAtencao(id, status) {
  const res = await fetch(`${API_BASE}/${id}/status?status=${encodeURIComponent(status)}`, {
    method: "PATCH",
  });
  return parseResponse(res);
}

export async function excluirPontoAtencao(id) {
  const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
  return parseResponse(res);
}