import sharp from 'sharp';
import {Input,BufferSource,MP4,WEBM} from 'mediabunny';
import { createHash, randomUUID } from 'node:crypto';
import { link, mkdir, readFile, statfs, unlink, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { inflate } from 'node:zlib';
import { promisify } from 'node:util';
import type { PoolClient } from 'pg';
import { ApiError } from '../../shared/errors.ts';

export const maxImageUploadBytes = 5 * 1024 * 1024; // 5 MiB for PNG / JPEG / WebP
export const maxVideoUploadBytes = 25 * 1024 * 1024; // 25 MiB for MP4 / WebM
export const maxUploadBytes = maxVideoUploadBytes;
export const mediaKey = { type: 'string', pattern: '^[a-f0-9]{64}$' };

export type SupportedMediaMime = 'image/png' | 'image/jpeg' | 'image/webp' | 'video/mp4' | 'video/webm';

const MIME_EXT: Record<SupportedMediaMime, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
  'video/mp4': '.mp4',
  'video/webm': '.webm',
};

const inflateAsync = promisify(inflate);
const pngSignature = Buffer.from('89504e470d0a1a0a', 'hex');
const invalid = () => new ApiError(422, 'INVALID_MEDIA_IMAGE');
const invalidVideo = () => new ApiError(422, 'INVALID_MEDIA_VIDEO');

const crcTable = Uint32Array.from({ length: 256 }, (_, i) => {
  for (let bit = 0; bit < 8; bit++) i = i & 1 ? 0xedb88320 ^ (i >>> 1) : i >>> 1;
  return i >>> 0;
});

function crc32(value: Buffer) {
  let crc = 0xffffffff;
  for (const byte of value) crc = crcTable[(crc ^ byte) & 255] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

// Validate non-interlaced 8-bit RGB/RGBA PNG and strip ancillary metadata chunks for display variant
export async function validatePng(original: Buffer) {
  if (original.length > maxImageUploadBytes || !original.subarray(0, 8).equals(pngSignature)) throw invalid();
  let width = 0;
  let height = 0;
  let channels = 0;
  let ended = false;
  const image: Buffer[] = [pngSignature];
  const segments: Buffer[] = [];
  for (let offset = 8; offset + 12 <= original.length; ) {
    const length = original.readUInt32BE(offset);
    const end = offset + 12 + length;
    if (end > original.length) throw invalid();
    const type = original.toString('ascii', offset + 4, offset + 8);
    const bytes = original.subarray(offset + 8, end - 4);
    if (crc32(original.subarray(offset + 4, end - 4)) !== original.readUInt32BE(end - 4)) throw invalid();
    if (offset === 8 && type !== 'IHDR') throw invalid();
    if (type === 'IHDR') {
      if (offset !== 8 || length !== 13) throw invalid();
      width = bytes.readUInt32BE(0);
      height = bytes.readUInt32BE(4);
      channels = bytes[9] === 2 ? 3 : bytes[9] === 6 ? 4 : 0;
      if (!width || !height || width > 4096 || height > 4096 || bytes[8] !== 8 || !channels || bytes[10] || bytes[11] || bytes[12]) {
        throw invalid();
      }
    } else if (type === 'IDAT') {
      segments.push(bytes);
    } else if (type === 'IEND') {
      if (length !== 0 || end !== original.length) throw invalid();
      ended = true;
    } else if (!/^[a-z][A-Za-z]{3}$/.test(type) || type === 'tRNS') {
      throw invalid();
    }
    if (['IHDR', 'IDAT', 'IEND'].includes(type)) image.push(original.subarray(offset, end));
    offset = end;
  }
  if (!ended || !segments.length) throw invalid();
  const rowBytes = width * channels + 1;
  const expected = rowBytes * height;
  const pixels = await inflateAsync(Buffer.concat(segments), { maxOutputLength: expected }).catch(() => {
    throw invalid();
  });
  if (pixels.length !== expected) throw invalid();
  for (let offset = 0; offset < pixels.length; offset += rowBytes) if (pixels[offset] > 4) throw invalid();
  return { width, height, mime: 'image/png' as const, safe: Buffer.concat(image) };
}

// Validate JPEG magic bytes (FF D8 FF), EOI trailer, and parse SOF marker dimensions
export function validateJpeg(original: Buffer) {
  if (original.length < 4 || original.length > maxImageUploadBytes) throw invalid();
  if (original[0] !== 0xff || original[1] !== 0xd8 || original[2] !== 0xff) throw invalid();
  let offset = 2;
  let width = 0;
  let height = 0;
  while (offset + 4 <= original.length) {
    if (original[offset] !== 0xff) {
      offset++;
      continue;
    }
    while (offset < original.length && original[offset] === 0xff) offset++;
    if (offset >= original.length) break;
    const marker = original[offset++];
    if (marker === 0xd9 || marker === 0xda) break; // EOI or SOS
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8)) continue;
    if (offset + 2 > original.length) throw invalid();
    const len = original.readUInt16BE(offset);
    if (len < 2 || offset + len > original.length) throw invalid();
    // Baseline/Extended/Progressive SOF0..SOF3
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2 || marker === 0xc3) {
      if (len < 7) throw invalid();
      height = original.readUInt16BE(offset + 3);
      width = original.readUInt16BE(offset + 5);
      break;
    }
    offset += len;
  }
  if (!width || !height || width > 4096 || height > 4096) throw invalid();
  return { width, height, mime: 'image/jpeg' as const, safe: original };
}

// Validate WebP RIFF container and parse VP8 / VP8L / VP8X dimensions
export function validateWebp(original: Buffer) {
  if (original.length < 30 || original.length > maxImageUploadBytes) throw invalid();
  if (original.toString('ascii', 0, 4) !== 'RIFF' || original.toString('ascii', 8, 12) !== 'WEBP') throw invalid();
  const chunk = original.toString('ascii', 12, 16);
  let width = 0;
  let height = 0;
  if (chunk === 'VP8X' && original.length >= 30) {
    width = 1 + (original[24] | (original[25] << 8) | (original[26] << 16));
    height = 1 + (original[27] | (original[28] << 8) | (original[29] << 16));
  } else if (chunk === 'VP8 ' && original.length >= 30) {
    width = original.readUInt16LE(26) & 0x3fff;
    height = original.readUInt16LE(28) & 0x3fff;
  } else if (chunk === 'VP8L' && original.length >= 25 && original[20] === 0x2f) {
    const bits = original.readUInt32LE(21);
    width = (bits & 0x3fff) + 1;
    height = ((bits >>> 14) & 0x3fff) + 1;
  } else {
    throw invalid();
  }
  if (!width || !height || width > 4096 || height > 4096) throw invalid();
  return { width, height, mime: 'image/webp' as const, safe: original };
}

// Validate MP4 ISO BMFF ftyp signature
export function validateMp4(original: Buffer) {
  if (original.length < 16 || original.length > maxVideoUploadBytes) throw invalidVideo();
  const boxSize = original.readUInt32BE(0);
  const boxType = original.toString('ascii', 4, 8);
  const brand = original.toString('ascii', 8, 12);
  if (boxType !== 'ftyp' || boxSize < 16 || boxSize > original.length) throw invalidVideo();
  if (!/^[A-Za-z0-9 _-]{4}$/.test(brand)) throw invalidVideo();
  return { width: 0, height: 0, mime: 'video/mp4' as const, safe: original };
}

// Validate WebM EBML header signature (1A 45 DF A3)
export function validateWebm(original: Buffer) {
  if (original.length < 32 || original.length > maxVideoUploadBytes) throw invalidVideo();
  if (original[0] !== 0x1a || original[1] !== 0x45 || original[2] !== 0xdf || original[3] !== 0xa3) throw invalidVideo();
  return { width: 0, height: 0, mime: 'video/webm' as const, safe: original };
}

const base = () => resolve(process.env.SUPEREZ_MEDIA_DIRECTORY ?? '.local/media-storage');

function storagePath(key: string, variant: string, mime: SupportedMediaMime = 'image/png') {
  if (!/^[a-f0-9]{64}$/.test(key)) throw invalid();
  return join(base(), variant, key + (MIME_EXT[mime] ?? '.png'));
}

async function putFile(key: string, variant: 'original' | 'display' | 'thumbnail', mime: SupportedMediaMime, data: Buffer) {
  const directory = join(base(), variant);
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const temporary = join(directory, randomUUID() + '.tmp');
  try {
    await writeFile(temporary, data, { flag: 'wx', mode: 0o600 });
    await link(temporary, storagePath(key, variant, mime)).catch((error: NodeJS.ErrnoException) => {
      if (error.code !== 'EEXIST') throw error;
    });
  } finally {
    await unlink(temporary).catch(() => {});
  }
}

let activeDecoders = 0;

export async function prepareMedia(filename: string, encoded: string) {
  const bytes = Buffer.from(encoded, 'base64');
  if (!bytes.length || bytes.length > maxVideoUploadBytes || bytes.toString('base64') !== encoded) throw invalid();
  const cleanName = filename.trim();
  if (!cleanName || cleanName.length > 180 || /[\u0000-\u001f\u007f/\\<>]/.test(cleanName)) throw invalid();
  if (activeDecoders >= 4) throw new ApiError(503, 'MEDIA_DECODER_BUSY');
  activeDecoders++;
  try {
    let decoded: { width: number; height: number; mime: SupportedMediaMime; safe: Buffer };
    if (bytes.length >= 8 && bytes.subarray(0, 8).equals(pngSignature)) {
      decoded = await validatePng(bytes);
    } else if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
      decoded = validateJpeg(bytes);
    } else if (bytes.length >= 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') {
      decoded = validateWebp(bytes);
    } else if (bytes.length >= 12 && bytes.toString('ascii', 4, 8) === 'ftyp') {
      decoded = validateMp4(bytes);
    } else if (bytes.length >= 4 && bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) {
      decoded = validateWebm(bytes);
    } else {
      throw invalid();
    }
    let thumbnail:Buffer|undefined;
    if(decoded.mime.startsWith('video/')){
      const input=new Input({formats:[decoded.mime==='video/mp4'?MP4:WEBM],source:new BufferSource(Uint8Array.from(bytes))});
      try{
        const track=await input.getPrimaryVideoTrack();
        if(!track)throw invalidVideo();
        decoded.width=await track.getDisplayWidth();
        decoded.height=await track.getDisplayHeight();
        if(!(decoded.width>0&&decoded.height>0&&decoded.width*decoded.height<=33554432))throw invalidVideo();
      }catch{throw invalidVideo()}finally{input.dispose()}
    }else{
      try{thumbnail=await makeThumbnail(decoded.safe)}catch{throw invalid()}
    }
    return {
      ...decoded,thumbnail,
      bytes,
      filename: cleanName,
      id: createHash('sha256').update(bytes).digest('hex'),
    };
  } finally {
    activeDecoders--;
  }
}

export async function saveMedia(
  db: PoolClient,
  actor: string,
  upload: Awaited<ReturnType<typeof prepareMedia>>
) {
  await db.query("SELECT pg_advisory_xact_lock(hashtextextended('catalog.media.upload',0))");
  const existing = await db.query<{ id: string; filename: string; mime: SupportedMediaMime; width: number; height: number; byte_size: number }>(
    'SELECT id, filename, mime, width, height, byte_size FROM superez_catalog.media_assets WHERE id=$1',
    [upload.id]
  );
  const duplicate = Boolean(existing.rowCount);
  if (!duplicate) {
    const limit = Number(process.env.SUPEREZ_MEDIA_QUOTA_BYTES ?? 1073741824); // 1 GiB default quota
    if (!Number.isSafeInteger(limit) || limit < maxImageUploadBytes) throw new ApiError(503, 'MEDIA_STORAGE_UNAVAILABLE');
    const {
      rows: [usage],
    } = await db.query('SELECT coalesce(sum(byte_size),0)::text AS bytes FROM superez_catalog.media_assets');
    if ((Number(usage.bytes) + upload.bytes.length) * 2 > limit) throw new ApiError(422, 'MEDIA_STORAGE_QUOTA');
    await mkdir(base(), { recursive: true, mode: 0o700 });
    const disk = await statfs(base(), { bigint: true });
    if (disk.bavail * disk.bsize < BigInt(upload.bytes.length * 2 + maxImageUploadBytes)) {
      throw new ApiError(503, 'MEDIA_STORAGE_UNAVAILABLE');
    }
  }
  await putFile(upload.id, 'original', upload.mime, upload.bytes);
  await putFile(upload.id, 'display', upload.mime, upload.safe);
  if(!duplicate&&upload.thumbnail)await putFile(upload.id,'thumbnail','image/webp',upload.thumbnail);
  await db.query(
    `INSERT INTO superez_catalog.media_assets(id,filename,mime,byte_size,width,height,created_by)
     VALUES($1,$2,$3,$4,$5,$6,$7) ON CONFLICT(id) DO NOTHING`,
    [upload.id, upload.filename, upload.mime, upload.bytes.length, upload.width, upload.height, actor]
  );
  if(duplicate)await db.query(`UPDATE superez_catalog.media_metadata SET removed_at=NULL,revision=revision+1,
    updated_by=$2,updated_at=now() WHERE asset_id=$1 AND removed_at IS NOT NULL`,[upload.id,actor]);
  const row = existing.rows[0];
  return {
    id: upload.id,
    duplicate,
    filename: row?.filename ?? upload.filename,
    mime: row?.mime ?? upload.mime,
    width: row?.width ?? upload.width,
    height: row?.height ?? upload.height,
    bytes: row?.byte_size ?? upload.bytes.length,
  };
}

export async function readDisplay(key: string, mime: SupportedMediaMime = 'image/png') {
  try {
    return await readFile(storagePath(key, 'display', mime));
  } catch (err) {
    // Backward compatibility for legacy .png files
    if (mime !== 'image/png') throw err;
    return readFile(storagePath(key, 'display', 'image/png'));
  }
}

export function customerAvatarPath(key:string,mime:SupportedMediaMime) {
  if(!/^[a-f0-9]{64}$/.test(key)||!['image/png','image/jpeg','image/webp'].includes(mime))throw invalid();
  return storagePath(key,'display',mime);
}

export async function saveCustomerAvatar(customerId: string, upload: Awaited<ReturnType<typeof prepareMedia>>) {
  if (!['image/png','image/jpeg','image/webp'].includes(upload.mime)) throw invalid();
  const key = createHash('sha256').update('customer-avatar:' + customerId + ':').update(upload.bytes).digest('hex');
  await putFile(key,'display',upload.mime,upload.safe);
  return {key,mime:upload.mime};
}

function makeThumbnail(bytes:Buffer){
  return sharp(bytes,{limitInputPixels:40000000,failOn:'error'}).rotate()
    .resize(480,360,{fit:'inside',withoutEnlargement:true}).webp({quality:78}).toBuffer();
}

export async function readThumbnail(key:string,mime:SupportedMediaMime){
  if(!mime.startsWith('image/'))throw invalid();
  const file=storagePath(key,'thumbnail','image/webp');
  try{return await readFile(file)}catch{
    const thumb=await makeThumbnail(await readDisplay(key,mime));
    await putFile(key,'thumbnail','image/webp',thumb);
    return thumb;
  }
}
