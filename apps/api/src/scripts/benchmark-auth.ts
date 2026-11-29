import { performance, monitorEventLoopDelay } from 'node:perf_hooks';
import { cpus, totalmem } from 'node:os';
import { randomBytes } from 'node:crypto';
import { buildApp } from '../app.ts';
import { loadConfig } from '../config/env.ts';
import { derivePassword, hashPassword, passwordProfile, verifyPassword } from '../modules/admin/password.ts';

if (process.env.NODE_ENV !== 'test') throw new Error('Use an isolated test database');
const app = await buildApp(loadConfig(process.env), { logStream:{ write() {} } });
const value = randomBytes(32).toString('hex');
const round = (ms: number) => Math.round(ms * 10) / 10;
async function measure<T>(work: () => Promise<T>) {
  const start = performance.now();
  return { result: await work(), ms: round(performance.now() - start) };
}
async function sample() {
  const { result, ms } = await measure(() => app.inject('/health/ready'));
  if (result.statusCode !== 200) throw new Error('Baseline API readiness failed');
  return ms;
}

try {
  const singleHash = await measure(() => hashPassword(value));
  const singleVerify = await measure(() => verifyPassword(value, singleHash.result));
  await sample();
  const baseline = await sample();
  const eventLoop = monitorEventLoopDelay({ resolution: 10 });
  eventLoop.enable();
  const initialRss = process.memoryUsage().rss;
  let peak = initialRss;
  const timer = setInterval(() => { peak = Math.max(peak, process.memoryUsage().rss); }, 5);
  const begin = process.cpuUsage();
  let saturated = false;
  try {
    const concurrent = await measure(async () => {
      const burst = [verifyPassword(value, singleHash.result), verifyPassword(value, singleHash.result)];
      try { await derivePassword(value, Buffer.alloc(16)); }
      catch (error) { saturated = error instanceof Error && error.message === 'AUTH_WORKLOAD_SATURATED'; }
      const samples = [];
      for (let i = 0; i < 10; i++) samples.push(await sample());
      await Promise.all(burst);
      return samples;
    });
    const cpu = process.cpuUsage(begin);
    console.log(JSON.stringify({
      node:process.version, cpu:cpus()[0]?.model.trim(), logicalCpuCount:cpus().length,
      physicalMemoryMiB:Math.round(totalmem()/1048576), profile:passwordProfile, hashMs:singleHash.ms,
      verifyMs:singleVerify.ms, twoConcurrentMs:concurrent.ms, peakRssDeltaMiB:round((peak-initialRss)/1048576),
      processCpuMs:round((cpu.user+cpu.system)/1000), baselineReadyMs:baseline,
      peakLoadedReadyMs:Math.max(...concurrent.result), eventLoopP99Ms:round(eventLoop.percentile(99)/1e6), thirdJobRejected:saturated,
    }, null, 2));
  } finally {
    clearInterval(timer);
    eventLoop.disable();
  }
} finally { await app.close(); }
