const root = '/api/v1/catalog';
let firstPage;

async function request(path, signal) {
  const response = await fetch(root + path, {
    signal,
    cache: 'no-store',
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) throw Object.assign(new Error('Catalog unavailable'), { status: response.status });
  if (!response.headers.get('content-type')?.startsWith('application/json')) {
    throw new Error('Catalog response is not JSON');
  }
  return response.json();
}

// Only share the unfiltered first request while the Marketplace chunk mounts.
export function warmMarketplace() {
  const path = '/products?page=1&limit=12&privateTourPlacement=marketplace';
  const pending = request(path, AbortSignal.timeout(12000));
  firstPage = { path, pending };
  const clear = () => {
    if (firstPage?.pending === pending) firstPage = undefined;
  };
  pending.then(data => {
    if (firstPage?.pending !== pending) return;
    setTimeout(clear, 1000);
    const url = data?.items?.[0]?.cover?.url;
    if (!/^\/api\/v1\/catalog\/media\/[a-f0-9]{64}$/.test(url)) return;
    const cover = new Image();
    cover.fetchPriority = 'high';
    cover.src = url;
  }, clear);
}

export function readCatalog(path, signal) {
  if (firstPage?.path === path && !signal?.aborted) return firstPage.pending;
  return request(path, signal);
}
