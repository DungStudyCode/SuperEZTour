import type {PoolClient} from 'pg';
import {ApiError} from '../../shared/errors.ts';
import {isValidIsoDate} from './tour-pricing.ts';

type DB=Pick<PoolClient,'query'>;
const text=(maxLength:number)=>({type:'string',maxLength});
const name={type:'string',pattern:'^[a-z0-9-]{0,64}$'};
const fields={altVi:text(600),altKo:text(600),tags:text(500),author:text(200),source:text(1000),license:text(400),destination:name,category:name};
const revision={type:'integer',minimum:0};
export const metadataSchema={type:'object',additionalProperties:false,required:['revision','action'],
 properties:{...fields,revision,action:{enum:['save','remove','restore']}}};
export const placementSchema={type:'object',additionalProperties:false,required:['revision','slot','assetId'],
 properties:{revision,slot:{type:'string',pattern:'^(homepage|website|destination:[a-z0-9-]{1,64})$'},
 assetId:{type:['string','null'],pattern:'^[a-f0-9]{64}$'}}};
export const mediaQuery={type:'object',additionalProperties:false,properties:{
 q:text(100),place:name,prefer:name,page:{type:'string',pattern:'^[1-9][0-9]{0,3}$'},kind:{enum:['image','video']},
 destination:name,category:name,from:text(10),to:text(10),trash:{enum:['1','0']}}};

const metadata=`coalesce(m.revision,0) AS revision,m.alt_vi AS "altVi",m.alt_ko AS "altKo",
 m.source,m.license,m.tags,m.author,m.destination,m.category,m.removed_at AS "removedAt"`;
const assets=`superez_catalog.media_assets a LEFT JOIN superez_catalog.media_metadata m ON m.asset_id=a.id`;
export async function listMedia(db:DB,query:Record<string,string>){
 const {q='',page='1',kind='',destination='',category='',from='',to='',trash='0'}=query;
 if((from&&!isValidIsoDate(from))||(to&&!isValidIsoDate(to))||(from&&to&&from>to))throw new ApiError(422,'INVALID_DATE');
 const args:unknown[]=[kind,from||null,to||null];
 const where=[trash==='1'?'m.removed_at IS NOT NULL':'m.removed_at IS NULL',
   "($1='' OR a.mime LIKE $1||'/%')",
   "($2::date IS NULL OR a.created_at>=($2::date::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh'))",
   "($3::date IS NULL OR a.created_at<(($3::date+1)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh'))"];
 const bind=(s:string)=>'$'+args.push(s);
 for(const [field,value] of [['destination',destination],['category',category]])if(value){
   const param=bind(value);
   where.push(`(m.${field}=${param} OR (coalesce(m.${field},'')='' AND strpos(regexp_replace(lower(a.filename),'[^a-z0-9]','','g'),replace(${param},'-',''))>0) OR a.id IN (SELECT asset_id FROM superez_catalog.media_usage WHERE ${field}=${param}))`);
 }
 if(q.trim()){
   const search=bind(q.trim());
   const place=query.place?bind(query.place):null;
   where.push(`(${place?"(coalesce(m.destination,'')='' AND strpos(regexp_replace(lower(a.filename),'[^a-z0-9]','','g'),replace("+place+",'-',''))>0) OR m.destination="+place+' OR a.id IN (SELECT asset_id FROM superez_catalog.media_usage WHERE destination='+place+') OR ':''}strpos(lower(concat_ws(' ',a.filename,m.tags,m.alt_vi,m.alt_ko,m.author,m.source,m.license,m.destination,m.category)),lower(${search}))>0
    OR a.id IN (SELECT asset_id FROM superez_catalog.media_usage WHERE strpos(lower(concat_ws(' ',label,destination,category)),lower(${search}))>0))`);
 }
 const sql=' FROM '+assets+' WHERE '+where.join(' AND ');
 const {rows:[totals]}=await db.query('SELECT count(*)::int AS count,coalesce(sum(a.byte_size),0)::text AS bytes'+sql,args);
 const preferred=query.prefer&&!destination?bind(query.prefer):null;
 const order=preferred?`CASE WHEN m.destination=${preferred}
   OR a.id IN (SELECT asset_id FROM superez_catalog.media_usage WHERE destination=${preferred})
   OR (coalesce(m.destination,'')='' AND strpos(regexp_replace(lower(a.filename),'[^a-z0-9]','','g'),replace(${preferred},'-',''))>0)
   THEN 0 ELSE 1 END,`:'';
 const {rows}=await db.query(`SELECT a.id,a.filename,a.mime,a.width,a.height,a.byte_size AS bytes,a.created_at AS "createdAt",${metadata}
   ${sql} ORDER BY ${order}a.created_at DESC,a.id LIMIT 31 OFFSET $${args.length+1}`,[...args,(Number(page)-1)*30]);
 return {filtersVersion:1,items:rows.slice(0,30),hasMore:rows.length>30,totals};
}
export async function mediaDetails(db:DB,id:string){
 const {rows:[item]}=await db.query(`SELECT ${metadata} FROM ${assets} WHERE a.id=$1`,[id]);
 if(!item)throw new ApiError(404,'NOT_FOUND');
 const {rows:usage}=await db.query(`SELECT DISTINCT area,ref_id AS id,label,destination,category
   FROM superez_catalog.media_usage WHERE asset_id=$1 ORDER BY area,label`,[id]);
 return {...item,usage};
}
type Edit={revision:number;action:string}&Partial<Record<keyof typeof fields,string>>;
export async function editMedia(db:PoolClient,actor:string,id:string,input:Edit){
 await db.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))',[id]);
 const current=await mediaDetails(db,id);
 if(input.revision!==current.revision)throw new ApiError(409,'STALE_REVISION');
 if(input.action==='remove'&&current.usage.length)throw new ApiError(409,'MEDIA_IN_USE');
 const next=input.action==='save'?{...current,...input}:current;
 const removed=input.action==='save'?current.removedAt:input.action==='remove'?new Date():null;
 await db.query(`INSERT INTO superez_catalog.media_metadata(asset_id,updated_by,removed_at,alt_vi,alt_ko,tags,author,source,license,destination,category)
   VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
   ON CONFLICT(asset_id) DO UPDATE SET updated_by=$2,updated_at=now(),removed_at=$3,alt_vi=$4,alt_ko=$5,tags=$6,author=$7,source=$8,license=$9,destination=$10,category=$11,
   revision=superez_catalog.media_metadata.revision+1`,[id,actor,removed,...Object.keys(fields).map(key=>(next[key]??'').trim())]);
 return mediaDetails(db,id);
}
export async function placements(db:DB){
 return {items:(await db.query('SELECT slot,asset_id AS "assetId",revision FROM superez_catalog.media_placements')).rows};
}
export async function setPlacement(db:PoolClient,actor:string,x:{assetId:string|null;slot:string;revision:number}){
 if(x.slot.startsWith('destination:')&&!(await db.query('SELECT 1 FROM superez_catalog.destinations WHERE id=$1',[x.slot.slice(12)])).rowCount)throw new ApiError(422,'INVALID_DESTINATION');
 if(x.assetId){
   await db.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))',[x.assetId]);
   if(!(await db.query(`SELECT 1 FROM ${assets} WHERE a.id=$1 AND a.mime LIKE 'image/%' AND m.removed_at IS NULL`,[x.assetId])).rowCount)
     throw new ApiError(422,'INVALID_MEDIA_ID');
 }
 const args=[x.slot,x.assetId,actor];
 const result=x.revision===0?await db.query('INSERT INTO superez_catalog.media_placements(slot,asset_id,updated_by) VALUES($1,$2,$3) ON CONFLICT DO NOTHING',args):
   await db.query('UPDATE superez_catalog.media_placements SET asset_id=$2,updated_by=$3,revision=revision+1 WHERE slot=$1 AND revision=$4',[...args,x.revision]);
 if(!result.rowCount)throw new ApiError(409,'STALE_REVISION');
 return placements(db);
}
