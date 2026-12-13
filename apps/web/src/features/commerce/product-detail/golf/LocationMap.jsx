import {golfMapStyle,addGolfRelief,showGolfRelief} from '@superez/contracts/marketplace';
import {useEffect,useRef,useState} from 'react';
import 'maplibre-gl/dist/maplibre-gl.css';

export default function LocationMap({pin,tr,title}){
 const host=useRef(null),view=useRef(null);
 const [fallback,useBackup]=useState(false);
 const style=golfMapStyle(import.meta.env.VITE_MAPTILER_KEY,fallback);
 const streets=style.startsWith('https://api.maptiler.com/');
 const [relief,toggle]=useState(!streets);
 const [state,set]=useState('loading');
 const [attempt,retry]=useState(0);
 const {lat,lng}=pin;
 useEffect(()=>{
   let ready=false,closed=false,map,marker,timer;
   set('loading');
   const observer=new IntersectionObserver(([entry])=>{
     if(!entry.isIntersecting||closed)return;
     observer.disconnect();
     timer=setTimeout(()=>{if(!closed){if(streets)useBackup(true);else set('failed')}},16000);
     Promise.all([import('maplibre-gl'),import('maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url')]).then(([gl,worker])=>{
       if(closed)return;
       gl.setWorkerUrl(worker.default);
       view.current=map=new gl.Map({container:host.current,style,
         center:[lng,lat],zoom:14.1,pitch:streets?0:24,scrollZoom:false,cooperativeGestures:true,attributionControl:{compact:true}});
       marker=new gl.Marker({color:'#145542'}).setLngLat([lng,lat]).addTo(map);
       const label=document.createElement('div');
       label.className='gc-pin-title';
       label.textContent=title;
       new gl.Marker({element:label,anchor:'bottom',offset:[0,-45]}).setLngLat([lng,lat]).addTo(map);
       map.addControl(new gl.NavigationControl({showCompass:false}));
       map.on('load',()=>{if(!closed){ready=true;clearTimeout(timer);set('ready');toggle(!streets);addGolfRelief(map,streets)}});
       map.on('error',e=>{if(!closed&&streets&&(!ready||[401,403,429].includes(Number(e.error?.status)))){useBackup(true);return}if(!closed&&!ready&&!map.isStyleLoaded())set('failed')});
     }).catch(()=>{if(!closed){if(streets)useBackup(true);else set('failed')}});
   },{rootMargin:'380px'});
   observer.observe(host.current);
   return ()=>{closed=true;observer.disconnect();clearTimeout(timer);marker?.remove();map?.remove()};
 },[lat,lng,attempt,title,style]);
 return <div className="gc-geo"><div ref={host} aria-label={title}/>
 {streets&&state==='ready'&&<a style={{position:'absolute',bottom:38,left:8,zIndex:1}} href="https://www.maptiler.com/" target="_blank" rel="noreferrer"><img alt="MapTiler" width="86" height="25" src="https://api.maptiler.com/resources/logo.svg"/></a>}
 {state==='ready'&&<div className="gc-map-modes">{[true,false].map(value=><button key={String(value)} type="button" aria-pressed={relief===value} onClick={()=>{showGolfRelief(view.current,value);toggle(value)}}>{value?tr('지형','Địa hình'):tr('일반','Đường đi')}</button>)}</div>}
 {state!=='ready'&&<div role="status">{state==='loading'?tr('지도를 불러오는 중입니다','Đang tải bản đồ'):
 <>{tr('지도를 불러올 수 없습니다. 아래 링크에서 위치를 확인하세요.','Không tải được bản đồ. Bạn có thể mở liên kết bên dưới.')}
 <button onClick={()=>{set('loading');useBackup(false);retry(n=>n+1)}}>{tr('다시 시도','Thử lại')}</button></>}</div>}</div>
}