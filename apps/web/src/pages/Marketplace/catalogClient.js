import { useEffect, useMemo, useState } from 'react';

const root = '/api/v1/catalog';
const listPath = (path, query) => {
  const suffix = new URLSearchParams(query).toString();
  return suffix ? `${path}?${suffix}` : path;
};

export const catalogPaths = {
  categories: '/categories',
  products: query => listPath('/products', query),
  featured: query => listPath('/products/featured', query),
  detail: slug => `/products/${encodeURIComponent(slug)}`,
  related: slug => `/products/${encodeURIComponent(slug)}/related`,
};

export async function readCatalog(path, signal) {
  const response = await fetch(root + path, { signal, cache: 'no-store', headers: { Accept: 'application/json' } });
  if (!response.ok) throw Object.assign(new Error('Catalog unavailable'), { status: response.status });
  if (!response.headers.get('content-type')?.startsWith('application/json')) throw new Error('Catalog response is not JSON');
  return response.json();
}

export function useCatalog(path) {
  const [state, setState] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const key = useMemo(() => ({ path, attempt }), [path, attempt]);
  useEffect(() => {
    if (!key.path) return;
    const controller = new AbortController();
    const put = result => {
      if (!controller.signal.aborted) setState({ key, ...result });
    };
    readCatalog(key.path, controller.signal)
      .then(data => put({ data }))
      .catch(error => put({ error }));
    return () => controller.abort();
  }, [key]);
  const result = state?.key === key ? state : null;
  return { ...result, loading: Boolean(path && !result), retry: () => setAttempt(value => value + 1) };
}
