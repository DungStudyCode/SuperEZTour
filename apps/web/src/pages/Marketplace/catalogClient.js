import {comparablePrice,filterThreshold} from '../../features/commerce/displayCurrency.js';
import { marketCategories, marketCategory, marketPrice } from '@superez/contracts/marketplace';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const root = '/api/v1/catalog';
const REVALIDATE_MIN_INTERVAL_MS = 1500;

const listPath = (path, query) => {
  const suffix = new URLSearchParams(query).toString();
  return suffix ? `${path}?${suffix}` : path;
};

export const catalogPaths = {
  categories: '/categories',
  marketplace: query => listPath('/marketplace', query),
  products: query => listPath('/products', query),
  featured: query => listPath('/products/featured', query),
  golfEstimate: (slug,packageId,players,currency) => listPath('/products/'+encodeURIComponent(slug)+'/golf-estimate',{packageId,players,...(currency&&{currency})}),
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

// Filter display groups before slicing so each page and its hasMore flag agree.
export async function discover(path, signal) {
  if (path === catalogPaths.categories) return { items: marketCategories };
  const [route, search] = path.split('?');
  if (route !== '/marketplace') {
    const data = await readCatalog(path, signal);
    if (route === '/products/featured') {
      return {...data, items:data.items.filter(item => marketCategories.some(c => c.id === marketCategory(item)))};
    }
    return data;
  }
  const params = new URLSearchParams(search);
  const category = params.get('category');
  const page = Number(params.get('page')) || 1;
  const limit = Number(params.get('limit')) || 20;
  const end = page * limit;
  const target=params.get('displayCurrency');
  params.delete('displayCurrency');
  const direction=target&&params.get('sort')==='price-asc'?1:target&&params.get('sort')==='price-desc'?-1:0;
  const low=target&&params.has('minPrice')?filterThreshold(params.get('minPrice'),target):0;
  const high=target&&params.has('maxPrice')?filterThreshold(params.get('maxPrice'),target):Infinity;
  if(target){params.delete('minPrice');params.delete('maxPrice')}
  if(direction)params.delete('sort');
  const prices=new Map();
  if (['daily-tours','honeymoon'].includes(category)) params.delete('category');
  const items = [];
  // Keep one extra page indicator without fetching 50 full cards for the default eight.
  const batchSize = page === 1 && limit === 8 && !category && !target && !params.has('unit') ? 12 : 50;
  for (let batch = 1; batch <= 9999; batch++) {
    const data = await readCatalog(catalogPaths.products({...Object.fromEntries(params), page:batch, limit:batchSize}), signal);
    for (const product of data.items) {
      const id = marketCategory(product);
      if (category ? id !== category : !marketCategories.some(c => c.id === id)) continue;
      if (params.has('unit') && !marketPrice(product)) continue;
      if(target&&(direction||low||high!==Infinity)){
        const amount=comparablePrice(product,marketPrice(product),target);
        if(amount==null||amount<low||amount>high)continue;
        prices.set(product.id,amount);
      }
      items.push(product);
    }
    if (!data.hasMore || !data.items.length || (!direction&&items.length > end)) break;
  }
  if(direction)items.sort((a,b)=>direction*(prices.get(a.id)-prices.get(b.id)));
  return {items:items.slice(end-limit,end),page,limit,hasMore:items.length>end};
}

export function useCatalog(path) {
  const [state, setState] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt(value => value + 1), []);
  const [refreshTick, setRefreshTick] = useState(0);
  const lastFetchedAtRef = useRef(0);
  const inFlight = useRef(false);

  const key = useMemo(() => ({ path, attempt }), [path, attempt]);

  // Fetch on path/attempt change and silently revalidate on background refreshTick
  useEffect(() => {
    if (!key.path) return undefined;
    const controller = new AbortController();
    inFlight.current = true;
    const put = result => {
      if (!controller.signal.aborted) {
        inFlight.current = false;
        lastFetchedAtRef.current = Date.now();
        setState({ key, ...result });
      }
    };
    // Bound the whole listing, including additional pages for market filters.
    const deadline = AbortSignal.timeout(12000);
    discover(key.path, AbortSignal.any([controller.signal, deadline]))
      .then(data => put({ data, error: undefined }))
      .catch(error => {
        if (!controller.signal.aborted) put({ error, data: undefined });
      });
    return () => {
      inFlight.current = false;
      controller.abort();
    };
  }, [key, refreshTick]);

  // Automatically revalidate when user returns to the tab after Admin Portal updates
  useEffect(() => {
    if (!path || typeof window === 'undefined') return undefined;
    const triggerRevalidate = () => {
      if (document.visibilityState && document.visibilityState !== 'visible') return;
      if (inFlight.current || Date.now() - lastFetchedAtRef.current < REVALIDATE_MIN_INTERVAL_MS) return;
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
    retry,
    refetch: () => setRefreshTick(value => value + 1),
  };
}
