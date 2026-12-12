import { createCipheriv, createDecipheriv, randomBytes, randomUUID } from 'node:crypto';
import { unlink } from 'node:fs/promises';
import type { Pool, PoolClient } from 'pg';
import { transaction } from '../../database/pool.ts';
import { customerAvatarPath } from '../catalog/media-storage.ts';
import { digest } from './security.ts';
import type { CustomerMail, CustomerOptions } from './options.ts';

export async function enqueue(db:PoolClient,options:CustomerOptions,owner:string,message:CustomerMail,token?:string) {
  if(!options.deliver)return;
  if(!options.mailKey)return options.deliver(message);
  const id=randomUUID(),iv=randomBytes(12);
  const cipher=createCipheriv('aes-256-gcm',options.mailKey,iv);
  cipher.setAAD(Buffer.from(id));
  const payload=Buffer.concat([iv,cipher.update(JSON.stringify(message)),cipher.final(),cipher.getAuthTag()]);
  await db.query('INSERT INTO superez_customer.delivery(id,customer_id,challenge_digest,payload) VALUES($1,$2,$3,$4)',
    [id,owner,token?digest(token):null,payload]);
}

export async function maintainAccounts(pool:Pool,options:CustomerOptions) {
  await pool.query('DELETE FROM superez_customer.challenges WHERE expires_at<=now()');
  await pool.query('DELETE FROM superez_customer.login_attempts WHERE expires_at<=now()');
  await pool.query('DELETE FROM superez_customer.sessions WHERE expires_at<=now()');
  await pool.query('DELETE FROM superez_customer.delivery WHERE expires_at<=now()');
  if(options.allowDeletion && options.avatarRetentionDays!==undefined) {
    await transaction(pool,async db=>{
      const {rows:files}=await db.query(`SELECT r.* FROM superez_customer.retired_avatars r
        JOIN superez_customer.accounts a ON a.id=r.customer_id
        WHERE r.retired_at<=now()-make_interval(days=>$1) AND a.avatar_key IS DISTINCT FROM r.media_key
        ORDER BY r.retired_at LIMIT 25 FOR UPDATE OF a,r SKIP LOCKED`,[options.avatarRetentionDays]);
      for(const file of files) {
        await unlink(customerAvatarPath(file.media_key,file.mime)).catch(error=>{if(error.code!=='ENOENT')throw error;});
        await db.query('DELETE FROM superez_customer.retired_avatars WHERE media_key=$1',[file.media_key]);
      }
    });
  }
}

export async function dispatchMail(pool:Pool,options:CustomerOptions) {
  if(!options.mailKey||!options.deliver)return false;
  const {rows:[job]}=await pool.query(`UPDATE superez_customer.delivery SET attempts=attempts+1,next_at=now()+interval '1 minute'
    WHERE id=(SELECT id FROM superez_customer.delivery WHERE next_at<=now() AND expires_at>now()
      ORDER BY next_at LIMIT 1 FOR UPDATE SKIP LOCKED) RETURNING id,payload,attempts`);
  if(!job)return false;
  try {
    const bytes:Buffer=job.payload;
    const decipher=createDecipheriv('aes-256-gcm',options.mailKey,bytes.subarray(0,12));
    decipher.setAAD(Buffer.from(job.id));
    decipher.setAuthTag(bytes.subarray(-16));
    const message=JSON.parse(Buffer.concat([decipher.update(bytes.subarray(12,-16)),decipher.final()]).toString());
    await options.deliver(message,job.id);
    await pool.query('DELETE FROM superez_customer.delivery WHERE id=$1',[job.id]);
    return true;
  } catch {
    await pool.query('UPDATE superez_customer.delivery SET next_at=now()+make_interval(secs=>$2) WHERE id=$1',
      [job.id,Math.min(3600, 5*2**Math.min(10,job.attempts))]);
    throw Error('Customer delivery deferred');
  }
}
