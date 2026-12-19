import {ProductIdentity} from './WebsiteControls';
import {Lifecycle,DeleteProduct} from './Lifecycle';
import {GolfList} from './golf/Golf';
import {HoneymoonList} from './Honeymoon';
import {DailyTourList} from './daily-tour/DailyTour';
import { marketPrice, priceFallback, marketCategory } from '@superez/contracts/marketplace';
import {adminMediaUrl} from './MediaLibrary';
import {useState} from 'react';
import {useQueryClient} from '@tanstack/react-query';
import {categoryKo,useLocale} from '../../app/locale';
import {useSession} from '../../app/session';
import {Link,useParams} from 'react-router-dom';
import {ErrorMessage,Heading,Modal,Pager,Panel,StateView} from '../../ui/components';
import {useInventory} from './drafts';
import type {InventoryItem,Publication} from './drafts';
import {categories,categoryName,isEditorKind} from './model';
import {ComingSoon} from './ProductWorkspace';
import {PrivateTourList} from './PrivateTourList';
import {AccommodationList} from './AccommodationList';
import {dateTime} from '../../ui/format';
import css from './products.module.css';

export function ProductList(){return <Lifecycle><ProductListContent/></Lifecycle>}
function ProductListContent(){
  const {t}=useLocale();
  const {category}=useParams();
  if(category==='golf')return <GolfList/>;
  if(category==='honeymoon')return <HoneymoonList/>;
  if(category==='daily-tours')return <DailyTourList/>;
  if(category==='private-tours')return <PrivateTourList/>;
  if(category==='accommodation')return <AccommodationList/>;
  if(category&&!isEditorKind(category)){
    if(!categories.some(([id])=>category===id))return <StateView kind="error" message={t('Không tìm thấy ngành hàng.','카테고리를 찾을 수 없습니다.')}/>;
  }
  return <DraftList key={category??'all'} category={category}/>;
}
function DraftList({category}:{category?:string}){
  const {t}=useLocale(),{api}=useSession(),cache=useQueryClient();
  function displayPrice(item:import('./drafts').InventoryItem){
    const p=marketPrice(item);
    if(!p)return priceFallback(item,t('vi','ko'));
    const units:Record<string,string>={
      person:t('khách','인'),group:t('nhóm','팀'),ticket:t('vé','장'),
      'person-round':t('người/vòng','인/라운드'),'person-cruise':t('khách/chuyến','인/항차'),
    };
    const unit=p.unit && units[p.unit];
    return (p.mode==='starting'?t('Từ ','최저 '):'')+
      new Intl.NumberFormat(t('vi-VN','ko-KR'),{style:'currency',currency:p.currency}).format(p.amount)+(unit?' / '+unit:'');
  }
  const titleFor=(id:string)=>t(categoryName(id),categoryKo[id]??categoryName(id));
  const [page,setPage]=useState(1),[picker,setPicker]=useState(false);
  const [busy,setBusy]=useState(false),[actionError,setActionError]=useState<unknown>(null);
  const [publication,setPublication]=useState<Publication|''>(''),[q,setSearch]=useState(''),[sort,setSort]=useState('recent');
  const labels:Record<Publication,string>={draft:t('Nháp','초안'),published:t('Công khai','공개'),unpublished:t('Đã gỡ','비공개'),archived:t('Lưu trữ','보관')};
  const selling={closed:t('Đóng bán','판매 종료'),inquiry:t('Nhận tư vấn','상담 가능'),open:t('Mở bán','판매 중')};
  const statuses=Object.keys(labels) as Publication[];
  const result=useInventory({page:String(page),category:category??'',publication,q,sort});
  const records=result.data?.items??[];
  async function togglePublish(item:InventoryItem,action:'publish'|'unpublish'){
    setBusy(true);setActionError(null);
    try{
      const endpoint=action==='publish'?'/catalog/products/'+item.id+'/publish':'/catalog/products/'+item.id+'/unpublish';
      await api.write(endpoint,'catalog_draft',{revision:item.revision});
      await cache.invalidateQueries({queryKey:['catalog-inventory']});
      await cache.invalidateQueries({queryKey:['catalog-draft']});
    }catch(cause){setActionError(cause);}finally{setBusy(false);}
  }
  return <>
    <Heading title={category?titleFor(category):t('Quản lý sản phẩm','상품 관리')}
      action={category?(isEditorKind(category)?<Link className="link-button" to={'/products/'+category+'/new'}>{t('Thêm sản phẩm','상품 추가')}</Link>:undefined):
        <button className="primary" onClick={()=>setPicker(true)}>{t('Thêm sản phẩm','상품 추가')}</button>}/>
    {category&&!isEditorKind(category)&&<ComingSoon title={titleFor(category)} description={t('Trình chỉnh sửa chuyên sâu đang phát triển.','고급 편집 기능을 개발 중입니다.')} product/>}
    <Panel title={t('Hồ sơ Catalog','상품 목록')}>
      <form className="actions pad" onSubmit={event=>{
        event.preventDefault();setSearch(String(new FormData(event.currentTarget).get('q')??'').trim());setPage(1);
      }}>
        <label>{t('Tên, mã sản phẩm hoặc UUID','상품명, 상품 코드 또는 UUID')}<input name="q" type="search" maxLength={120}/></label><button>{t('Tìm','검색')}</button>
        <label>{t('Sắp xếp','정렬')}<select value={sort} onChange={event=>{setSort(event.target.value);setPage(1);}}>
          <option value="recent">{t('Mới cập nhật','최근 수정순')}</option><option value="oldest">{t('Cũ nhất','오래된 순')}</option><option value="slug">{t('Slug A–Z','슬러그 A–Z')}</option>
        </select></label>
      </form>
      <div className="actions pad" aria-label={t('Lọc trạng thái','상태 필터')}>
        <button aria-pressed={!publication} onClick={()=>{setPublication('');setPage(1);}}>{t('Tất cả','전체')}</button>
        {statuses.map(status=><button key={status} aria-pressed={publication===status} onClick={()=>{setPublication(status);setPage(1);}}>
          {labels[status]}{result.data?' · '+result.data.counts[status]:''}
        </button>)}
      </div>
      {Boolean(actionError)&&<div className="pad"><ErrorMessage error={actionError}/></div>}
      {result.isPending?<StateView kind="loading"/>:result.isError?<div className="pad"><ErrorMessage error={result.error}/><button onClick={()=>void result.refetch()}>Thử lại</button></div>:
        records.length===0?<StateView kind="empty" message={t('Không có sản phẩm phù hợp.','조건에 맞는 상품이 없습니다.')}/>:
        <div className="scroll-table"><table className={css.table}>
          <thead><tr><th>{t('Sản phẩm','상품')}</th><th>{t('Ngành hàng','카테고리')}</th><th>{t('Điểm đến','여행지')}</th><th>{t('Giá','요금')}</th><th>{t('Công khai','공개 상태')}</th><th>{t('Kinh doanh','판매 상태')}</th><th>{t('Cập nhật','수정일')}</th><th>{t('Thao tác','작업')}</th></tr></thead>
          <tbody>{records.map(item=><tr key={item.id}>
            <td><div style={{display:'flex',alignItems:'center',gap:8}}>
              {item.editable?<Link to={'/products/'+marketCategory(item)+'/'+item.id} style={{display:'inline-flex',alignItems:'center',gap:8}}>
                {item.coverUrl&&<img src={adminMediaUrl(item.coverUrl)} alt="" width="64" height="42" loading="lazy" style={{objectFit:'cover'}}/>}
                <span>{item.nameVi||item.nameKo||item.slug}</span>
              </Link>:<span>{item.coverUrl&&<img src={adminMediaUrl(item.coverUrl)} alt="" width="64" height="42" loading="lazy" style={{objectFit:'cover'}}/>}
                {item.nameVi||item.nameKo||item.slug}</span>}
              <ProductIdentity record={item}/>{item.needsReview&&<small>{t('Cần hoàn thiện','검토 필요')}</small>}
              </div>
            </td>
            <td>{titleFor(marketCategory(item))}</td><td>{item.destination}</td><td>{displayPrice(item)}</td>
            <td><span className={css.status} data-value={item.publication}>{labels[item.publication]}</span></td>
            <td><span className={css.status} data-value={item.salesStatus}>{item.category==='accommodation'&&item.salesStatus==='inquiry'?t('Liên hệ báo giá','견적 문의'):selling[item.salesStatus]}</span></td><td>{dateTime(item.updatedAt)}</td>
            <td><details><summary aria-label={t('Thao tác','작업')}>⋯</summary>
              {item.publication!=="archived"&&<Link to={'/products/'+marketCategory(item)+'/'+item.id}>{t('Chỉnh sửa','수정')}</Link>}
              {(item.publication==='draft'||item.publication==='unpublished')&&
                <button type="button" disabled={busy} onClick={()=>void togglePublish(item,'publish')}>{t('Công khai','공개')}</button>}
              {item.publication==='published'&&
                <button type="button" disabled={busy} onClick={()=>void togglePublish(item,'unpublish')}>{t('Ngừng hiển thị','비공개 전환')}</button>}
            <DeleteProduct id={item.id}/></details></td>
          </tr>)}</tbody>
        </table></div>}
      <Pager previous={page>1?()=>setPage(page-1):undefined} next={(result.data?.total??0)>page*50?()=>setPage(page+1):undefined}/>
    </Panel>
    {picker&&<Modal title={t('Thêm sản phẩm','상품 추가')} description={t('Chọn ngành hàng.','카테고리를 선택하세요.')} close={()=>setPicker(false)}>
      <div className={css.categoryGrid}>{categories.map(([id,label])=><Link key={id} onClick={()=>setPicker(false)}
        to={'/products/'+id+(isEditorKind(id)||id==='golf'?'/new':'')}><strong>{t(label,categoryKo[id])}</strong>{!isEditorKind(id)&&id!=='golf'&&<small>{t('Đang phát triển','개발 중')}</small>}</Link>)}</div>
    </Modal>}
  </>;
}
