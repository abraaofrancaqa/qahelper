const BASE_URL = '/api/extras/sistemas';

export async function listarSistemas({ busca = '', tipoAplicacao = '', ativo = '' } = {}) {
  const params = new URLSearchParams();
  if (busca.trim()) params.append('busca', busca.trim());
  if (tipoAplicacao) params.append('tipoAplicacao', tipoAplicacao);
  if (ativo !== '') params.append('ativo', ativo);
  const res = await fetch(params.toString() ? `${BASE_URL}?${params}` : BASE_URL);
  if (!res.ok) throw new Error('Erro ao carregar sistemas.');
  return res.json();
}

export async function consultarDependenciasSistema(id) {
  const res = await fetch(`${BASE_URL}/${id}/dependencias`);
  if (!res.ok) throw new Error('Erro ao consultar dependências.');
  return res.json();
}

export async function criarSistema(payload) {
  const res = await fetch(BASE_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || 'Erro ao criar sistema.');
  return res.json();
}

export async function atualizarSistema(id, payload) {
  const res = await fetch(`${BASE_URL}/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || 'Erro ao atualizar sistema.');
  return res.json();
}

export async function alterarStatusSistema(id, ativo) {
  const res = await fetch(`${BASE_URL}/${id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ativo }) });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || 'Erro ao alterar status.');
  return res.json();
}
