import {useLocale} from '../../app/locale';
import type {CatalogContent} from './drafts';

const sections=[
  ['highlight','Điểm nổi bật','하이라이트'],['included','Bao gồm','포함 사항'],['excluded','Không bao gồm','불포함 사항'],
  ['section','Nội dung hành trình hoặc dịch vụ','일정 또는 서비스'],['policy','Chính sách','정책'],['faq','Câu hỏi thường gặp','자주 묻는 질문'],
] as const;

export function ProductContent({items,onChange,locked,kinds}:{items:CatalogContent[];onChange:(items:CatalogContent[])=>void;locked:boolean;kinds?:readonly CatalogContent['kind'][]}){
  const {t}=useLocale();
  const update=(id:string,patch:Partial<CatalogContent>)=>onChange(items.map(item=>item.id===id?{...item,...patch}:item));
  return <div className="stack">{sections.filter(([kind])=>!kinds||kinds.includes(kind)).map(([kind,vi,ko])=>{
    const group=items.filter(item=>item.kind===kind);
    const headed=kind==='section'||kind==='policy'||kind==='faq';
    return <details key={kind}><summary>{t(vi,ko)} ({group.length})</summary>
      {group.map((item,index)=><fieldset key={item.id} disabled={locked}>
        <legend>{t(vi,ko)} {index+1}</legend>
        {(['Vi','Ko'] as const).map(lang=><div key={lang} lang={lang.toLowerCase()}>
          {(headed||item.headingVi!==null)&&<label>{t('Tiêu đề','제목')} · {lang.toUpperCase()}
            <input required={headed} value={item['heading'+lang as 'headingVi'|'headingKo']??''}
              maxLength={12000} onChange={e=>update(item.id,{['heading'+lang]:e.target.value||null})}/>
          </label>}
          <label>{t('Nội dung','내용')} · {lang.toUpperCase()}<textarea required maxLength={12000}
            value={item['body'+lang as 'bodyVi'|'bodyKo']} onChange={e=>update(item.id,{['body'+lang]:e.target.value})}/></label>
        </div>)}
        <div className="actions">
          <button type="button" disabled={!index} onClick={()=>{
            const next=[...items],from=next.indexOf(item),to=next.indexOf(group[index-1]);
            [next[from],next[to]]=[next[to],next[from]];onChange(next);
          }}>{t('Đưa lên','위로')}</button>
          <button type="button" onClick={()=>onChange(items.filter(candidate=>candidate.id!==item.id))}>{t('Gỡ mục','항목 제거')}</button>
        </div>
      </fieldset>)}
      <button type="button" disabled={locked||items.length>=120} onClick={()=>onChange([...items,
        {id:crypto.randomUUID(),kind,headingKo:null,headingVi:null,bodyKo:'',bodyVi:''}])}>{t('Thêm mục','항목 추가')}</button>
    </details>;
  })}</div>;
}
