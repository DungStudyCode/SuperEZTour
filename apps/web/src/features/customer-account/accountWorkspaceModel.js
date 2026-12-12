import { useEffect, useReducer, useState } from 'react';
import { loadGuestTrips } from '../my-trip/store';

export function useAccountData(adapter) {
  const [result, setResult] = useState(null);
  const [revision, reload] = useReducer(value => value + 1, 0);
  useEffect(() => {
    if (!adapter) return;
    const controller = new AbortController();
    adapter.read(controller.signal).then(data => {
      if (!controller.signal.aborted) setResult({adapter,data});
    }).catch(() => {
      if (!controller.signal.aborted) setResult({adapter,data:{kind:'error'}});
    });
    return () => controller.abort();
  }, [adapter, revision]);
  const state = result && result.adapter === adapter ? result.data : {kind:adapter ? 'loading' : 'guest'};
  return {state, reload};
}

export function validateAccountForm(kind, data) {
  if (kind === 'password' && data.get('password') !== data.get('confirmation')) return 'password';
  if (kind === 'profile') {
    if (!data.get('name')?.trim()) return 'name';
    const phone = String(data.get('phone') || '').trim();
    if (phone && (!/^\+?[\d\s().-]+$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g,'')))) return 'phone';
    const avatar = data.get('avatar');
    if (avatar?.size && (avatar.size > 5 * 1024 * 1024 || !/^image\/(jpeg|png|webp)$/.test(avatar.type))) return 'avatar';
  }
  return null;
}


export function readLocalTripCandidates(eligibleIds) {
  if (!eligibleIds?.length) return [];
  try {
    return loadGuestTrips().trips.filter(trip => eligibleIds.includes(trip.id));
  } catch {
    return [];
  }
}
