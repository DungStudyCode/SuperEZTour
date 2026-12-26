import {displayCurrency} from '../../displayCurrency.js';
import { useCallback, useEffect, useRef, useState } from 'react';

async function readPricing(url, signal, body) {
  const response = await fetch(url, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(12000)]),
    cache: 'no-store',
    ...(body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body }),
  });
  if (response.ok) return response.json();
  const payload = await response.json().catch(() => null);
  const retryAfter = response.headers.get('Retry-After');
  const delay = retryAfter && /^\d+$/.test(retryAfter)
    ? Number(retryAfter) * 1000
    : Date.parse(retryAfter) - Date.now();
  throw Object.assign(new Error('Public pricing request failed'), {
    status: response.status,
    fields: payload?.error?.fields ?? [],
    retryAt: Date.now() + Math.max(1000, Number.isFinite(delay) ? delay : 60000),
  });
}

export function usePublicTourPricing(slug, enabled, createSelection, locale) {
  const [reload, setReload] = useState(0);
  const [configuration, setConfiguration] = useState(null);
  const [estimate, setEstimate] = useState(null);
  const [retryAt, setRetryAt] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const requestedConfig = useRef(null);
  const refreshingRevision = useRef(false);
  const query = "?currency="+displayCurrency(locale);
  const url = '/api/v1/catalog/products/' + encodeURIComponent(slug) + '/pricing';
  const configurationKey = JSON.stringify([url, query, reload]);
  const config = enabled && configuration?.url === url+query ? configuration.data : null;
  const configIsCurrent = configuration?.key === configurationKey;
  const body = config && configIsCurrent && !configuration.error && createSelection(config);
  const estimateKey = body && JSON.stringify([configurationKey, config.revision, body]);
  const retry = useCallback(() => {
    refreshingRevision.current = false;
    setReload(value => value + 1);
  }, []);

  useEffect(() => {
    if (!enabled || retryAt) return;
    window.addEventListener('focus', retry);
    return () => window.removeEventListener('focus', retry);
  }, [enabled, retryAt, retry]);

  useEffect(() => {
    if (!retryAt) return;
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((retryAt - Date.now()) / 1000));
      setSeconds(remaining);
      if (!remaining) {
        setRetryAt(0);
        retry();
      }
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [retryAt, retry]);

  useEffect(() => {
    if (!enabled || retryAt) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const data = await readPricing(url+query, controller.signal);
        if (!controller.signal.aborted) setConfiguration({ key: configurationKey, url:url+query, data });
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error.status === 429) setRetryAt(error.retryAt);
        setConfiguration(previous => ({ key: configurationKey, url:url+query, error, data: previous?.url === url+query ? previous.data : null }));
      }
    }, 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [enabled, query, url, configurationKey, retryAt]);

  useEffect(() => {
    if (!estimateKey || retryAt) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        requestedConfig.current = configurationKey;
        const data = await readPricing(url + '/estimate'+query, controller.signal, body);
        if (controller.signal.aborted) return;
        if (data.revision !== config.revision) {
          if (refreshingRevision.current) {
            setEstimate({ key: estimateKey, error: { status: 409 } });
          } else {
            refreshingRevision.current = true;
            setReload(value => value + 1);
          }
          return;
        }
        refreshingRevision.current = false;
        setEstimate({ key: estimateKey, data });
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error.status === 429) setRetryAt(error.retryAt);
        setEstimate({ key: estimateKey, error });
      }
    }, requestedConfig.current === configurationKey ? 350 : 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, url, body, config, configurationKey, estimateKey, retryAt]);

  const current = estimate?.key === estimateKey && !retryAt ? estimate : null;
  const configError = configIsCurrent ? configuration?.error : null;
  const error = configError ?? current?.error;
  return {
    config,
    result: current?.data,
    error,
    retry,
    retrySeconds: retryAt ? seconds || Math.max(1, Math.ceil((retryAt - Date.now()) / 1000)) : 0,
    loading: enabled && !retryAt && !error && (!configIsCurrent || Boolean(estimateKey && !current)),
  };
}
