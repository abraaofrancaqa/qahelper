const DEFAULT_TIMEOUT_MS = 10000;

export async function apiRequest(path, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? DEFAULT_TIMEOUT_MS);

  const normalizedPath = path.startsWith('/api') ? path : `/api${path.startsWith('/') ? '' : '/'}${path}`;

  try {
    const res = await fetch(normalizedPath, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });

    if (res.status === 204) return null;

    const contentType = res.headers.get('content-type') || '';
    const payload = contentType.includes('application/json') ? await res.json() : await res.text();

    if (!res.ok) {
      const message =
        typeof payload === 'object' && payload !== null
          ? payload.message || payload.error || `Erro HTTP ${res.status}`
          : `Erro HTTP ${res.status}`;
      const error = new Error(message);
      error.status = res.status;
      error.payload = payload;
      throw error;
    }

    return payload;
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Tempo limite esgotado ao comunicar com a API.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
