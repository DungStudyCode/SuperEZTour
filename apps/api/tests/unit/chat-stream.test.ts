import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { test } from 'node:test';
import type { FastifyInstance, FastifyReply } from 'fastify';
import type { Pool } from 'pg';
import { chatStreams } from '../../src/modules/leads/chat-stream.ts';

test('idle chat sends a heartbeat before the proxy timeout and stops on backpressure', async t => {
  t.mock.timers.enable({ apis: ['setInterval', 'setTimeout'] });
  const frames: string[] = [];
  const db = Object.assign(new EventEmitter(), { query: async () => {} });
  const stream = chatStreams(
    { addHook() {} } as unknown as FastifyInstance,
    { connect: async () => db } as unknown as Pool,
  );
  const end = t.mock.fn();
  const raw = Object.assign(new EventEmitter(), {
    writeHead() {},
    write(frame: string) {
      frames.push(frame);
      return frames.length < 3;
    },
    end,
  });
  await stream({ raw, hijack() {}, getHeaders: () => ({}) } as unknown as FastifyReply, []);
  t.mock.timers.tick(14999);
  assert.deepEqual(frames, ['data: ready\n\n', ': keepalive\n\n']);
  t.mock.timers.tick(10000);
  t.mock.timers.tick(60000);
  assert.equal(frames.length, 3);
  assert.equal(end.mock.callCount(), 1);
});
