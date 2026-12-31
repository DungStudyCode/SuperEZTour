async function sendOnce(attempt) {
  const { submitConsultationAttempt } = await import('./consultationApiService.js');
  if (attempt.quoteChannel) {
    const { kind, slug } = attempt.quoteChannel;
    const { traveler, entry, myTrip, trip, privacy } = JSON.parse(attempt.body);
    const selection = myTrip.items[0].configuration;
    const body = {
      name: traveler.name,
      email: traveler.contact.value,
      locale: entry.locale,
      consent: privacy.accepted,
      version: privacy.policyVersion,
      attempt: attempt.key,
      ...(kind === 'stay'
        ? {
            ...trip.guests,
            roomId: selection.roomTypeId ?? null,
            notes: trip.specialRequests || '',
            ...(selection.checkIn && { checkIn: selection.checkIn, checkOut: selection.checkOut }),
          }
        : { trip: myTrip }),
    };
    const response = await fetch(
      '/api/v1/catalog/products/' + encodeURIComponent(slug) + '/' + kind + '-quote',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Customer-Id': attempt.customerId },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(20000),
      },
    );
    if (response.status === 401) return { state: 'reauth' };
    if (response.status === 403) return { state: 'rejected', issue: 'forbidden' };
    const data = await response.json();
    if (response.ok && /^SEZ-[A-F0-9]{32}$/.test(data.reference))
      return { state: 'success', receipt: { reference: data.reference, quote: true } };
    if (response.status === 422) return { state: 'validation', fields: data.error?.fields };
    if (response.status === 409) return { state: 'conflict' };
    return { state: 'unknown' };
  }
  return submitConsultationAttempt(attempt, { version: attempt.version });
}

export const retryable = new Set(['unknown', 'unavailable', 'limited']);
export const locksDraft = (state) =>
  ['submitting', 'success', 'conflict'].includes(state) || retryable.has(state);

export function createConsultationAttempts({
  publish,
  accepted,
  transport = sendOnce,
  key = () => crypto.randomUUID(),
  now = Date.now,
}) {
  const active = new Map();
  // Persist only opaque attempt keys. Never serialize contact details or request bodies.
  function marker(id, action, value) {
    try {
      const storage = globalThis.sessionStorage;
      const slot = 'sez.consult.pending:' + id;
      if (action === 'write') storage?.setItem(slot, value);
      if (action === 'clear') storage?.removeItem(slot);
      return storage?.getItem(slot);
    } catch {
      return null;
    }
  }
  function update(id, value) {
    if (!value || ['success', 'validation', 'rejected'].includes(value.state)) marker(id, 'clear');
    if (value) active.set(id, value);
    else active.delete(id);
    // Only presentation metadata leaves the coordinator. The serialized body stays in its closure.
    if (!value) publish(id, null);
    else {
      const {
        key: _key,
        body: _body,
        quoteChannel: _channel,
        ...presentation
      } = value;
      publish(id, presentation);
    }
  }
  async function send(id, attempt) {
    const running = Object.freeze({ ...attempt, state: 'submitting' });
    update(id, running);
    let result;
    try {
      result = await transport(running);
    } catch {
      result = { state: 'unknown' };
    }
    if (active.get(id) !== running) return;
    if (result.state === 'reauth') {
      globalThis.dispatchEvent?.(new Event('customer-session-changed'));
      result = { state: 'rejected', issue: 'expired' };
    }
    if (result.state === 'success') {
      update(id, { state: 'success', receipt: result.receipt, ...(running.customerId && {customerId:running.customerId}) });
      accepted(id, running.draftId);
    } else if (['validation', 'rejected'].includes(result.state) && !running.possiblyCommitted) {
      update(id, { ...result, draftId: running.draftId });
    } else if (['validation', 'rejected'].includes(result.state)) {
      // This retry was rejected, but a previous request could have persisted.
      update(id, { ...running, state: 'unknown', requestId: result.requestId });
    } else {
      update(id, {
        ...running,
        ...result,
        possiblyCommitted:
          running.possiblyCommitted || result.state === 'unknown' || result.state === 'unavailable',
      });
    }
  }
  return {
    submit(id, payload, customerId, quoteChannel, currency) {
      if (locksDraft(active.get(id)?.state)) return;
      const pending = marker(id, 'read');
      const attemptKey = pending || key();
      marker(id, 'write', attemptKey);
      return send(id, {
        key: attemptKey,
        quoteChannel,
        currency,
        possiblyCommitted: !!pending,
        draftId: payload.requestId,
        body: JSON.stringify(payload),
        version: payload.schemaVersion,
        customerId,
      });
    },
    retry(id) {
      const attempt = active.get(id);
      if (!retryable.has(attempt?.state) || (attempt.retryAt && attempt.retryAt > now())) return;
      return send(id, attempt);
    },
    clearValidation(id) {
      if (['validation', 'rejected'].includes(active.get(id)?.state)) update(id, null);
    },
    canEdit(id) {
      return !locksDraft(active.get(id)?.state);
    },
    reset(id) {
      if (active.get(id)?.state === 'submitting') return false;
      update(id, null);
      return true;
    },
  };
}
