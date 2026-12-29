const API_BASE = "/api/testes/ciclos";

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
    throw new Error(data.message || data.detail || fallback || "Erro em Ciclos de Testes.");
  }
  return data;
}

function normalizarLista(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.content)) return data.content;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.items)) return data.items;
  return [];
}

async function buscarListaEmRotas(urls) {
  for (const url of urls) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const data = await res.json();
      return normalizarLista(data);
    } catch {
      // tenta a próxima rota candidata
    }
  }
  return [];
}

export async function listarOpcoesCiclo() {
  const [sistemas, versoes, ambientes] = await Promise.all([
    buscarListaEmRotas(["/api/extras/sistemas", "/api/sistemas"]),
    buscarListaEmRotas(["/api/extras/versoes", "/api/versoes"]),
    buscarListaEmRotas(["/api/extras/ambientes", "/api/ambientes"]),
  ]);
  return { sistemas, versoes, ambientes };
}

export async function listarCiclosTeste(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "" && v !== "all") {
      qs.set(k, String(v));
    }
  });
  const url = qs.toString() ? `${API_BASE}?${qs.toString()}` : API_BASE;
  const res = await fetch(url);
  return parseResponse(res, "Falha ao listar ciclos de teste.");
}

export async function salvarCicloTeste(id, payload) {
  const res = await fetch(id ? `${API_BASE}/${id}` : API_BASE, {
    method: id ? "PUT" : "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseResponse(res, "Falha ao salvar ciclo de teste.");
}

export async function dispararCicloAutomacao(payload) {
  const res = await fetch(`${API_BASE}/automacao/disparar`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseResponse(res, "Falha ao disparar automação.");
}

export async function reprocessarCicloDisparo(id, payload = {}) {
  const res = await fetch(`${API_BASE}/${id}/reprocessar`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseResponse(res, "Falha ao reprocessar disparo.");
}

export async function enviarCallbackCiclo(payload) {
  const res = await fetch(`${API_BASE}/callback`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseResponse(res, "Falha ao processar callback.");
}

export async function inativarCicloTeste(id) {
  const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
  return parseResponse(res, "Falha ao inativar ciclo.");
}