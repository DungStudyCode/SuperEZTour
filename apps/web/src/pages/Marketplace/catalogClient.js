import { useEffect, useMemo, useRef, useState } from 'react';
import { customerCategoryVisible, customerListing, customerProductVisible } from '../../features/commerce/customerVisibility';

const root = '/api/v1/catalog';
const REVALIDATE_MIN_INTERVAL_MS = 1500;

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
  const response = await fetch(root + path, {
    signal,
    cache: 'no-store',
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    throw Object.assign(new Error('Catalog unavailable'), { status: response.status });
  }
  if (!response.headers.get('content-type')?.startsWith('application/json')) {
    throw new Error('Catalog response is not JSON');
  }
  return response.json();
}

async function discover(path, signal) {
  if (path.startsWith('/products?')) return customerListing(path, url => readCatalog(url, signal));
  const result = await readCatalog(path, signal);
  if (path === catalogPaths.categories) return { ...result, items: result.items.filter(c => customerCategoryVisible(c.id)) };
  if (Array.isArray(result.items)) return { ...result, items: result.items.filter(customerProductVisible) };
  if (!customerProductVisible(result)) throw Object.assign(new Error('Product unavailable'), { status: 404, hidden: true });
  return result;
}

export function useCatalog(path) {
  const [state, setState] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [refreshTick, setRefreshTick] = useState(0);
  const lastFetchedAtRef = useRef(0);

  const key = useMemo(() => ({ path, attempt }), [path, attempt]);

  // Fetch on path/attempt change and silently revalidate on background refreshTick
  useEffect(() => {
    if (!key.path) return undefined;
    const controller = new AbortController();
    const put = result => {
      if (!controller.signal.aborted) {
        lastFetchedAtRef.current = Date.now();
        setState({ key, ...result });
      }
    };
    discover(key.path, controller.signal)
      .then(data => put({ data, error: undefined }))
      .catch(error => {
        if (error?.name !== 'AbortError') {
          put({ error, data: undefined });
        }
      });
    return () => controller.abort();
  }, [key, refreshTick]);

  // Automatically revalidate when user returns to the tab after Admin Portal updates
  useEffect(() => {
    if (!path || typeof window === 'undefined') return undefined;
    const triggerRevalidate = () => {
      if (document.visibilityState && document.visibilityState !== 'visible') return;
      if (Date.now() - lastFetchedAtRef.current < REVALIDATE_MIN_INTERVAL_MS) return;
      setRefreshTick(value => value + 1);
    };
    window.addEventListener('focus', triggerRevalidate);
    document.addEventListener('visibilitychange', triggerRevalidate);
    return () => {
      window.removeEventListener('focus', triggerRevalidate);
      document.removeEventListener('visibilitychange', triggerRevalidate);
    };
  }, [path]);

  const result = state?.key === key ? state : null;
  return {
    ...result,
    loading: Boolean(path && !result),
    retry: () => setAttempt(value => value + 1),
    refetch: () => setRefreshTick(value => value + 1),
  };
}
