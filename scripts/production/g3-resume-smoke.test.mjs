import test from 'node:test';
import assert from 'node:assert/strict';
import { smoke } from './g3-resume-smoke.mjs';

test('identifies protected 502 independently of apex readiness and mTLS denial', async () => {
  const log = [];
  const replies = [{ status: 200, contentType: 'application/json', ready: true }, { status: 502 }, { status: 502 }, { status: 400 }];
  assert.equal(await smoke({
    apex: 'https://apex.example', protectedOrigin: 'https://protected.example',
    attempts: 2, interval: 0, probe: async () => replies.shift(), emit: (row) => log.push(row),
  }), false);
  assert.deepEqual(log.map(({ check, reason, pass }) => [check, reason, pass]), [
    ['apex_readiness', null, true], ['protected_readiness', 'UPSTREAM_BAD_GATEWAY', false],
    ['protected_readiness', 'UPSTREAM_BAD_GATEWAY', false], ['protected_without_device', null, true],
  ]);
});

test('waits for protected readiness but requires canonical marker and mTLS denial', async () => {
  const log = [];
  const replies = [
    { status: 200, contentType: 'application/json', ready: true }, { status: 502 },
    { status: 200, contentType: 'application/json', ready: true, canonical: true, requestId: 'req-1' },
    { status: 400 },
  ];
  assert.equal(await smoke({
    apex: 'https://apex.example', protectedOrigin: 'https://protected.example',
    attempts: 2, interval: 0, probe: async () => replies.shift(), emit: (row) => log.push(row),
  }), true);
  assert.equal(log.find(({ pass, check }) => pass && check === 'protected_readiness').actual.requestId, 'req-1');
});
