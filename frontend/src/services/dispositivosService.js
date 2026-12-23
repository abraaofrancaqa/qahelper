const BASE_URL = '/api/dispositivos';

async function handleResponse(res) {
  if (res.ok) {
    if (res.status === 204) return null;
    return res.json();
  }
  let message = `Erro HTTP ${res.status}`;
  try {
    const data = await res.json();
    message = data.message || data.error || message;
  } catch {
    // mantém mensagem padrão
  }
  throw new Error(message);
}

export async function listarDispositivos({ tipo, plataforma, ativo, busca } = {}) {
  const params = new URLSearchParams();
  if (tipo) params.set('tipo', tipo);
  if (plataforma) params.set('plataforma', plataforma);
  if (ativo !== '' && ativo !== undefined && ativo !== null) params.set('ativo', String(ativo));
  if (busca) params.set('busca', busca);

  const qs = params.toString();
  const res = await fetch(qs ? `${BASE_URL}?${qs}` : BASE_URL);
  return handleResponse(res);
}

export async function consultarVinculosDispositivo(id) {
  const res = await fetch(`${BASE_URL}/${id}/vinculos`);
  return handleResponse(res);
}

export async function criarDispositivo(payload) {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function atualizarDispositivo(id, payload) {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function alterarStatusDispositivo(id, ativo) {
  const res = await fetch(`${BASE_URL}/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ativo }),
  });
  return handleResponse(res);
}
