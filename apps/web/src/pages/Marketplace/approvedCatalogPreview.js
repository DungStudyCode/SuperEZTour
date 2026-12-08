import { useEffect, useState } from 'react';

const root = '/api/v1/admin/catalog/preview';
export const previewProductHref = id => '/marketplace/admin-preview/catalog/' + encodeURIComponent(id);
export const approvedPreviewMedia = url =>
  /^\/api\/v1\/admin\/catalog\/media\/[a-f0-9]{64}$/.test(url ?? '') ? url : undefined;

export function useApprovedCatalogPreview(path) {
  const [response, setResponse] = useState(null);
  const available = typeof window !== 'undefined' && window.location.origin === 'https://localhost:3443';
  useEffect(() => {
    if (!path || !available) return undefined;
    const controller = new AbortController();
    fetch(root + path, {
      credentials: 'same-origin', cache: 'no-store', signal: controller.signal,
      headers: { Accept: 'application/json' },
    }).then(async result => {
      const data = result.ok && result.headers.get('content-type')?.startsWith('application/json')
        ? await result.json() : null;
      if (!controller.signal.aborted) setResponse({ path, data });
    }).catch(() => {
      if (!controller.signal.aborted) setResponse({ path, data: null });
    });
    return () => controller.abort();
  }, [path, available]);
  return available && path && response?.path === path ? response : null;
}
