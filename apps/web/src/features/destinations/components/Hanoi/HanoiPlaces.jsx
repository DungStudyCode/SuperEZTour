import {useState} from 'react';
import {useTripBuilder} from '../../context/TripBuilderContext';
import './HanoiPlaces.css';

export default function HanoiPlaces({data}){
 const {tripState,toggleAttraction}=useTripBuilder();
 const [category,setCategory]=useState('all');
 if(!data?.items?.length)return null;
 const items=data.items.filter(item=>category==='all'||item.categoryIds?.includes(category)||item.categoryId===category);
 return <section id="attractions" className="hn-places" aria-labelledby="hn-places-title">
  <h2 id="hn-places-title">{data.title}</h2>
  <p>{data.subtitle}</p>
  <div className="hn-categories">{data.categories.map(c=><button key={c.id} type="button" aria-pressed={category===c.id} onClick={()=>setCategory(c.id)}>{c.label||c.labelKo}</button>)}</div>
  <div className="hn-cards">{items.map(item=>{
   const added=tripState.selectedAttractions?.includes(item.id);
   return <article key={item.id}>
    <img loading="lazy" src={item.image} alt={item.name}/>
    <small>{item.category} · {item.duration||item.durationKo}</small>
    <h3>{item.name}</h3>
    <p>{item.description}</p>
    <button type="button" aria-pressed={!!added} onClick={()=>toggleAttraction(item.id)}>{added?data.btnRemove:data.btnAdd}</button>
   </article>
  })}</div>
 </section>
}
