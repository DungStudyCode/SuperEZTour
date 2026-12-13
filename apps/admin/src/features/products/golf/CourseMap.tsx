import {golfMapStyle,addGolfRelief,showGolfRelief} from '@superez/contracts/marketplace';
import {useEffect,useRef,useState} from 'react';
import {Crosshair,MapPin,Search,ExternalLink,RefreshCw} from 'lucide-react';
import type {Map as GLMap,Marker} from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import {useLocale} from '../../../app/locale';
import {useSession} from '../../../app/session';

type Pin={lng:number;lat:number};
type Match={pin:Pin;label:string};
type Props={pin:Pin|null;name:string;address:string;onChange:(point:Pin,query:string)=>void};


export default function CourseMap({pin,name,address,onChange}:Props){
 const [fallback,useBackup]=useState(false);
 const style=golfMapStyle(import.meta.env.VITE_MAPTILER_KEY,fallback);
 const streets=style.startsWith('https://api.maptiler.com/');
 const [relief,toggle]=useState(!streets);
 const {t}=useLocale(),{api}=useSession();
 const host=useRef<HTMLDivElement>(null),map=useRef<GLMap>(),marker=useRef<Marker>();
 const [attempt,retry]=useState(0),[state,status]=useState('loading'),[term,type]=useState('');
 const [matches,results]=useState<Match[]>([]),[busy,lock]=useState(false),[error,report]=useState('');
 const query=[name,address].filter(Boolean).join(', ');
 const current=useRef({query,pin,onChange});current.current={query,pin,onChange};
 const controller=useRef<AbortController>();
 const initial=useRef(query);
 const key=useRef('');
 function focus(p:Pin){map.current?.easeTo({center:[p.lng,p.lat],zoom:Math.max(15,map.current.getZoom()),duration:400})}
 function choose(m:Match){onChange(m.pin,m.label);focus(m.pin);results([]);report('');type(m.label)}
 async function search(auto=false){
   const text=(auto?query:term.trim()||query).slice(0,400);
   if(text.length<3){report(t('Nhập ít nhất 3 ký tự.','3자 이상 입력하세요.'));return}
   controller.current?.abort();
   const req=new AbortController();controller.current=req;
   key.current=query;lock(true);report('');results([]);
   try{
     const {data}=await api.write<{pin:Pin|null;suggestions?:Match[]}>('/catalog/golf/location','golf',
       {query:text,...(auto||!term.trim()?{name,address}: {})},{signal:req.signal});
     if(req.signal.aborted||current.current.query!==query)return;
     const found=data.suggestions??(data.pin?[{pin:data.pin,label:text}]:[]);
     if(auto&&found.length===1&&!current.current.pin){choose(found[0]);return}
     results(found);
     if(!found.length)report(t('Không tìm thấy địa điểm. Thử tên sân ngắn hơn hoặc chọn trên bản đồ.','검색 결과가 없습니다. 지도에서 직접 선택하세요.'));
   }catch{if(!req.signal.aborted)report(t('Không thể tra cứu lúc này. Bạn vẫn có thể chọn ghim hoặc lưu thông tin.','지금 검색할 수 없습니다. 핀을 선택하거나 저장하세요.'))}
   finally{if(!req.signal.aborted)lock(false)}
 }
 useEffect(()=>()=>controller.current?.abort(),[]);
 useEffect(()=>{
   if(!pin&&name&&address&&query!==initial.current&&key.current!==query)void search(true);
 },[query]);
 useEffect(()=>{
   let ready=false,closed=false;
   status('loading');
   const timer=setTimeout(()=>{if(!closed){if(streets)useBackup(true);else status('failed')}},14000);
   Promise.all([import('maplibre-gl'),import('maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url')]).then(([lib,worker])=>{
     if(closed||!host.current)return;
     const gl=lib;
     gl.setWorkerUrl(worker.default);
     const p=current.current.pin;
     const m=map.current=new gl.Map({container:host.current,style,center:p?[p.lng,p.lat]:[108,16],zoom:p?14.1:4,pitch:p&&!streets?24:0,attributionControl:{compact:true}});
     m.addControl(new gl.NavigationControl({showCompass:false}),'top-right');
     const update=({lng,lat}:Pin)=>{
       if(!Number.isFinite(lng+lat)||Math.abs(lat)>85||Math.abs(lng)>180)return;
       controller.current?.abort();lock(false);results([]);report('');
       current.current.onChange({lng,lat},current.current.query);
     };
     const mk=marker.current=new gl.Marker({draggable:true,color:'#bf4923'});
     mk.on('dragend',()=>update(mk.getLngLat().wrap()));
     m.on('click',e=>update(e.lngLat.wrap()));
     m.on('load',()=>{if(!closed){ready=true;clearTimeout(timer);status('ready');toggle(!streets);addGolfRelief(m,streets)}});
     m.on('error',e=>{if(!closed&&streets&&(!ready||[401,403,429].includes(Number((e.error as {status?:number})?.status)))){useBackup(true);return}if(!closed&&!('sourceId' in e)&&!m.isStyleLoaded())status('failed')});
   }).catch(()=>{if(!closed){if(streets)useBackup(true);else status('failed')}});
   return ()=>{closed=true;clearTimeout(timer);marker.current?.remove();marker.current=undefined;map.current?.remove();map.current=undefined};
 },[attempt,style]);
 useEffect(()=>{
   if(!map.current||!marker.current)return;
   if(pin){marker.current.setLngLat([pin.lng,pin.lat]).addTo(map.current);if(state==='ready'&&!map.current.getBounds().contains(pin))focus(pin)}
   else marker.current.remove();
 },[pin,state]);
 return <div className="g3-location">
   <div className="g3-search"><Search size={16}/><input value={term} placeholder={t('Tìm tên sân hoặc địa chỉ','골프장 또는 주소 검색')} onChange={e=>{type(e.target.value);results([])}} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();void search()}}}/>
    <button disabled={busy} onClick={()=>search()}>{busy?t('Đang tìm…','검색 중…'):t('Tìm kiếm','검색')}</button></div>
   {matches.length>0&&<div className="g3-options">{matches.map((m,i)=><button key={i} onClick={()=>choose(m)}><MapPin size={16}/>{m.label}</button>)}</div>}
   {error&&<p role="status">{error}</p>}
   <div className="g3-frame"><div ref={host} className="g3-map"/>
 {streets&&state==='ready'&&<a style={{position:'absolute',bottom:38,left:8,zIndex:1}} href="https://www.maptiler.com/" target="_blank" rel="noreferrer"><img alt="MapTiler" width="86" height="25" src="https://api.maptiler.com/resources/logo.svg"/></a>}
   {state==='ready'&&<button type="button" className="ag-relief" aria-pressed={relief} onClick={()=>{if(map.current){showGolfRelief(map.current,!relief);toggle(!relief)}}}>{relief?t('Bản đồ phẳng','일반 지도'):t('Địa hình','지형 지도')}</button>}
     {state!=='ready'&&<div className="g3-mask">{state==='loading'?t('Đang tải bản đồ…','지도 불러오는 중…'):<><span>{t('Bản đồ chưa khả dụng. Dữ liệu đã nhập vẫn được giữ.','지도를 불러올 수 없습니다. 입력 내용은 유지됩니다.')}</span><button onClick={()=>{useBackup(false);retry(n=>n+1)}}><RefreshCw size={15}/>{t('Thử lại','재시도')}</button></>}</div>}
   </div>
   <div className="g3-mapline"><span>{t('Nhấn bản đồ hoặc kéo ghim để điều chỉnh.','지도를 클릭하거나 핀을 끌어 조정하세요.')}</span>
   {pin&&<button onClick={()=>focus(pin)}><Crosshair size={15}/>{t('Về ghim','핀으로')}</button>}
   {(pin||query)&&<a target="_blank" rel="noreferrer" href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(pin?pin.lat+','+pin.lng:query)}><ExternalLink size={15}/> Google Maps</a>}</div>
   <a className="g3-credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a>
 </div>
}
