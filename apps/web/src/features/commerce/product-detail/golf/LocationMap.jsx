import {useEffect,useRef,useState} from 'react';
import 'maplibre-gl/dist/maplibre-gl.css';

export default function LocationMap({pin,tr,title}){
 const host=useRef(null);
 const [state,set]=useState('loading');
 const [attempt,retry]=useState(0);
 const {lat,lng}=pin;
 useEffect(()=>{
   let closed=false,map,marker,timer;
   const observer=new IntersectionObserver(([entry])=>{
     if(!entry.isIntersecting||closed)return;
     observer.disconnect();
     timer=setTimeout(()=>{if(!closed)set('failed')},16000);
     Promise.all([import('maplibre-gl'),import('maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url')]).then(([gl,worker])=>{
       if(closed)return;
       gl.setWorkerUrl(worker.default);
       map=new gl.Map({container:host.current,style:'https://tiles.openfreemap.org/styles/bright',
         center:[lng,lat],zoom:14,scrollZoom:false,cooperativeGestures:true,attributionControl:{compact:true}});
       marker=new gl.Marker({color:'#145542'}).setLngLat([lng,lat]).addTo(map);
       map.addControl(new gl.NavigationControl({showCompass:false}));
       map.on('load',()=>{if(!closed){clearTimeout(timer);set('ready')}});
       map.on('error',()=>{if(!closed&&!map.isStyleLoaded())set('failed')});
     }).catch(()=>{if(!closed)set('failed')});
   },{rootMargin:'380px'});
   observer.observe(host.current);
   return ()=>{closed=true;observer.disconnect();clearTimeout(timer);marker?.remove();map?.remove()};
 },[lat,lng,attempt]);
 return <div className="gc-geo"><div ref={host} aria-label={title}/>
 {state!=='ready'&&<div role="status">{state==='loading'?tr('지도를 불러오는 중입니다','Đang tải bản đồ'):
 <>{tr('지도를 불러올 수 없습니다. 아래 링크에서 위치를 확인하세요.','Không tải được bản đồ. Bạn có thể mở liên kết bên dưới.')}
 <button onClick={()=>{set('loading');retry(n=>n+1)}}>{tr('다시 시도','Thử lại')}</button></>}</div>}</div>
}