import {tierPatch,packageTier,retainPackageTiers} from '../catalog/product-tiers.ts';
import {currencyPolicy,validateSale} from '../catalog/currency.ts';
import {golfPrices,saveMarket} from '../catalog/market-prices.ts';
import type {PoolClient} from 'pg';
import {randomUUID} from 'node:crypto';
import {ApiError} from '../../shared/errors.ts';

type Input=Record<string,unknown>;
function fail(path:string):never{throw new ApiError(422,'VALIDATION_FAILED',[{path,code:'INVALID_GOLF'}])}
function obj(v:unknown):Input{
  if(!v || typeof v!=='object'||Array.isArray(v))fail('document');
  return v as Input;
}
function str(v:unknown,max=500){
  if(v==null)return '';
  if(typeof v!=='string'||v.length>max||/[<>\x00]/.test(v))fail('text');
  return v.normalize('NFC').trim();
}
function list(v:unknown,max=40){
  if(v==null)return [];
  if(!Array.isArray(v)||v.length>max)fail('list');
  return v as unknown[];
}
function pair(v:unknown,required=false,max=500){
  const input=obj(v??{});
  const value={ko:str(input.ko,max),vi:str(input.vi,max)};
  if(required&&(!value.ko||!value.vi))fail('translation');
  return value;
}
function num(v:unknown,max=2147483647){
  if(v===null||v===undefined||v==='')return null;
  if(typeof v!=='number'||!Number.isSafeInteger(v)||v<0||v>max)fail('number');
  return v;
}
function key(v:unknown){
  const k=str(v,80);
  if(!/^[a-z][a-z0-9-]*$/.test(k))fail('key');
  return k;
}
function unique(a:string[],path:string){
  const cleaned=a.filter(Boolean).map(v=>v.toLowerCase().replace(/\s+/g,' '));
  if(new Set(cleaned).size!==cleaned.length)fail(path);
}
export function golfDocument(raw:unknown,live:boolean){
  const x=obj(raw),course=obj(x.course),f=obj(course.facts??{}),loc=obj(course.location??{});
  const destination=key(x.destination),name=pair(x.name,live,180),overview=pair(x.overview,live,4000),summary=pair(x.summary,false,350);
  const gallery=list(x.gallery,30).map(v=>{
    const a=obj(v),id=str(a.id,64);
    if(!/^[0-9a-f]{64}$/.test(id))fail('gallery');
    return {id,key:key(a.key),alt:pair(a.alt)};
  });
  unique(gallery.map(a=>a.id),'gallery');unique(gallery.map(a=>a.key),'gallery');
  const coverId=str(x.coverId),cover=gallery.find(a=>a.id===coverId);
  if((live||coverId)&&!cover)fail('cover');
  const facts={holes:num(f.holes,18),par:num(f.par,200),terrain:pair(f.terrain,live),designer:str(f.designer),
    lengthMeters:num(f.lengthMeters,50000),openedYear:num(f.openedYear,2200),nightGolf:f.nightGolf===true};
  if((facts.holes!==null&&![9,18].includes(facts.holes))||(live&&(!facts.holes||!facts.par)))fail('facts');
  const location={address:pair(loc.address,live),locationNote:pair(loc.locationNote),officialWebsite:str(loc.officialWebsite)};
  const facilities=list(course.facilities).map(v=>{
    const a=obj(v);
    return {key:key(a.key),title:pair(a.title,live),description:pair(a.description),
      assetIds:list(a.assetIds).map(key).filter(id=>gallery.some(g=>g.key===id))};
  });
  unique(facilities.map(a=>a.key),'facilities');
  for(const l of ['ko','vi'] as const)unique(facilities.map(a=>a.title[l]),'facilities');
  const packages=list(course.packages,25).map(v=>{
    const a=obj(v),active=a.active!==false,amount=num(obj(a.price??{}).amount),cost=num(a.cost);
    if(live&&active&&!amount)fail('price');
    return {...packageTier(a),key:key(a.key),title:pair(a.title,live&&active,180),description:pair(a.description),active,
      hotelTransfer:a.hotelTransfer===true,conditions:pair(a.conditions,false,1200),
      includes:list(a.includes).map(b=>pair(b,live&&active)),excludes:list(a.excludes).map(b=>pair(b,live&&active)),
      price:{amount,currency:'VND',unit:'PER_GOLFER',status:'REFERENCE_QUOTE'},cost,supplier:str(a.supplier,200),
      profit:amount!=null&&cost!=null?amount-cost:null};
  });
  unique(packages.map(a=>a.key),'packages');
  const servicePolicy=list(course.servicePolicy).map(v=>{
    const a=obj(v);return {title:pair(a.title,live),description:pair(a.description,live,2000)};
  });
  const placements=list(x.placements,2).map(key);
  if(placements.some(p=>!['destination','marketplace'].includes(p)))fail('placements');
  unique(placements,'placements');
  const pricing={mode:'REFERENCE_PER_GOLFER',currency:'VND',displayPriceLabel:{ko:'1인 기준 예상가',vi:'Giá tham khảo/người'},
    totalPriceLabel:{ko:'예상 총액',vi:'Tổng chi phí dự kiến'},doNotTreatAsOfficialClubRate:true,autoConfirmBooking:false,
    quoteNotice:{ko:'표시된 금액은 Super EZ Tour의 참고 견적입니다. 선택 날짜, 인원, 티타임 및 포함 서비스에 따라 최종 금액을 상담 후 확정합니다.',vi:'Mức giá trên là giá tham khảo của Super EZ Tour. Giá cuối cùng được xác nhận qua tư vấn theo ngày, số người, giờ chơi và dịch vụ.'}};
  const selection={fields:['packageId','date','golferCount','preferredTimeWindow','notes'],
    timeWindows:[{id:'morning',label:{ko:'오전',vi:'Buổi sáng'}},{id:'afternoon',label:{ko:'오후',vi:'Buổi chiều'}},{id:'flexible',label:{ko:'시간 무관',vi:'Linh hoạt'}}],
    actualTeeTime:'CONFIRM_BY_CONSULTATION',allowVehicleSelection:false};
  const common={selection,facts,facilities,servicePolicy,location,pricing,coverAssetId:cover?.key,galleryAssetIds:gallery.map(a=>a.key),
    commonExclusions:list(course.commonExclusions).map(b=>pair(b,live))};
  const visible=packages.filter(p=>p.active&&p.price.amount).map(({cost,supplier,profit,active,...safe})=>safe);
  if(live&&!visible.length)fail('packages');
  const golf={...common,packages:visible};
  if(JSON.stringify(golf).length>12000)fail('contentLength');
  return {document:{name,overview,summary,destination,placements,coverId,gallery,course:{...common,packages}},
    golf,cover,minimum:visible.length?Math.min(...visible.map(v=>v.price.amount!)):null};
}

type DB=Pick<PoolClient,'query'>;
const base="SELECT p.id,p.product_tier AS \"productTier\",p.product_code AS \"productCode\",p.slug,p.publication,p.sales_status AS \"salesStatus\",p.revision,g.document FROM superez_catalog.products p JOIN superez_catalog.golf_management g ON p.id=g.product_id WHERE p.category_id='golf' AND NOT p.illustrative";
export async function golfList(db:DB){
  const {rows}=await db.query(base+" ORDER BY p.updated_at DESC");
  return {items:rows.map(({document,...row})=>{
    const {document:d,minimum}=golfDocument(document,false);
    return {...row,name:d.name,destination:d.destination,coverId:d.coverId,holes:d.course.facts.holes,par:d.course.facts.par,packages:d.course.packages.length,minimum};
  })};
}
export async function golfRead(db:DB,id:string,preview=false){
  const {rows:[row]}=await db.query(base+' AND p.id=$1',[id]);
  if(!row)throw new ApiError(404,'NOT_FOUND');
  const {document:d,golf,minimum}=golfDocument(row.document,false);
  const prices=await golfPrices(db,id);
  if(!preview)return {...row,document:{...d,course:{...d.course,packages:d.course.packages.map(p=>{
    const market=prices.get(p.key);
    return {...p,market:market?{source:market.source??'VND',method:market.method,manualKrw:market.manualKrw,version:market.version}:{method:'automatic',manualKrw:null,version:0}};
  })}}};
  for(const p of golf.packages){
    const market=prices.get(p.key);
    if(market?.method==='manual')Object.assign(p.price,{manualKrw:market.manualKrw});
  }
  const media=d.gallery.map(a=>({id:a.id,kind:'image',url:'/api/v1/admin/catalog/media/'+a.id,alt:a.alt}));
  return {id,categoryId:'golf',slug:row.slug,revision:row.revision,name:d.name,summary:d.summary,overview:d.overview,
    destinationIds:[d.destination],media,cover:media.find(a=>a.id===d.coverId),golf,
    price:{mode:'starting',amount:minimum,currency:'VND',unit:'person-round'},salesStatus:'closed'};
}
export async function prepareGolf(db:PoolClient,body:unknown){
  const input=obj(body),id=input.id?str(input.id):randomUUID();
  if(!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id))fail('id');
  const publication=str(input.publication);
  if(!['published','draft','unpublished'].includes(publication))fail('publication');
  const live=publication==='published';
  if(input.salesStatus!=null&&!['open','closed','inquiry'].includes(String(input.salesStatus)))fail('salesStatus');
  const policy=await currencyPolicy(db);
  for(const raw of list(obj(obj(input.document).course).packages,25)){
    const pkg=obj(raw),price=obj(pkg.price??{});
    if(!pkg.market)continue;
    const market=obj(pkg.market);
    if(price.amount==null&&market.source!=='KRW')continue;
    if(market.source!=null&&market.source!=='VND'&&market.source!=='KRW')fail('price');
    if(!live&&!market.manualKrw&&market.method==='manual')continue;
    const validated=validateSale({...market,amount:price.amount},policy,'price');
    price.amount=validated.amount;
  }
  const {document:d,golf,cover,minimum}=golfDocument(input.document,live);
  if(!(await db.query('SELECT id FROM superez_catalog.destinations WHERE id=$1',[d.destination])).rowCount)fail('destination');
  const ids=d.gallery.map(a=>a.id);
  if(ids.length && (await db.query("SELECT id FROM superez_catalog.media_assets WHERE id=ANY($1::text[]) AND mime LIKE 'image/%'",[ids])).rowCount!==ids.length)fail('gallery');
  return {input,id,publication,live,d,golf,cover,minimum};
}
export async function saveGolf(db:PoolClient,actor:string,body:unknown){
  const {input,id,publication,live,d,golf,cover,minimum}=await prepareGolf(db,body);
  if(input.id){
    const {rows:[existing]}=await db.query(base+' AND p.id=$1 FOR UPDATE OF p',[id]);
    if(!existing||existing.revision!==input.revision)throw new ApiError(409,'STALE_REVISION');
    // Retain legacy metadata from the locked record only, never from an editor submission.
    retainPackageTiers(d.course.packages,existing.document?.course?.packages);
    retainPackageTiers(golf.packages,existing.document?.course?.packages);
    const previousLocation=existing.document?.course?.location;
    for(const key of ['pin','mapsQuery']){
      if(previousLocation && Object.hasOwn(previousLocation,key))Object.assign(d.course.location,{[key]:previousLocation[key]});
    }
  }else{
    await db.query("INSERT INTO superez_catalog.products(id,category_id,slug,primary_destination_id) VALUES($1,'golf',$2,$3)",[id,'golf-'+id,d.destination]);
  }
  const prefix='/api/v1/catalog/media/';
  const {rows:[saved]}=await db.query(`UPDATE superez_catalog.products SET product_tier=CASE WHEN $15::jsonb ? 'productTier' THEN $15::jsonb->>'productTier' ELSE product_tier END,
    name_ko=$2,name_vi=$3,summary_ko=$4,summary_vi=$5,overview_ko=$6,overview_vi=$7,
    primary_destination_id=$8,publication=$9,sales_status=CASE WHEN $9<>'published' THEN 'closed' WHEN $14::text IS NOT NULL THEN $14 WHEN publication=$9 THEN sales_status ELSE 'open' END,
    first_published_at=coalesce(first_published_at,CASE WHEN $9='published' THEN now() END),
    verified_at=CASE WHEN $9='published' THEN now() ELSE verified_at END,
    price_currency='VND',price_amount=$10::integer,price_mode=CASE WHEN $10::integer IS NULL THEN 'quote-only' ELSE 'starting' END,
    price_unit=CASE WHEN $10::integer IS NULL THEN NULL ELSE 'person-round' END,
    cover_url=$11,cover_alt_ko=$12,cover_alt_vi=$13,service_format='flexible'
    WHERE id=$1 AND category_id='golf' RETURNING revision`,
    [id,d.name.ko||null,d.name.vi||null,d.summary.ko||d.name.ko||null,d.summary.vi||d.name.vi||null,
     d.overview.ko||null,d.overview.vi||null,d.destination,publication,minimum,cover?prefix+cover.id:null,
     cover?.alt.ko||d.name.ko||null,cover?.alt.vi||d.name.vi||null,input.salesStatus??null,tierPatch(input)]);
  await db.query('INSERT INTO superez_catalog.golf_management VALUES($1,$2) ON CONFLICT(product_id) DO UPDATE SET document=excluded.document',[id,d]);
  await db.query("DELETE FROM superez_catalog.product_content WHERE product_id=$1 AND heading_vi='golf-travel-v1'",[id]);
  if(golf.packages.length)await db.query("INSERT INTO superez_catalog.product_content(id,product_id,kind,heading_ko,heading_vi,body_ko,body_vi,position) VALUES(gen_random_uuid(),$1,'section','golf-travel-v1','golf-travel-v1',$2,$2,0)",[id,JSON.stringify(golf)]);
  const previous=await db.query('SELECT id,asset_id FROM superez_catalog.product_media WHERE product_id=$1',[id]);
  await db.query('DELETE FROM superez_catalog.product_media WHERE product_id=$1',[id]);
  for(const [i,a] of d.gallery.entries()){
    await db.query("INSERT INTO superez_catalog.product_media(id,product_id,kind,url,alt_ko,alt_vi,position,asset_id) VALUES($7,$1,'image',$2,$3,$4,$5,$6)",
      [id,prefix+a.id,a.alt.ko||d.name.ko||'Golf',a.alt.vi||d.name.vi||'Golf',i,a.id,previous.rows.find(m=>m.asset_id===a.id)?.id??randomUUID()]);
  }
  await db.query("DELETE FROM superez_catalog.product_placements WHERE product_id=$1 AND placement IN ('marketplace','destination') AND NOT (placement=ANY($2::text[]))",[id,d.placements]);
  for(const placement of d.placements)await db.query('INSERT INTO superez_catalog.product_placements(product_id,placement,position) VALUES($1,$2,0) ON CONFLICT DO NOTHING',[id,placement]);
  await db.query('INSERT INTO superez_catalog.admin_product_audit(product_id,revision,actor_id,action) VALUES($1,$2,$3,$4)',
    [id,saved.revision,actor,!input.id?'created':live?'published':publication==='unpublished'?'unpublished':'updated']);
  const previousPrices=await golfPrices(db,id);
  for(const raw of list(obj(obj(input.document).course).packages,25)){
    const p=obj(raw);
    if(!p.market)continue;
    const market=obj(p.market),packageKey=key(p.key),existing=previousPrices.get(packageKey);
    if(!existing&&!market.manualKrw&&market.method==='manual'&&(!live||p.active===false))continue;
    if(existing?.method===market.method&&(existing?.source??'VND')===(market.source??'VND')&&((market.method==='automatic'&&market.source!=='KRW')||existing?.manualKrw===market.manualKrw))continue;
    await saveMarket(db,actor,{id,packageKey,source:market.source==='KRW'?'KRW':'VND',method:market.method as 'manual'|'automatic',manualKrw:market.manualKrw as number|null,cost:null,version:market.version as number});
  }
  return golfRead(db,id);
}
