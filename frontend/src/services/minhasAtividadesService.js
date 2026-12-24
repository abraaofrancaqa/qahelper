const API_BASE = "/api/atividades/minhas-atividades";

async function parseResponse(res) {
  if (res.status === 204) return null;
  const rawText = await res.text().catch(() => "");
  let data = {};
  try {
    data = rawText ? JSON.parse(rawText) : {};
  } catch {
    data = {};
  }
  if (!res.ok) {
    const detail =
      data.message ||
      data.detail ||
      data.error ||
      (Array.isArray(data.errors) && data.errors[0]?.defaultMessage) ||
      rawText;
    throw new Error(detail || "Erro na operação de Minhas Atividades.");
  }
  return data;
}

export async function listarAtividades(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "" && v !== "all") {
      qs.set(k, String(v));
    }
  });
  const url = qs.toString() ? `${API_BASE}?${qs.toString()}` : API_BASE;
  const res = await fetch(url);
  return parseResponse(res);
}

export async function listarAtividadesDaily() {
  const res = await fetch(`${API_BASE}/daily`);
  return parseResponse(res);
}

export async function salvarAtividade(id, payload) {
  const res = await fetch(id ? `${API_BASE}/${id}` : API_BASE, {
    method: id ? "PUT" : "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseResponse(res);
}

export async function alterarStatusAtividade(id, status) {
  const res = await fetch(`${API_BASE}/${id}/status?status=${encodeURIComponent(status)}`, {
    method: "PATCH",
  });
  return parseResponse(res);
}

export async function excluirAtividade(id) {
  const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
  return parseResponse(res);
}