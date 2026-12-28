const API_BASE = "/api/testes/modulos";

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
    throw new Error(data.message || data.detail || fallback || "Erro em Módulos e Submódulos.");
  }
  return data;
}

export async function listarArvoreModulos(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "" && v !== "all") {
      qs.set(k, String(v));
    }
  });
  const url = qs.toString() ? `${API_BASE}?${qs.toString()}` : API_BASE;
  const res = await fetch(url);
  return parseResponse(res, "Falha ao carregar módulos de teste.");
}

export async function salvarModuloTeste(id, payload) {
  const res = await fetch(id ? `${API_BASE}/${id}` : API_BASE, {
    method: id ? "PUT" : "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseResponse(res, "Falha ao salvar módulo de teste.");
}

export async function alternarAtivoModulo(id) {
  const res = await fetch(`${API_BASE}/${id}/toggle-ativo`, { method: "PATCH" });
  return parseResponse(res, "Falha ao alterar status do módulo.");
}

export async function excluirOuInativarModulo(id) {
  const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
  return parseResponse(res, "Falha ao remover/inativar módulo.");
}