const BASE_URL = '/api/extras/membros';

export async function listarMembros({ busca = '', papel = '', ativo = '' } = {}) {
  const params = new URLSearchParams();
  if (busca.trim()) params.append('busca', busca.trim());
  if (papel) params.append('papel', papel);
  if (ativo !== '') params.append('ativo', ativo);

  const query = params.toString();
  const res = await fetch(query ? `${BASE_URL}?${query}` : BASE_URL);
  if (!res.ok) throw new Error('Erro ao carregar membros do time.');
  return res.json();
}

export async function criarMembro(payload) {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Erro ao cadastrar membro.');
  }
  return res.json();
}

export async function atualizarMembro(id, payload) {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Erro ao atualizar membro.');
  }
  return res.json();
}

export async function alterarStatusMembro(id, ativo) {
  const res = await fetch(`${BASE_URL}/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ativo }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Erro ao alterar status do membro.');
  }
  return res.json();
}
