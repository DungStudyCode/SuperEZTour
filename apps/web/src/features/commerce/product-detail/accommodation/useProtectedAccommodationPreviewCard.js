import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

const UUID_RE = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

/**
 * Session-protected Admin Preview hook for Customer surfaces (Homepage, Marketplace, Destination).
 * - Only activates when `?adminPreviewAccommodation=<uuid>` is explicitly present in the URL.
 * - Fetches `/api/v1/admin/catalog/accommodation/drafts/:id/preview` with `credentials: 'include'`.
 * - Fail-closed: returns `null` if unauthenticated (401/403), not found (404), or invalid UUID.
 */
export function useProtectedAccommodationPreviewCard({ destination } = {}) {
  const { search } = useLocation();
  const [previewCard, setPreviewCard] = useState(null);

  const previewId = new URLSearchParams(search).get('adminPreviewAccommodation')?.trim() || '';
  const validId = UUID_RE.test(previewId) ? previewId : '';

  useEffect(() => {
    if (!validId) {
      setPreviewCard(null);
      return undefined;
    }

    const controller = new AbortController();
    fetch(`/api/v1/admin/catalog/accommodation/drafts/${encodeURIComponent(validId)}/preview`, {
      credentials: 'include',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) return null;
        return res.json();
      })
      .then((payload) => {
        if (controller.signal.aborted) return;
        const data = payload?.data ?? payload;
        if (!data || data.categoryId !== 'accommodation') {
          setPreviewCard(null);
          return;
        }
        const destIds = Array.isArray(data.destinationIds) ? data.destinationIds : [];
        if (destination && destIds.length > 0 && !destIds.includes(destination)) {
          setPreviewCard(null);
          return;
        }
        setPreviewCard({
          id: data.id,
          slug: data.slug,
          categoryId: 'accommodation',
          destinationIds: destIds,
          name: data.name ?? { ko: '', vi: '' },
          summary: data.summary ?? { ko: '', vi: '' },
          cover: data.cover ?? { url: null, alt: { ko: '', vi: '' } },
          salesStatus: 'closed',
          price: { amount: null, currency: 'KRW', unit: null, mode: 'quote-only' },
          isAdminPreview: true,
          previewHref: `/marketplace/admin-preview/accommodation/${encodeURIComponent(data.id)}`,
        });
      })
      .catch(() => {
        if (!controller.signal.aborted) setPreviewCard(null);
      });

    return () => controller.abort();
  }, [validId, destination]);

  return previewCard;
}
