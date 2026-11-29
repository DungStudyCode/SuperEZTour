import { testConfig } from '../fixtures/setup.ts';
import { guardedUrl, registration } from './database-target-guard.ts';
import type { TestRole } from './database-target-guard.ts';

const variables = {
  runtime: 'INTEGRATION_DATABASE_URL',
  migrator: 'INTEGRATION_MIGRATION_URL',
  cleanup: 'INTEGRATION_CLEANUP_URL',
} as const;

export async function disposableConfig(role: TestRole, override: NodeJS.ProcessEnv = {}) {
  const record = await registration();
  const url = guardedUrl(process.env[variables[role]],record,role);
  // Only the test harness may supply a different database after verifying disposable registration.
  const config = testConfig(undefined,override);
  return { record, config:{ ...config,database:{...config.database,connectionString:url} } };
}
