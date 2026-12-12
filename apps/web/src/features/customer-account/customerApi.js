let contactProfile = null;
export const getVerifiedCustomerContact = () => contactProfile;
export function setVerifiedCustomerContact(profile) { contactProfile = profile; }

﻿export class CustomerError extends Error {
  constructor(code, status) {
    super(code);
    this.code = code;
    this.status = status;
  }
}

export async function customerRequest(path, { method = 'GET', body, signal, customerId } = {}) {
  const timeout = AbortSignal.timeout(12000);
  const response = await fetch('/api/v1/customer' + path, {
    method, credentials: 'same-origin', cache: 'no-store',
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    headers: { Accept: 'application/json', ...(body !== undefined && { 'Content-Type': 'application/json' }),
      ...(customerId && { 'X-Customer-Id': customerId }) },
    ...(body !== undefined && { body: JSON.stringify(body) }),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result) throw new CustomerError(result?.error?.code || 'CUSTOMER_UNAVAILABLE', response.status);
  return result;
}

function encoded(file) {
  return new Promise((resolve,reject) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => resolve(String(reader.result).split(',')[1]), {once:true});
    reader.addEventListener('error', reject, {once:true});
    reader.readAsDataURL(file);
  });
}
export function createAccountAdapter({ customerId, state, locale, refresh, clearGuestTrips }) {
  const post = (path,body) => customerRequest(path,{method:'POST',body,customerId});
  return {
    async read(signal) {
      if (!customerId) return {kind:state};
      try {
        const data=await customerRequest('/account',{signal,customerId});
        const {loadGuestTrips}=await import('../my-trip/store');
        const existing = new Set(data.syncedTripIds);
        return {kind:'ready',data:{...data,mergeEligibleIds:loadGuestTrips().trips.filter(trip=>!existing.has(trip.id)).map(trip=>trip.id)}};
      } catch (error) {
        if (error.code==='ACCOUNT_LOCKED') return {kind:'locked'};
        if (error.status===401) return {kind:'expired'};
        if (error.status===403) return {kind:'forbidden'};
        throw error;
      }
    },
    async perform(kind,input) {
      if (!customerId) throw new CustomerError('AUTH_REQUIRED',401);
      if (kind==='profile') {
        const {name,email,phone,avatar}=Object.fromEntries(input);
        const current=await customerRequest('/session',{customerId});
        const result=await post('/profile',{name,email,phone,locale,revision:input.get('revision') || current.revision,
          ...(avatar?.size && {avatar:await encoded(avatar)})});
        await refresh();
        return result;
      }
      if (kind==='password') return post('/password',{password:input.get('password'),currentPassword:input.get('currentPassword')});
      if (kind==='merge') {
        const result=await post('/trips/merge',{confirm:true,trips:input.trips});
        await clearGuestTrips(input.trips.filter(trip=>result.acceptedIds.includes(trip.id)));
        const {refreshAccountTrips}=await import('../my-trip/store');
        await refreshAccountTrips();
        return result;
      }
      if (kind==='delete') {
        if (input.kakao) {
          const result = await post('/kakao',{mode:'delete',confirm:true});
          window.location.assign(result.url);
          return {redirecting:true};
        }
        await post('/delete',{confirm:true,password:input.password});
        return refresh(true);
      }
      if (kind==='linkKakao') {
        const result = await post('/kakao',{mode:'link',locale,password:input.get('password')});
        window.location.assign(result.url);
        return {redirecting:true};
      }
      if (kind==='revoke' || kind==='revokeAll') {
        const result=await post('/sessions/revoke',kind==='revokeAll'?{all:true}:{id:input.id});
        if (kind==='revokeAll') await refresh(true);
        return result;
      }
      throw new CustomerError('CUSTOMER_UNAVAILABLE',503);
    },
  };
}

