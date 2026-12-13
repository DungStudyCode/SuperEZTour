import React, {useLayoutEffect, useRef} from 'react';
import {Link} from 'react-router-dom';
import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import './PhuQuocArrivalScene.css';

gsap.registerPlugin(ScrollTrigger);
export default function PhuQuocArrivalScene({destination,onOpenConsultModal,createManagedRafLoop}) {
  const root=useRef(null);
  const a=destination.arrival;
  useLayoutEffect(()=>{
    const mm=gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)',()=>{
      const tl=gsap.timeline({scrollTrigger:{trigger:root.current,start:'top top',end:'+=360%',pin:true,scrub:true}});
      tl.to('.pq-window',{scale:4,opacity:0,duration:1},0)
        .to('.pq-prompt',{opacity:0,duration:.45},0);
      a.chapters.forEach((_,i)=>{
        if(i) tl.fromTo('.pq-view-'+i,{opacity:0,scale:i===3?1.65:1.1},{opacity:1,scale:1,duration:1},i);
        tl.fromTo('.pq-caption-'+i,{opacity:0},{opacity:1,duration:.2},i+.35)
          .to('.pq-caption-'+i,{opacity:0,duration:.25},i+1);
      });
      tl.from('.pq-landing',{autoAlpha:0,y:35,duration:.75},5.25);
      const canvas=root.current.querySelector('canvas');
      const ctx=canvas.getContext('2d');
      if(!ctx||!createManagedRafLoop)return;
      const loop=createManagedRafLoop({targetEl:canvas,enabled:true,getFpsLimit:()=>24,onFrame:t=>{
        ctx.clearRect(0,0,800,480);
        ctx.fillStyle='#fff';
        for(let i=0;i<60;i++){
          ctx.globalAlpha=.18*(1+Math.sin(t/550+i));
          ctx.fillRect(i*173%800,240+i*43%210,2+i%6,1);
        }
      }});
      return ()=>loop.destroy();
    },root);
    return ()=>mm.revert();
  },[a,createManagedRafLoop]);
  return <section ref={root} className="pq-flight">
    {a.chapters.map((c,i)=>{
      const m=a.media['pq0'+(i+1)];
      return <React.Fragment key={c.id}>
        <img className={'pq-view pq-view-'+i} src={m.variants?.[1280]||m.src}
          srcSet={m.variants?.[768]?`${m.variants[768]} 768w, ${m.src} 1344w`:undefined}
          style={{objectPosition:m.objectPosition||m.defaultPosition}} alt="" />
        <div className={'pq-caption pq-caption-'+i}>{c.label} · {a.altitudeLabel} {c.altitude}<p>{c.caption}</p></div>
      </React.Fragment>;
    })}
    <div className="pq-window" />
    <div className="pq-prompt">{a.scrollPromptTitle}<p>{a.scrollPromptAction} ↓</p></div>
    <canvas width="800" height="480" aria-hidden="true" style={{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'}}/>
    <div className="pq-landing">
      <small>{a.eyebrow}</small><h1>{a.displayTitle}</h1><strong>{a.greeting}</strong><p>{a.lead}</p>
      <Link to="/destinations/phu-quoc/itinerary">{a.ctaServices}</Link>
      <button onClick={()=>onOpenConsultModal({destinationId:destination.id,source:'destination-header'})}>{a.ctaConsult}</button>
    </div>
  </section>;
}
