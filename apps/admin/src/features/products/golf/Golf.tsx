import {useEffect,useState,useRef} from 'react';
import {Link,useNavigate,useLocation} from 'react-router-dom';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {useLocale} from '../../../app/locale';
import {useSession} from '../../../app/session';
import {ErrorMessage,Heading,StateView} from '../../../ui/components';
import {useCatalogDestinations} from '../drafts';
import {uploadMediaFile} from '../media/uploadService';
import {AdminError} from '../../../api/client';
import './golf.css';

type Pair={ko:string;vi:string};
type Pin={lat:number;lng:number};
type Photo={id:string;key:string;alt:Pair};
type Amenity={key:string;title:Pair;description:Pair;assetIds:string[]};
type Deal={key:string;title:Pair;description:Pair;conditions:Pair;active:boolean;hotelTransfer:boolean;
 price:{amount:number|null};cost:number|null;supplier:string;includes:Pair[];excludes:Pair[]};
type Doc={destination:string;name:Pair;summary:Pair;overview:Pair;gallery:Photo[];coverId:string;placements:string[];
 course:{facts:{holes:number|null;par:number|null;terrain:Pair;designer:string;lengthMeters:number|null;openedYear:number|null;nightGolf:boolean};
 location:{address:Pair;locationNote:Pair;mapsQuery:string;pin:Pin|null};facilities:Amenity[];packages:Deal[];
 commonExclusions:Pair[];servicePolicy:{title:Pair;description:Pair}[]}};
type Status='draft'|'published'|'unpublished';
type RecordData={id?:string;slug?:string;publication:Status;revision?:number;document:Doc};
type Row={id:string;revision:number;name:Pair;publication:Status;destination:string;coverId:string;holes:number;par:number;packages:number;minimum:number};
const path='/catalog/golf',home='/products/golf',img=(id:string)=>'/api/v1/admin/catalog/media/'+id;
const pair=(vi='',ko='')=>({vi,ko});
const presets=[
 ['clubhouse','Clubhouse','클럽하우스'],['restaurant','Nhà hàng','레스토랑'],['locker','Phòng thay đồ','라커룸'],
 ['practice','Sân tập','드라이빙 레인지'],['proshop','Pro Shop','프로숍'],['shower','Phòng tắm','샤워실'],
 ['night','Golf ban đêm','야간 골프'],['clubs','Thuê gậy','클럽 대여'],['shoes','Thuê giày','골프화 대여'],['transfer','Đưa đón khách sạn','호텔 픽업']];
const uid=()=> 'g-'+crypto.randomUUID();
const fresh=():RecordData=>({publication:'draft',document:{destination:'',name:pair(),summary:pair(),overview:pair(),gallery:[],coverId:'',placements:['marketplace','destination'],
 course:{facts:{holes:null,par:null,terrain:pair(),designer:'',lengthMeters:null,openedYear:null,nightGolf:false},location:{address:pair(),locationNote:pair(),pin:null,mapsQuery:''},
 facilities:[],packages:[],commonExclusions:[],servicePolicy:[]}}});
const currency=(n:number|null)=>n==null?'—':n.toLocaleString('vi-VN')+' ₫';
const statusNames={draft:pair('Bản nháp','초안'),published:pair('Công khai','공개'),unpublished:pair('Đã ẩn','비공개')};
const preview=(id:string,l:string)=>'/marketplace/admin-preview/golf/'+id+'?lang='+l;
const locationNames:Record<string,Pair>={'da-nang':pair('Đà Nẵng','다낭'),'ha-noi':pair('Hà Nội','하노이'),'phu-quoc':pair('Phú Quốc','푸꾸옥'),'ha-long':pair('Hạ Long','하롱'),'nha-trang':pair('Nha Trang','나트랑'),'da-lat':pair('Đà Lạt','달랏'),'ho-chi-minh':pair('Hồ Chí Minh','호찌민'),hue:pair('Huế','후에'),'ninh-binh':pair('Ninh Bình','닌빈'),'sa-pa':pair('Sa Pa','사파')};
function Destinations(){
 const {locale}=useLocale(),result=useCatalogDestinations();
 return <>{result.data?.items.map(({id})=><option key={id} value={id}>{locationNames[id]?.[locale]||id}</option>)}</>
}
function StatusOptions(){const {locale}=useLocale();return <>{Object.entries(statusNames).map(([id,name])=><option key={id} value={id}>{name[locale]}</option>)}</>}

export function GolfList(){
 const {api}=useSession(),{locale:l,t}=useLocale(),go=useNavigate();
 const [q,query]=useState(''),[dest,filter]=useState(''),[status,set]=useState(''),[busy,lock]=useState(false),[error,report]=useState<unknown>();
 const data=useQuery({queryKey:['golf',l],queryFn:({signal})=>api.get<{items:Row[]}>(path,'golf',signal)});
 const items=data.data?.items.filter(x=>(!dest||x.destination===dest)&&(!status||status===x.publication)&&
   (x.name.vi+' '+x.name.ko).toLowerCase().includes(q.trim().toLowerCase()))||[];
 async function apply(row:Row,copy:boolean){
   if(!copy&&!confirm(t('Ẩn sân này khỏi website?','이 상품을 숨길까요?')))return;
   lock(true);report(null);
   try{
     const x=await api.get<RecordData>(path+'/'+row.id,'golf');
     if(x.revision!==row.revision){await data.refetch();throw new Error('STALE_REVISION')}
     if(copy){
       x.id=undefined;x.revision=undefined;x.publication='draft';
       const n=x.document.name;x.document.name=pair(n.vi+' (bản sao)',n.ko+' (복사본)');
     }else x.publication='unpublished';
     const result=await api.write<RecordData>(path,'golf',x);
     await data.refetch();if(copy)go(home+'/'+result.data.id);
   }catch(e){report(e)}finally{lock(false)}
 }
 return <div className="ag"><Heading title={t('Quản lý Golf','골프 관리')} action={<Link className="link-button" to={home+'/new'}>{t('Thêm sân Golf','골프장 추가')}</Link>}/>
 <section><div className="ag-row"><input type="search" placeholder={t('Tìm tên sân…','골프장 검색')} value={q} onChange={e=>query(e.target.value)}/>
 <select value={dest} onChange={e=>filter(e.target.value)}><option value="">{t('Mọi điểm đến','전체 지역')}</option><Destinations/></select>
 <select value={status} onChange={e=>set(e.target.value)}><option value="">{t('Mọi trạng thái','전체 상태')}</option><StatusOptions/></select></div>
 {!!error&&<ErrorMessage error={error}/>}
 {data.isPending?<StateView kind="loading"/>:data.isError?<ErrorMessage error={data.error}/>:!items.length?<StateView kind="empty" message={t('Không có sân phù hợp','검색 결과 없음')}/>:
 <div className="scroll-table"><table><thead><tr>{[t('Sân Golf','골프장'),t('Hố','홀')+' / Par',t('Gói','패키지'),t('Giá từ','최저가'),t('Trạng thái','상태'),t('Thao tác','작업')].map(v=><th key={v}>{v}</th>)}</tr></thead>
 <tbody>{items.map(x=><tr key={x.id}><td><Link className="ag-row" to={home+'/'+x.id}>{x.coverId&&<img width="78" height="56" src={img(x.coverId)} alt=""/>}<div><b>{x.name[l]||x.name.vi||x.name.ko||t('Chưa đặt tên','제목 없음')}</b><small>{locationNames[x.destination]?.[l]||x.destination}</small></div></Link></td>
 <td>{x.holes||'—'} / {x.par||'—'}</td><td>{x.packages}</td><td>{currency(x.minimum)}</td><td>{statusNames[x.publication][l]}</td>
 <td><div className="ag-row"><Link to={home+'/'+x.id}>{t('Sửa','수정')}</Link><a href={preview(x.id,l)} target="_blank" rel="noreferrer">{t('Xem trước','미리보기')}</a>
 <button disabled={busy} onClick={()=>apply(x,true)}>{t('Nhân bản','복제')}</button>{x.publication==='published'&&<button disabled={busy} onClick={()=>apply(x,false)}>{t('Ẩn','숨기기')}</button>}</div></td></tr>)}</tbody></table></div>}
 </section></div>
}

export function GolfEditor({id}:{id?:string}){
 const {api}=useSession();
 const data=useQuery({queryKey:['golf',id],enabled:!!id,queryFn:({signal})=>api.get<RecordData>(path+'/'+id,'golf',signal),refetchOnWindowFocus:false});
 if(id&&data.isPending)return <StateView kind="loading"/>;
 if(data.isError)return <ErrorMessage error={data.error}/>;
 return <Editor initial={data.data??fresh()}/>
}
function PinMap({pin,onChange}:{pin:Pin;onChange:(pin:Pin)=>void}){
 const [z,zoom]=useState(15),n=2**z;
 const x=n*(pin.lng+180)/360,y=n*(1-Math.asinh(Math.tan(pin.lat*Math.PI/180))/Math.PI)/2;
 return <><div className="ag-map" onClick={e=>{
   const b=e.currentTarget.getBoundingClientRect();
   onChange({lng:(x+(e.clientX-b.left-b.width/2)/256)/n*360-180,lat:Math.atan(Math.sinh(Math.PI*(1-2*(y+(e.clientY-b.top-b.height/2)/256)/n)))*180/Math.PI});
 }}>{Array.from({length:15},(_,i)=>{
   const a=Math.floor(x)+i%5-2,b=Math.floor(y)+Math.floor(i/5)-1;
   return <img key={a+'-'+b} alt="" draggable={false} style={{left:'calc(50% + '+(a-x)*256+'px)',top:'calc(50% + '+(b-y)*256+'px)'}} src={'https://tile.openstreetmap.org/'+z+'/'+a+'/'+b+'.png'}/>
 })}<span>●</span></div><div className="ag-row"><button disabled={z>=18} onClick={()=>zoom(z+1)}>+</button><button disabled={z<=8} onClick={()=>zoom(z-1)}>−</button>
 <a target="_blank" rel="noreferrer" href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a></div></>
}
function Editor({initial}:{initial:RecordData}){
 const {api}=useSession(),{locale:l,t}=useLocale(),go=useNavigate(),cache=useQueryClient();
 const location=useLocation();
 const [row,set]=useState(()=>structuredClone(initial)),[tab,step]=useState<number>(location.state?.tab??0),[busy,lock]=useState(false),[message,say]=useState(''),[error,report]=useState<unknown>();
 const [dirty,mark]=useState(false),[profits,calc]=useState<(number|null)[]>([]);
 const d=row.document,c=d.course,f=c.facts,loc=c.location;
 const tabs=[t('Thông tin chung','기본 정보'),t('Hình ảnh','사진'),t('Tiện ích','편의시설'),t('Gói & Giá','패키지·요금'),t('Chính sách','정책'),t('Xuất bản','게시')];
 const note=()=>{set({...row});mark(true);say('');report(null)};
 const last=useRef('');
 const signature=JSON.stringify(c.packages.map(p=>[p.price.amount,p.cost]));
 useEffect(()=>{
   if(tab!==3)return;
   const controller=new AbortController();
   calc([]);
   const timer=setTimeout(()=>api.write<{profits:(number|null)[]}>(path+'/calculate','golf',d,{signal:controller.signal}).then(r=>{if(!controller.signal.aborted)calc(r.data.profits)}).catch(e=>{if(!controller.signal.aborted)report(e)}),400);
   return ()=>{clearTimeout(timer);controller.abort()};
 },[signature,tab]);
 async function locate(){
   const query=[d.name.vi||d.name.ko,loc.address.vi||loc.address.ko].filter(Boolean).join(', ');
   if(!query||busy)return;
   lock(true);report(null);
   try{
     const {data}=await api.write<{pin:Pin|null}>(path+'/location','golf',{query,name:d.name.vi||d.name.ko,address:loc.address.vi||loc.address.ko});
     loc.mapsQuery=query;loc.pin=data.pin;note();
     if(!data.pin)say(t('Chưa xác định được vị trí. Thử tên hoặc địa chỉ cụ thể hơn.','위치를 찾지 못했습니다. 주소를 확인해 주세요.'));
   }catch(e){report(e)}finally{lock(false)}
 }
 async function save(){
   lock(true);report(null);say('');
   try{
     const {data}=await api.write<RecordData>(path,'golf',row);
     set(data);mark(false);say(t('Đã lưu sản phẩm','저장되었습니다'));
     cache.setQueryData(['golf',data.id],data);
     void cache.invalidateQueries({queryKey:['catalog-inventory']});
     if(!row.id)go(home+'/'+data.id,{replace:true,state:{tab}});
   }catch(e){report(e)}finally{lock(false)}
 }
 async function upload(files:FileList|null,index?:number){
   if(!files?.length||busy)return;
   lock(true);report(null);
   try{for(const file of Array.from(files)){
     const {id}=await uploadMediaFile(api,file,'image');
     if(d.gallery.some(a=>a.id===id))continue;
     const old=index===undefined?undefined:d.gallery[index];
     const photo={id,key:old?.key||uid(),alt:old?.alt||pair()};
     if(index===undefined)d.gallery.push(photo);else d.gallery[index]=photo;
     if(!d.coverId||d.coverId===old?.id)d.coverId=id;
     note();
   }}catch(e){report(e)}finally{lock(false)}
 }
 function bi(label:string,value:Pair,long=false,geo=false){
   const Field=long?'textarea':'input';
   return <div className="ag-grid">{(['vi','ko'] as const).map(k=><label key={k}>{label} · {k.toUpperCase()}<Field value={value[k]} onChange={e=>{
     value[k]=e.target.value;if(geo&&k==='vi'){loc.pin=null;loc.mapsQuery='';last.current=''}note()
   }} onBlur={()=>{
     if(geo&&!loc.pin&&d.name.vi&&loc.address.vi&&last.current!==d.name.vi+loc.address.vi){
       last.current=d.name.vi+loc.address.vi;void locate()
     }
   }}/></label>)}</div>
 }
 function amount(label:string,value:number|null,update:(v:number|null)=>void){
   return <label>{label}<input type="number" min={0} value={value??''} onChange={e=>{update(e.target.value===''?null:Number(e.target.value));note()}}/></label>
 }
 function order<T>(array:T[],i:number,remove?:()=>void){
   function move(n:number){const [v]=array.splice(i,1);array.splice(i+n,0,v);note()}
   return <div className="ag-row"><button disabled={!i} onClick={()=>move(-1)} aria-label={t('Lên','위로')}>↑</button><button disabled={i===array.length-1} onClick={()=>move(1)} aria-label={t('Xuống','아래로')}>↓</button>
   <button onClick={()=>{array.splice(i,1);remove?.();note()}}>{t('Xóa','삭제')}</button></div>
 }
 function lines(label:string,values:Pair[]){
   return <div className="ag-grid">{(['vi','ko'] as const).map(k=><label key={k}>{label} · {k.toUpperCase()}<textarea placeholder={t('Mỗi dòng một mục','한 줄에 한 항목')} value={values.map(a=>a[k]).join('\n')} onChange={e=>{
     const rows=e.target.value.split('\n');
     while(values.length<rows.length)values.push(pair());
     values.forEach((v,i)=>v[k]=rows[i]??'');
     while(values.length>rows.length&&!values.at(-1)?.vi&&!values.at(-1)?.ko)values.pop();note()
   }}/></label>)}</div>
 }
 const min=Math.min(...c.packages.filter(p=>p.active&&p.price.amount).map(p=>p.price.amount!));
 const info=t('Thông tin chung','기본 정보'),policy=t('Nội dung','내용');
 return <div className="ag"><div className="ag-row"><Link to={home}>← Golf</Link><h2>{d.name[l]||t('Thêm sân Golf','골프장 추가')}</h2>
 <span>{statusNames[row.publication][l]}</span></div>
 <nav>{tabs.map((x,i)=><button key={x} aria-current={tab===i?'step':undefined} onClick={()=>step(i)}>{i+1}. {x}</button>)}</nav>
 <fieldset disabled={busy}>
 {tab===0&&<section><h3>{info}</h3>{bi(t('Tên sân','골프장명'),d.name,false,true)}
 <div className="ag-grid"><label>{t('Điểm đến','지역')}<select value={d.destination} onChange={e=>{d.destination=e.target.value;note()}}><option value="">—</option><Destinations/></select></label>
 <div className="ag-grid">{amount(t('Số hố','홀 수'),f.holes,n=>f.holes=n)}{amount('Par',f.par,n=>f.par=n)}</div></div>
 {bi(t('Địa hình','지형'),f.terrain)}
 <div className="ag-grid">{amount(t('Chiều dài (m)','길이 (m)'),f.lengthMeters,n=>f.lengthMeters=n)}{amount(t('Năm mở cửa','개장 연도'),f.openedYear,n=>f.openedYear=n)}</div>
 <label>{t('Thiết kế sân','코스 설계')}<input value={f.designer} onChange={e=>{f.designer=e.target.value;note()}}/></label>
 {bi(t('Tóm tắt','요약'),d.summary)}{bi(t('Giới thiệu','소개'),d.overview,true)}
 {bi(t('Địa chỉ','주소'),loc.address,false,true)}{bi(t('Di chuyển','교통 안내'),loc.locationNote)}
 <button onClick={locate}>{t('Tìm trên bản đồ','지도에서 찾기')}</button>
 {loc.pin&&<><p>{t('Nhấn lên bản đồ để di chuyển ghim.','지도를 클릭하여 핀 위치를 조정하세요.')}</p><PinMap pin={loc.pin} onChange={pin=>{loc.pin=pin;note()}}/></>}
 </section>}
 {tab===1&&<section><label className="ag-drop" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();void upload(e.dataTransfer.files)}}>
 {t('Kéo thả hoặc chọn nhiều ảnh','사진을 끌어 놓거나 여러 장 선택하세요')}<input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={e=>void upload(e.target.files)}/></label>
 <div className="ag-grid">{d.gallery.map((a,i)=><article key={a.id}><img className="ag-photo" src={img(a.id)} alt={a.alt[l]}/>
 <div className="ag-row"><button aria-pressed={d.coverId===a.id} onClick={()=>{d.coverId=a.id;note()}}>{d.coverId===a.id?'✓ ':''}{t('Ảnh bìa','대표 사진')}</button>
 {order(d.gallery,i,()=>{if(d.coverId===a.id)d.coverId=d.gallery[0]?.id||'';for(const v of c.facilities)v.assetIds=v.assetIds.filter(k=>k!==a.key)})}</div>
 {bi(t('Mô tả ảnh','사진 설명'),a.alt)}
 <label>{t('Thay ảnh','사진 교체')}<input type="file" accept="image/*" onChange={e=>void upload(e.target.files,i)}/></label></article>)}</div></section>}
 {tab===2&&<section><div className="ag-row">{presets.map(([key,vi,ko])=><label key={key}><input type="checkbox" checked={c.facilities.some(a=>a.key===key)} onChange={e=>{
   if(e.target.checked)c.facilities.push({key,title:pair(vi,ko),description:pair(),assetIds:[]});
   else c.facilities=c.facilities.filter(a=>a.key!==key);
   if(key==='night')f.nightGolf=e.target.checked;note()
 }}/>{t(vi,ko)}</label>)}</div>
 {c.facilities.map((v,i)=><article key={v.key}>{bi(t('Tiện ích','편의시설'),v.title)}{bi(policy,v.description)}
 <label>{t('Ảnh','사진')}<select value={v.assetIds[0]||''} onChange={e=>{v.assetIds=e.target.value?[e.target.value]:[];note()}}><option value="">—</option>{d.gallery.map((a,j)=><option value={a.key} key={a.id}>{j+1}. {a.alt[l]}</option>)}</select></label>
 {order(c.facilities,i,()=>{if(v.key==='night')f.nightGolf=false})}</article>)}
 <button onClick={()=>{c.facilities.push({key:uid(),title:pair(),description:pair(),assetIds:[]});note()}}>+ {t('Thêm tiện ích','편의시설 추가')}</button></section>}
 {tab===3&&<section>{c.packages.map((p,i)=><article key={p.key}>
 <div className="ag-row"><b>{i+1}. {p.title[l]}</b><label><input type="checkbox" checked={p.active} onChange={e=>{p.active=e.target.checked;note()}}/>{t('Hoạt động','사용')}</label>
 <label><input type="checkbox" checked={p.hotelTransfer} onChange={e=>{p.hotelTransfer=e.target.checked;note()}}/>{t('Đưa đón','픽업')}</label>
 <button onClick={()=>{const clone=structuredClone(p);clone.key=uid();clone.active=false;c.packages.splice(i+1,0,clone);note()}}>{t('Nhân bản','복제')}</button>{order(c.packages,i)}</div>
 {bi(t('Tên gói','패키지명'),p.title)}{bi(t('Mô tả','설명'),p.description)}
 <div className="ag-grid">{amount(t('Giá bán / golfer (VND)','1인 판매가 (VND)'),p.price.amount,n=>p.price.amount=n)}
 {amount(t('Giá vốn / golfer (VND)','1인 원가 (VND)'),p.cost,n=>p.cost=n)}
 <label>{t('Nhà cung cấp nội bộ','공급사')}<input value={p.supplier} onChange={e=>{p.supplier=e.target.value;note()}}/></label>
 <label>{t('Lợi nhuận gộp / golfer','1인 매출 총이익')}<output>{currency(profits[i])}</output></label></div>
 {lines(t('Bao gồm','포함'),p.includes)}{lines(t('Không bao gồm','불포함'),p.excludes)}
 {bi(t('Điều kiện riêng','개별 조건'),p.conditions,true)}</article>)}
 <button onClick={()=>{c.packages.push({key:uid(),active:true,hotelTransfer:false,title:pair(),description:pair(),price:{amount:null},cost:null,supplier:'',includes:[],excludes:[],conditions:pair()});note()}}>+ {t('Thêm gói','패키지 추가')}</button></section>}
 {tab===4&&<section>{lines(t('Không bao gồm chung','공통 불포함'),c.commonExclusions)}
 {c.servicePolicy.map((p,i)=><article key={i}>{bi(t('Tiêu đề','제목'),p.title)}{bi(policy,p.description,true)}{order(c.servicePolicy,i)}</article>)}
 <div className="ag-row">{[pair('Điều kiện sử dụng','이용 조건'),pair('Đổi lịch và hủy','변경 및 취소'),pair('Lưu ý','유의사항')].map(label=>
 <button key={label.vi} onClick={()=>{c.servicePolicy.push({title:label,description:pair()});note()}}>+ {label[l]}</button>)}</div></section>}
 {tab===5&&<section>{d.coverId&&<img className="ag-photo" src={img(d.coverId)} alt=""/>}<h3>{d.name[l]}</h3>
 <p>{locationNames[d.destination]?.[l]||d.destination} · {f.holes||'—'} {t('hố','홀')} · Par {f.par||'—'} · {f.terrain[l]}</p>
 <p>{c.facilities.length} {tabs[2]} · {c.packages.filter(p=>p.active).length} {t('gói hoạt động','활성 패키지')} · {currency(Number.isFinite(min)?min:null)}</p>
 <div className="ag-row">{['marketplace','destination'].map(k=><label key={k}><input type="checkbox" checked={d.placements.includes(k)} onChange={e=>{d.placements=e.target.checked?[...d.placements,k]:d.placements.filter(x=>x!==k);note()}}/>{k==='marketplace'?'Marketplace':t('Trang điểm đến','지역 페이지')}</label>)}
 <select value={row.publication} onChange={e=>{row.publication=e.target.value as Status;note()}}><StatusOptions/></select>
 {row.id&&!dirty&&<a href={preview(row.id,l)} target="_blank" rel="noreferrer">{t('Xem trước','미리보기')} ↗</a>}</div></section>}
 </fieldset>
 <footer>{!!error&&<div role="alert">{error instanceof AdminError&&error.status===409?t('Dữ liệu đã thay đổi. Tải lại trước khi lưu.','상품이 수정되었습니다. 새로고침하세요.'):error instanceof AdminError&&error.status===422?t('Kiểm tra tên, mô tả và địa chỉ song ngữ, thông số, ảnh bìa, tiện ích trùng và giá gói.','언어별 상품 정보, 주소, 코스 정보, 대표 사진, 중복 시설 및 금액을 확인하세요.'):<ErrorMessage error={error}/>}</div>}
 <div className="ag-row"><button onClick={()=>tab?step(tab-1):go(home)}>{t('Quay lại','이전')}</button>
 <span role="status">{busy?t('Đang xử lý…','처리 중…'):message|| (dirty?t('Chưa lưu','저장 필요'):'')}</span>
 {tab<5&&<button onClick={()=>step(tab+1)}>{t('Tiếp tục','다음')}</button>}
 <button className="ag-save" disabled={busy} onClick={save}>{t('Lưu sản phẩm','상품 저장')}</button></div></footer></div>
}
