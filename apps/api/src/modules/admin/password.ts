import { argon2, randomBytes, timingSafeEqual } from 'node:crypto';
import { ApiError } from '../../shared/errors.ts';

export const passwordProfile = { memory: 65536, passes: 3, parallelism: 4 };
let pending = 0;

export function validatePassword(password: string) {
  if ([...password].length < 15 || Buffer.byteLength(password) > 1024) throw new ApiError(422, 'INVALID_PASSWORD');
}

export function derivePassword(password: string, nonce: Buffer, profile = passwordProfile) {
  if (pending >= 2) throw new ApiError(503, 'AUTH_WORKLOAD_SATURATED');
  pending++;
  return new Promise<Buffer>((resolve, reject) => {
    argon2('argon2id', { message: Buffer.from(password), nonce, tagLength: 32, ...profile }, (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
  }).finally(() => { pending--; });
}

const encode = (buffer: Buffer) => buffer.toString('base64').replace(/=+$/, '');
export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const result = await derivePassword(password, salt);
  const { memory, passes, parallelism } = passwordProfile;
  return ['$argon2id$v=19', 'm=' + memory + ',t=' + passes + ',p=' + parallelism, encode(salt), encode(result)].join('$');
}

export async function verifyPassword(password: string, stored?: string) {
  if (!stored) {
    await derivePassword(password, Buffer.alloc(16));
    return { valid: false, rehash: false };
  }
  const parsed = /^\$argon2id\$v=19\$m=(\d+),t=(\d+),p=(\d+)\$([A-Za-z0-9+/]{22})\$([A-Za-z0-9+/]{43})$/.exec(stored);
  if (!parsed) throw new Error('Invalid password record');
  const [memory, passes, parallelism] = parsed.slice(1, 4).map(Number);
  if (memory > 131072 || passes < 1 || passes > 8 || parallelism < 1 || parallelism > 8 || memory < 8 * parallelism) throw new Error('Unsupported password profile');
  const result = await derivePassword(password, Buffer.from(parsed[4], 'base64'), { memory, passes, parallelism });
  return {
    valid: timingSafeEqual(result, Buffer.from(parsed[5], 'base64')),
    rehash: memory <= passwordProfile.memory && passes <= passwordProfile.passes && parallelism <= passwordProfile.parallelism
      && (memory < passwordProfile.memory || passes < passwordProfile.passes || parallelism < passwordProfile.parallelism),
  };
}
