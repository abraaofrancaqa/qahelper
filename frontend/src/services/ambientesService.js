const BASE_URL = '/api/extras/ambientes';

export async function listarAmbientes({ sistemaId = '', tipo = '', ativo = '', busca = '' } = {}) {
  const params = new URLSearchParams();
  if (sistemaId !== '') params.append('sistemaId', sistemaId);
  if (tipo) params.append('tipo', tipo);
  if (ativo !== '') params.append('ativo', ativo);
  if (busca.trim()) params.append('busca', busca.trim());

  const query = params.toString();
  const res = await fetch(query ? `${BASE_URL}?${query}` : BASE_URL);
  if (!res.ok) throw new Error('Erro ao carregar ambientes.');
  return res.json();
}

export async function criarAmbiente(payload) {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Erro ao cadastrar ambiente.');
  }
  return res.json();
}

export async function atualizarAmbiente(id, payload) {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Erro ao atualizar ambiente.');
  }
  return res.json();
}

export async function alterarStatusAmbiente(id, ativo) {
  const res = await fetch(`${BASE_URL}/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ativo }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Erro ao alterar status do ambiente.');
  }
  return res.json();
}
