import useEditorPreview from './useEditorPreview';
import {productRegistry} from '@superez/contracts/marketplace';
import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import ProductDetailFoundation from '../../features/commerce/product-detail/ProductDetailFoundation';
import getPrivateTourExperience from '../../features/commerce/product-detail/private-tour/PrivateTourExperience';
import { CatalogImage } from './CatalogState';
import { formatCatalogPriceAmount, marketSummary, basisLabel, mediaUrl, productPlaceLabel } from './marketplaceData';
import './Marketplace.css';

const resolvePreviewMedia = url => /^\/api\/v1\/admin\/catalog\/media\/[a-f0-9]{64}$/.test(url) ? url : mediaUrl(url);
const noRelated = { data: { items: [] } };
const PreviewImage = props => <CatalogImage {...props} resolve={resolvePreviewMedia} />;

function PreviewPricing({ product, locale, tr }) {
  const summary = marketSummary(product,locale);
  const saved=product.price;
  const amount=['fixed','starting'].includes(saved.mode)&&productRegistry[product.categoryId]?.priced
    ?formatCatalogPriceAmount(saved,locale,product.id):null;
  return <aside id="product-config" className="pd-config">
    <h2>{tr('저장된 요금', 'Giá đã lưu')}</h2>
    <p>{amount??summary.primaryText} {amount&&saved.unit?'/ '+basisLabel(saved,locale):summary.basisText}</p>
  </aside>;
}

export default function AdminTourPreview() {
  const { productId } = useParams();
  const [query] = useSearchParams();
  const [response,setResponse] = useState(null);
  const locale = query.get('lang') === 'vi' ? 'vi' : 'ko';
  const tr = (ko,vi)=>locale==='ko'?ko:vi;
  useEffect(()=>{
    const robots=document.createElement('meta');
    robots.name='robots';
    robots.content='noindex, nofollow';
    document.head.append(robots);
    return ()=>robots.remove();
  },[]);
  useEffect(()=>{
    const controller=new AbortController();
    fetch('/api/v1/admin/catalog/drafts/'+encodeURIComponent(productId)+'/preview',{
      signal:controller.signal,credentials:'same-origin',cache:'no-store',
    }).then(async result=>{
      const data=result.ok?await result.json():null;
      if(!controller.signal.aborted)setResponse({productId,data,status:result.status});
    }).catch(()=>{
      if(!controller.signal.aborted)setResponse({productId,status:0});
    });
    return ()=>controller.abort();
  },[productId]);
  const state=response?.productId===productId?response:null;
  const product=useEditorPreview(productId,state?.data);
  const back='/admin/products/'+product?.categoryId+'/'+encodeURIComponent(productId);
  if(!product)return <main className="market"><div className="market-wrap pd-missing">
    <p role="status">{!state?tr('미리보기 불러오는 중…','Đang tải bản xem trước…')
      :[401,403].includes(state.status)?tr('관리자 권한이 필요합니다.','Cần quyền Admin để xem bản này.')
        :tr('미리보기를 불러올 수 없습니다.','Không mở được bản xem trước.')}</p>
    <a href="/admin/">{tr('관리자 페이지','Mở Admin')}</a>
  </div></main>;
  const experience=getPrivateTourExperience(product);
  return <div lang={locale}>
    <header className="market-wrap" style={{paddingBlock:'1rem'}}>
      <strong>{query.get('view')==='live'?tr('작성 중인 내용','Nội dung đang nhập'):tr('관리자 미리보기 · 저장된 데이터','Bản xem trước Admin · dữ liệu đã lưu')}</strong>{' '}
      <a href={back}>{tr('편집 화면','Về màn chỉnh sửa')}</a>{' '}
      <Link to="?lang=ko" aria-current={locale==='ko'?'page':undefined}>KO</Link>{' / '}
      <Link to="?lang=vi" aria-current={locale==='vi'?'page':undefined}>VI</Link>
    </header>
    <ProductDetailFoundation key={product.id} product={product} locale={locale} tr={tr}
      returnTo={back} listSearch="" categoryName={productRegistry[product.categoryId]?.name[locale]}
      place={productPlaceLabel(product,locale)} related={noRelated} Image={PreviewImage} resolveMedia={resolvePreviewMedia}
      formatPriceBasis={basisLabel} preview
      experience={{...experience,ConfigurationPanel:PreviewPricing,sections:experience.sections.filter(section=>section.id!=='pdp-consultation')}}/>
  </div>;
}
