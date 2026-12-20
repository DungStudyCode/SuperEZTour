import {useState} from 'react';
import {ArrowDown, ArrowLeftRight, ArrowUp, ChevronDown, Copy, GripVertical, Plus, Trash2} from 'lucide-react';
import {useLocale} from '../../app/locale';
import {Modal} from '../../ui/components';
import type {CatalogContent} from './drafts';
import {moveByStep,reorderById} from './media/MediaSortController';
import css from './TourEditorSections.module.css';

type Kind='included'|'excluded'|'policy'|'faq';
type Props={items:CatalogContent[];onChange:(items:CatalogContent[])=>void;locked:boolean;mode:'services'|'policy';duplicatePolicy?:boolean;revealInvalid?:boolean};
const services=[
  ['Xe riêng','전용 차량'],['Hướng dẫn viên','가이드'],['Khách sạn','호텔'],['Vé tham quan','입장권'],
  ['Bữa ăn','식사'],['Vé máy bay','항공권'],['Chi phí cá nhân','개인 경비'],['Bảo hiểm','보험'],
];
const policies=[
  ['Điều kiện sử dụng','이용 조건'],['Chính sách đặt tour','예약 정책'],['Chính sách hủy và hoàn tiền','취소 및 환불 정책'],
  ['Chính sách thay đổi lịch trình','일정 변경 정책'],['Chính sách trẻ em','아동 정책'],['Lưu ý trước chuyến đi','여행 전 유의사항'],
];
const editorContentKinds=['included','excluded','policy','faq'] as const;
const clean=(value:string|null)=>value?.trim().normalize('NFC').toLowerCase()??'';
const plainInvalid=(value:string|null)=>!value?.trim()||/[<>]/.test(value)||value.length>12000;

export function hasInvalidEditorContent(items:CatalogContent[]){
  return items.some(item=>editorContentKinds.some(kind=>kind===item.kind)&&
    (plainInvalid(item.bodyVi)||plainInvalid(item.bodyKo)||
      ((item.kind==='faq'||item.kind==='policy'||item.headingVi!==null||item.headingKo!==null)&&
        (plainInvalid(item.headingVi)||plainInvalid(item.headingKo)))));
}

export function TourContentGroups({items,onChange,locked,mode,revealInvalid,duplicatePolicy=false}:Props){
  const {t}=useLocale();
  const [expanded,setExpanded]=useState<string|null>();
  const [drag,setDrag]=useState<string>();
  const [remove,setRemove]=useState<CatalogContent>();
  const [suggestions,setSuggestions]=useState<Kind>();
  const groups: {kind:Kind;vi:string;ko:string}[]=mode==='services'
    ? [{kind:'included',vi:'Đã bao gồm trong giá tour',ko:'투어 요금 포함'},{kind:'excluded',vi:'Chưa bao gồm trong giá tour',ko:'투어 요금 불포함'}]
    : [{kind:'policy',vi:'Chính sách',ko:'정책'},{kind:'faq',vi:'Câu hỏi thường gặp',ko:'자주 묻는 질문'}];
  const activeItem=expanded===undefined&&(mode==='policy'&&revealInvalid)?
    items.find(item=>(item.kind==='policy'||item.kind==='faq')&&hasInvalidEditorContent([item]))?.id:expanded;

  function insert(kind:Kind,pair?:string[],source?:CatalogContent){
    if(locked||items.length>=120)return;
    const headed=kind==='policy'||kind==='faq';
    const next:CatalogContent=source?{...source,id:crypto.randomUUID()}:{
      id:crypto.randomUUID(),kind,headingVi:headed?pair?.[0]??null:null,headingKo:headed?pair?.[1]??null:null,
      bodyVi:headed?'':pair?.[0]??'',bodyKo:headed?'':pair?.[1]??'',
    };
    onChange([...items,next]);
    setExpanded(next.id);
    setSuggestions(undefined);
  }
  function update(id:string,patch:Partial<CatalogContent>){
    onChange(items.map(item=>item.id===id?{...item,...patch}:item));
  }
  function reorder(group:CatalogContent[],next:CatalogContent[]){
    const ids=new Set(group.map(item=>item.id));
    let index=0;
    onChange(items.map(item=>ids.has(item.id)?next[index++]:item));
  }
  function move(item:CatalogContent,kind:Kind){
    onChange([...items.filter(other=>other.id!==item.id),{...item,kind}]);
  }

  return <div className={css.columns}>
    {groups.map(({kind,vi,ko})=>{
      const group=items.filter(item=>item.kind===kind);
      const compact=mode==='services';
      return <section key={kind} className={css.card} aria-label={t(vi,ko)}
        onDragOver={event=>{if(drag&&!locked)event.preventDefault();}}
        onDrop={event=>{
          event.preventDefault();
          const source=items.find(item=>item.id===drag);
          if(compact&&source&&source.kind!==kind&&!locked)move(source,kind);
          setDrag(undefined);
        }}>
        <header className={css.sectionHead}>
          <h3>{t(vi,ko)} <span>({group.length})</span></h3>
          <div className="actions">
            {(compact||kind==='policy')&&<button type="button" disabled={locked||items.length>=120} onClick={()=>setSuggestions(kind)}>
              {compact?t('Thêm nhanh dịch vụ','서비스 빠른 추가'):t('Chọn nhóm chính sách','정책 유형 선택')}
            </button>}
            <button type="button" disabled={locked||items.length>=120} onClick={()=>insert(kind)}><Plus size={15}/>{t('Thêm mục','항목 추가')}</button>
          </div>
        </header>
        {!group.length&&<p className="muted">{t('Chưa có mục nào.','등록된 항목이 없습니다.')}</p>}
        {group.map((item,index)=>{
          const open=compact||activeItem===item.id;
          const headed=!compact||item.headingVi!==null||item.headingKo!==null;
          const complete=!hasInvalidEditorContent([item]);
          const title=t(item.headingVi||item.headingKo||'',item.headingKo||item.headingVi||'')||t('Chưa có tiêu đề','제목 없음');
          return <article className={css.row} key={item.id} onDragOver={event=>{if(drag&&!locked)event.preventDefault();}}
            onDrop={event=>{
              event.preventDefault();event.stopPropagation();
              const source=items.find(candidate=>candidate.id===drag);
              if(source&&!locked){
                if(source.kind===kind)reorder(group,reorderById(group,source.id,item.id));
                else if(compact)move(source,kind);
              }
              setDrag(undefined);
            }}>
            <div className={css.rowHead}>
              <button type="button" className={css.icon} draggable={!locked} disabled={locked}
                aria-label={t('Kéo để đổi thứ tự','드래그하여 순서 변경')} onDragStart={event=>{
                  event.dataTransfer.setData('text/plain',item.id);setDrag(item.id);
                }} onDragEnd={()=>setDrag(undefined)}><GripVertical size={16}/></button>
              {compact?<strong>{index+1}</strong>:<button type="button" className={css.expand} aria-expanded={open}
                onClick={()=>setExpanded(open?null:item.id)}><ChevronDown size={16}/>{title}</button>}
              {!compact&&<small>{complete?t('Đủ VI/KO','베트남어/한국어 완료'):t('Cần bổ sung','보완 필요')}</small>}
              <div className={css.tools}>
                <button type="button" aria-label={t('Đưa lên','위로')} disabled={locked||index===0} onClick={()=>reorder(group,moveByStep(group,item.id,-1))}><ArrowUp size={15}/></button>
                <button type="button" aria-label={t('Đưa xuống','아래로')} disabled={locked||index===group.length-1} onClick={()=>reorder(group,moveByStep(group,item.id,1))}><ArrowDown size={15}/></button>
                {compact&&<button type="button" aria-label={t('Chuyển sang nhóm còn lại','다른 그룹으로 이동')} disabled={locked}
                  onClick={()=>move(item,kind==='included'?'excluded':'included')}><ArrowLeftRight size={15}/></button>}
                {(kind==='faq'||duplicatePolicy&&kind==='policy')&&<button type="button" aria-label={t('Sao chép','복제')} disabled={locked||items.length>=120}
                  onClick={()=>insert(kind,undefined,item)}><Copy size={15}/></button>}
                <button type="button" aria-label={t('Xóa mục','항목 삭제')} disabled={locked} onClick={()=>setRemove(item)}><Trash2 size={15}/></button>
              </div>
            </div>
            {open&&<div className={css.fields}>{(['Vi','Ko'] as const).map(locale=>{
              const bodyKey=`body${locale}` as const, headingKey=`heading${locale}` as const;
              const body=item[bodyKey];
              const matches=compact?items.filter(other=>other.id!==item.id&&['included','excluded'].includes(other.kind)&&clean(body)&&clean(other[bodyKey])===clean(body)):[];
              const conflict=matches.some(other=>other.kind!==kind);
              const error=(value:string|null)=>plainInvalid(value)
                ? value?.trim()?t('Kiểm tra độ dài và ký tự <, >.','길이와 <, > 문자를 확인하세요.'):t('Cần nhập nội dung.','내용을 입력하세요.')
                : undefined;
              const bodyLabel=kind==='faq'?t('Câu trả lời','답변'):t('Nội dung','내용');
              return <div key={locale} lang={locale.toLowerCase()} className={css.language}>
                {headed&&<label>{kind==='faq'?t('Câu hỏi','질문'):t('Tiêu đề','제목')} · {locale.toUpperCase()}
                  <input value={item[headingKey]??''} maxLength={12000} disabled={locked} aria-invalid={Boolean(error(item[headingKey]))}
                    onChange={event=>update(item.id,{[headingKey]:event.target.value||null})}/>
                  {error(item[headingKey])&&<small className={css.fieldError}>{error(item[headingKey])}</small>}
                </label>}
                <label>{bodyLabel} · {locale.toUpperCase()}
                  {compact?<input value={body} maxLength={12000} disabled={locked} aria-invalid={Boolean(error(body))}
                    onChange={event=>update(item.id,{[bodyKey]:event.target.value})}/>:
                    <textarea rows={3} value={body} maxLength={12000} disabled={locked} aria-invalid={Boolean(error(body))}
                      onChange={event=>update(item.id,{[bodyKey]:event.target.value})}/>}
                  {error(body)&&<small className={css.fieldError}>{error(body)}</small>}
                  {!!matches.length&&<small className={css.warning}>{conflict?t('Nội dung cũng có ở nhóm còn lại.','같은 내용이 다른 그룹에도 있습니다.'):
                    t('Nội dung trùng trong nhóm.','그룹 내에 중복 내용이 있습니다.')}</small>}
                </label>
              </div>;
            })}</div>}
          </article>;
        })}
      </section>;
    })}
    {suggestions&&<Modal title={t('Chọn mục để thêm','추가할 항목 선택')} description={t('Chọn một mục rồi điền thông tin của tour.','항목을 선택한 뒤 투어 정보를 입력하세요.')}
      close={()=>setSuggestions(undefined)}>
      <div className="actions">{(suggestions==='policy'?policies:services).map(pair=><button type="button" key={pair[0]} onClick={()=>insert(suggestions,pair)}>{t(pair[0],pair[1])}</button>)}</div>
    </Modal>}
    {remove&&<Modal title={t('Xóa mục này?','이 항목을 삭제할까요?')}
      description={t('Thay đổi sẽ được áp dụng khi lưu sản phẩm.','상품을 저장할 때 변경 사항이 적용됩니다.')} close={()=>setRemove(undefined)}>
      <div className="actions"><button type="button" onClick={()=>setRemove(undefined)}>{t('Hủy','취소')}</button>
        <button type="button" className="danger" onClick={()=>{onChange(items.filter(item=>item.id!==remove.id));setRemove(undefined);}}>{t('Xóa','삭제')}</button></div>
    </Modal>}
  </div>;
}
