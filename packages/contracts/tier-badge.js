import {createElement as el} from 'react';
import {productTiers,tierKeys} from './marketplace.js';

export function ProductTierBadge({tier,tiers,locale='ko',admin=false,compact=false}){
  // Customer product identity is independent of package filter facets.
  const values=admin ? tiers??[tier] : [tier];
  const keys=tierKeys.filter(t=>values.includes(t));
  if(!keys.length&&!admin)return null;
  if(compact&&keys.length>1)return el('span',{title:keys.map(k=>'EZ '+k).join(' · '),style:{
    display:'inline-block',color:'#41495B',background:'#F1F3F5',padding:'3px 8px',borderRadius:6,
    font:'700 12px/1.5 system-ui,sans-serif',whiteSpace:'nowrap'
  }},locale==='vi'?keys.length+' hạng dịch vụ':keys.length+'개 서비스 등급');
  return el('span',{style:{display:'inline-flex',gap:4,flexWrap:'wrap',alignItems:'center'}},
    (keys.length?keys:[null]).map(key=>{
      const entry=productTiers[key];
      if(compact&&keys.length>1)return el('span',{title:keys.map(k=>'EZ '+k).join(' · '),style:{
    display:'inline-block',color:'#41495B',background:'#F1F3F5',padding:'3px 8px',borderRadius:6,
    font:'700 12px/1.5 system-ui,sans-serif',whiteSpace:'nowrap'
  }},locale==='vi'?keys.length+' hạng dịch vụ':keys.length+'개 서비스 등급');
  return el('span',{key:key??'none',title:entry?.[locale],style:{
        display:'inline-block',background:entry?.background??'#F1F3F5',color:entry?.color??'#59636D',
        font:'700 11px/1.5 system-ui,sans-serif',letterSpacing:'.025em',padding:'3px 8px',
        borderRadius:6,whiteSpace:'nowrap',textTransform:'none',
      }},key?'EZ '+key:locale==='vi'?'Chưa phân hạng':'등급 미지정');
    }));
}
