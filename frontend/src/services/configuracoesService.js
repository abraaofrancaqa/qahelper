const API_BASE = "/api/configuracoes";

export async function listarConfiguracoes({ escopo, sistemaId, busca } = {}) {
  const params = new URLSearchParams();
  if (escopo) params.set("escopo", escopo);
  if (sistemaId) params.set("sistemaId", sistemaId);
  if (busca) params.set("busca", busca);
  const query = params.toString();
  const res = await fetch(query ? `${API_BASE}?${query}` : API_BASE);
  if (!res.ok) throw new Error("Falha ao carregar configurações.");
  return res.json();
}

export async function salvarConfiguracao(id, payload) {
  const url = id ? `${API_BASE}/${id}` : API_BASE;
  const method = id ? "PUT" : "POST";
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Falha ao salvar configuração.");
  return res.json();
}

export async function exportarConfiguracoes(payload) {
  const res = await fetch(`${API_BASE}/exportar`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Falha ao exportar JSON.");
  return res.json();
}
