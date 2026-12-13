import {useEffect,useState} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {useQuery} from '@tanstack/react-query';
import {useSession} from '../../../app/session';
import {useLocale} from '../../../app/locale';
import {useCatalogDestinations} from '../drafts';
import {uploadMediaFile} from '../media/uploadService';
import {ErrorMessage} from '../../../ui/components';
import {AdminError} from '../../../api/client';
import './dailyTourAdmin.css';

type Data=Record<string,any>;
const root='/catalog/daily-tours',home='/products/daily-tours';
const pair=()=>({ko:'',vi:''}), uid=()=> 'd-'+crypto.randomUUID();
const price=()=>({amount:null,method:'automatic',manualKrw:null});
const fresh=():Data=>({publication:'draft',salesStatus:'inquiry',document:{destination:'',name:pair(),summary:pair(),overview:pair(),gallery:[],coverId:'',placements:['marketplace','destination'],internalNotes:'',dailyTour:{
  durationMinutes:null,startTime:'',endTime:'',meal:pair(),transferNote:pair(),transferEnabled:true,hotelEnabled:true,notesEnabled:true,maxGuests:20,
  validFrom:'',validUntil:'',weekdays:[0,1,2,3,4,5,6],highlights:[],itinerary:[],includes:[],excludes:[],policies:[],faq:[],tiers:[],pickupZones:[]}}});

export function DailyTourList(){
  const {api}=useSession(),{locale,t}=useLocale(),[search,setSearch]=useState('');
  const result=useQuery({queryKey:['daily-tours'],queryFn:({signal})=>api.get<{items:Data[]}>(root,'daily_tour',signal)});
  return <div className="daily-admin"><header><h1>{t('Quản lý Daily Tour','데일리 투어 관리')}</h1><Link to={home+'/new'}>{t('Thêm Daily Tour','투어 추가')}</Link></header>
    <label>{t('Tìm sản phẩm','상품 검색')}<input value={search} onChange={e=>setSearch(e.target.value)}/></label>
    {result.isPending&&<p>{t('Đang tải…','불러오는 중…')}</p>}{result.error&&<ErrorMessage error={result.error}/>}
    <table><thead><tr><th>{t('Sản phẩm','상품')}</th><th>{t('Xuất bản','공개 상태')}</th><th>{t('Bán hàng','판매 상태')}</th></tr></thead><tbody>{result.data?.items.filter(x=>(x.name.ko+' '+x.name.vi).toLowerCase().includes(search.toLowerCase())).map(x=><tr key={x.id}><td><Link to={home+'/'+x.id}>{x.name[locale]||x.slug}</Link></td><td>{x.publication}</td><td>{x.salesStatus}</td></tr>)}</tbody></table>
  </div>;
}

export function DailyTourEditor({id}:{id?:string}){
  const {api}=useSession(),{locale,t}=useLocale(),navigate=useNavigate(),destinations=useCatalogDestinations();
  const [record,setRecord]=useState<Data>(fresh),[saved,setSaved]=useState(''),[tab,setTab]=useState(0),[busy,setBusy]=useState(false),[error,setError]=useState<unknown>(),[issues,setIssues]=useState<string[]>([]);
  const query=useQuery({queryKey:['daily-tour',id],enabled:!!id,queryFn:({signal})=>api.get<Data>(root+'/'+id,'daily_tour',signal)});
  useEffect(()=>{if(query.data){setRecord(query.data);setSaved(JSON.stringify(query.data))}},[query.data]);
  const dirty=JSON.stringify(record)!==saved;
  useEffect(()=>{const handler=(e:BeforeUnloadEvent)=>{if(dirty){e.preventDefault();e.returnValue=''}};window.addEventListener('beforeunload',handler);return ()=>window.removeEventListener('beforeunload',handler)},[dirty]);
  const doc=record.document,tour=doc.dailyTour;
  function set(path:string,value:unknown){setRecord(old=>{const next=structuredClone(old);let cursor=next;const parts=path.split('.');for(const p of parts.slice(0,-1))cursor=cursor[p];cursor[parts.at(-1)!]=value;return next})}
  function get(path:string):any{return path.split('.').reduce((v,p)=>v?.[p],record)}
  const fieldError=(path:string)=>issues.some(p=>p===path.replace(/^document\.(dailyTour\.)?/,'')||p.startsWith(path.replace(/^document\.(dailyTour\.)?/,'')+'.'));
  function field(path:string,label:string,type='text',options?:[string,string][]){
    const value=get(path),invalid=fieldError(path);
    return <label className={invalid?'invalid':''} key={path}>{label}{options?<select value={value??''} onChange={e=>set(path,e.target.value)}>{options.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select>:
      type==='checkbox'?<input type="checkbox" checked={!!value} onChange={e=>set(path,e.target.checked)}/>:
      type==='textarea'?<textarea value={value??''} onChange={e=>set(path,e.target.value)} rows={3}/>:
      <input type={type} value={value??''} min={type==='number'?0:undefined} onChange={e=>set(path,type==='number'?(e.target.value===''?null:Number(e.target.value)):e.target.value)}/>}
      {invalid&&<small role="alert">{t('Kiểm tra nội dung trường này.','이 항목을 확인하세요.')}</small>}</label>;
  }
  function bilingual(path:string,label:string,long=false){return <fieldset><legend>{label}</legend><div className="daily-pair">{field(path+'.ko','한국어',long?'textarea':'text')}{field(path+'.vi','Tiếng Việt',long?'textarea':'text')}</div></fieldset>}
  function collection(path:string,title:string,create:()=>Data,render:(path:string,item:Data)=>React.ReactNode){
    const items=get(path) as Data[];
    function move(i:number,delta:number){const values=[...items];[values[i],values[i+delta]]=[values[i+delta],values[i]];set(path,values)}
    return <section className="daily-collection"><h2>{title}</h2>{items.map((item,i)=><div className="daily-row" key={item.key||item.id||i}>
      <div className="daily-order"><span>{i+1}</span><button type="button" disabled={i===0} onClick={()=>move(i,-1)} aria-label={t('Lên','위로')}>↑</button><button type="button" disabled={i===items.length-1} onClick={()=>move(i,1)} aria-label={t('Xuống','아래로')}>↓</button><button type="button" onClick={()=>set(path,items.filter((_,n)=>n!==i))}>{t('Xóa','삭제')}</button></div>{render(path+'.'+i,item)}</div>)}
      <button type="button" onClick={()=>set(path,[...items,create()])}>+ {t('Thêm','추가')}</button></section>;
  }
  const pairList=(name:string,title:string)=>collection('document.dailyTour.'+name,title,pair,p=>bilingual(p,title,true));
  function prices(path:string){return <div className="daily-pair">{field(path+'.amount',t('Giá bán VND','판매가 VND'),'number')}{field(path+'.method',t('Giá thị trường Hàn Quốc','한국 시장 요금'),'text',[['automatic',t('Theo tỷ giá chung','공통 환율')],['manual',t('Nhập giá KRW','KRW 직접 입력')]])}{get(path+'.method')==='manual'&&field(path+'.manualKrw','KRW','number')}</div>}
  async function save(publication:string){setBusy(true);setError(null);setIssues([]);try{const result=await api.write<Data>(root,'daily_tour',{...record,publication});setRecord(result.data);setSaved(JSON.stringify(result.data));if(!id)navigate(home+'/'+result.data.id,{replace:true})}catch(e){setError(e);if(e instanceof AdminError)setIssues(e.fields.map(f=>f.path))}finally{setBusy(false)}}
  const tabs=[t('Thông tin chung','기본 정보'),t('Hình ảnh','사진'),t('Điểm nổi bật & lịch trình','소개 및 일정'),t('Gói & giá','요금'),t('Đón trả','픽업'),t('Dịch vụ & chính sách','서비스 및 정책'),t('Nhà cung cấp & nội bộ','공급업체 및 내부'),t('Xuất bản','공개')];
  if(id&&query.isPending)return <p>{t('Đang tải…','불러오는 중…')}</p>;
  return <div className="daily-admin"><header><div><Link to={home}>Daily Tour</Link><h1>{doc.name[locale]||t('Daily Tour mới','새 데일리 투어')}</h1><small role="status">{dirty?t('Có thay đổi chưa lưu','저장하지 않은 변경 사항'):t('Đã lưu','저장됨')}</small></div><div><button disabled={busy} onClick={()=>void save(record.publication)}>{t('Lưu','저장')}</button>{id&&<a href={'/marketplace/admin-preview/daily-tours/'+id+'?lang='+locale} target="_blank" rel="noreferrer">{t('Xem Customer','고객 화면')}</a>}</div></header>
    {(error||query.error)&&<ErrorMessage error={error||query.error}/>}<nav aria-label={t('Nhóm quản trị','관리 항목')}>{tabs.map((label,i)=><button key={i} aria-pressed={tab===i} onClick={()=>setTab(i)}>{label}</button>)}</nav>
    <fieldset disabled={busy} className="daily-panel">
    {tab===0&&<>{bilingual('document.name',t('Tên sản phẩm','상품명'))}{field('document.destination',t('Điểm đến','지역'),'text',[['',t('Chọn điểm đến','지역 선택')],...(destinations.data?.items.map(x=>[x.id,x.id] as [string,string])??[])])}
      {bilingual('document.summary',t('Tóm tắt','요약'),true)}{bilingual('document.overview',t('Giới thiệu','소개'),true)}<div className="daily-pair">{field('document.dailyTour.durationMinutes',t('Thời lượng (phút)','소요 시간 (분)'),'number')}{field('document.dailyTour.startTime',t('Bắt đầu','시작'),'time')}{field('document.dailyTour.endTime',t('Kết thúc','종료'),'time')}</div>{bilingual('document.dailyTour.meal',t('Bữa ăn','식사'))}</>}
    {tab===1&&<><label>{t('Tải ảnh lên Shared Media','공유 미디어 사진 업로드')}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={async e=>{const file=e.target.files?.[0];if(!file)return;setBusy(true);try{const media=await uploadMediaFile(api,file,'image');if(!doc.gallery.some((x:Data)=>x.id===media.id)){set('document.gallery',[...doc.gallery,{id:media.id,alt:pair(),caption:pair(),rightsProof:''}]);if(!doc.coverId)set('document.coverId',media.id)}}catch(e){setError(e)}finally{setBusy(false)}}}/></label>
      {collection('document.gallery',t('Album ảnh','사진 앨범'),()=>({id:'',alt:pair(),caption:pair(),rightsProof:''}),(p,a)=><>{a.id&&<img src={'/api/v1/admin/catalog/media/'+a.id} alt={a.alt[locale]}/>}<button type="button" onClick={()=>set('document.coverId',a.id)}>{a.id===doc.coverId?t('Ảnh bìa','대표 사진'):t('Đặt làm ảnh bìa','대표 사진 설정')}</button>{bilingual(p+'.alt',t('Mô tả ảnh','대체 텍스트'))}{bilingual(p+'.caption',t('Chú thích','캡션'))}{field(p+'.rightsProof',t('Bằng chứng quyền sử dụng','사용 권한 근거'),'textarea')}</>)}</>}
    {tab===2&&<>{pairList('highlights',t('Điểm nổi bật','주요 특징'))}{collection('document.dailyTour.itinerary',t('Lịch trình','일정'),()=>({key:uid(),time:'',timeLabel:pair(),title:pair(),description:pair(),assetId:''}),(p)=> <>{field(p+'.time',t('Giờ','시간'),'time')}{bilingual(p+'.timeLabel',t('Nhãn thời gian tùy chọn','시간 설명'))}{bilingual(p+'.title',t('Hoạt động','활동'))}{bilingual(p+'.description',t('Mô tả','설명'),true)}{field(p+'.assetId',t('Ảnh hoạt động','활동 사진'),'text',[['',t('Không ảnh','사진 없음')],...doc.gallery.map((a:Data)=>[a.id,a.alt[locale]||a.id.slice(0,8)])])}</>)}</>}
    {tab===3&&<><Link to="/settings/currency">{t('Tỷ giá chung','공통 환율')}</Link><div className="daily-pair">{field('document.dailyTour.maxGuests',t('Số khách tối đa','최대 인원'),'number')}{field('document.dailyTour.validFrom',t('Hiệu lực từ','시작일'),'date')}{field('document.dailyTour.validUntil',t('Hiệu lực đến','종료일'),'date')}</div><fieldset><legend>{t('Ngày khởi hành trong tuần','출발 요일')}</legend>{[0,1,2,3,4,5,6].map(day=><label key={day}><input type="checkbox" checked={tour.weekdays.includes(day)} onChange={e=>set('document.dailyTour.weekdays',e.target.checked?[...tour.weekdays,day].sort():tour.weekdays.filter((v:number)=>v!==day))}/>{locale==='ko'?['일','월','화','수','목','금','토'][day]:['CN','T2','T3','T4','T5','T6','T7'][day]}</label>)}</fieldset>
      {collection('document.dailyTour.tiers',t('Nhóm khách & giá','고객 유형 및 요금'),()=>({key:uid(),role:'adult',title:pair(),policy:pair(),min:1,max:20,active:true,price:price(),cost:null,supplier:''}),(p)=><>{bilingual(p+'.title',t('Tên nhóm','유형 이름'))}{field(p+'.role',t('Loại khách','고객 구분'),'text',[['adult',t('Người lớn','성인')],['child',t('Trẻ em','아동')],['infant',t('Em bé','유아')]])}{bilingual(p+'.policy',t('Điều kiện tuổi / chiều cao','연령 / 신장 조건'))}<div className="daily-pair">{field(p+'.min',t('Tối thiểu','최소'),'number')}{field(p+'.max',t('Tối đa','최대'),'number')}{field(p+'.active',t('Đang sử dụng','사용 중'),'checkbox')}</div>{prices(p+'.price')}</>)}</>}
    {tab===4&&<>{field('document.dailyTour.transferEnabled',t('Có đưa đón','픽업 제공'),'checkbox')}{field('document.dailyTour.hotelEnabled',t('Cho nhập khách sạn','호텔 입력'),'checkbox')}{field('document.dailyTour.notesEnabled',t('Cho nhập ghi chú','요청 사항 입력'),'checkbox')}{bilingual('document.dailyTour.transferNote',t('Hướng dẫn đưa đón','픽업 안내'),true)}
      {collection('document.dailyTour.pickupZones',t('Khu vực đón','픽업 지역'),()=>({key:uid(),title:pair(),note:pair(),mode:'included',unit:'booking',price:price(),cost:null}),(p)=><>{bilingual(p+'.title',t('Khu vực','지역'))}{bilingual(p+'.note',t('Ghi chú','안내'))}{field(p+'.mode',t('Phụ phí','추가 요금'),'text',[['included',t('Bao gồm','포함')],['fixed',t('Cố định','고정 요금')],['quote-required',t('Cần tư vấn','상담 필요')]])}{get(p+'.mode')==='fixed'&&<>{field(p+'.unit',t('Đơn vị','단위'),'text',[['booking',t('Mỗi lượt đặt','예약당')],['guest',t('Mỗi khách','인당')]])}{prices(p+'.price')}</>}</>)}</>}
    {tab===5&&<>{pairList('includes',t('Bao gồm','포함'))}{pairList('excludes',t('Không bao gồm','불포함'))}{collection('document.dailyTour.policies',t('Chính sách','정책'),()=>({key:uid(),title:pair(),description:pair()}),p=><>{bilingual(p+'.title',t('Tiêu đề','제목'))}{bilingual(p+'.description',t('Nội dung','내용'),true)}</>)}{collection('document.dailyTour.faq','FAQ',()=>({key:uid(),question:pair(),answer:pair()}),p=><>{bilingual(p+'.question',t('Câu hỏi','질문'))}{bilingual(p+'.answer',t('Trả lời','답변'),true)}</>)}</>}
    {tab===6&&<>{tour.tiers.map((v:Data,i:number)=><fieldset key={v.key}><legend>{v.title[locale]}</legend>{field('document.dailyTour.tiers.'+i+'.supplier',t('Nhà cung cấp','공급업체'))}{field('document.dailyTour.tiers.'+i+'.cost',t('Giá vốn VND','원가 VND'),'number')}<output>{t('Lợi nhuận sau khi lưu','저장 후 이익')}: {v.profit??'—'}</output></fieldset>)}{tour.pickupZones.map((v:Data,i:number)=><fieldset key={v.key}><legend>{v.title[locale]}</legend>{field('document.dailyTour.pickupZones.'+i+'.cost',t('Giá vốn phụ phí VND','픽업 원가 VND'),'number')}<output>{t('Lợi nhuận sau khi lưu','저장 후 이익')}: {v.profit??'—'}</output></fieldset>)}{field('document.internalNotes',t('Ghi chú nội bộ','내부 메모'),'textarea')}</>}
    {tab===7&&<>{field('salesStatus',t('Trạng thái bán hàng','판매 상태'),'text',[['open',t('Mở bán','판매 중')],['inquiry',t('Nhận tư vấn','상담 가능')],['closed',t('Đóng bán','판매 종료')]])}<fieldset><legend>{t('Vị trí hiển thị','노출 위치')}</legend>{['marketplace','destination'].map(p=><label key={p}><input type="checkbox" checked={doc.placements.includes(p)} onChange={e=>set('document.placements',e.target.checked?[...doc.placements,p]:doc.placements.filter((v:string)=>v!==p))}/>{p==='marketplace'?'Marketplace':t('Điểm đến','지역')}</label>)}</fieldset><div className="daily-actions"><button onClick={()=>void save('draft')}>{t('Lưu nháp','초안 저장')}</button><button onClick={()=>void save('published')}>{t('Kiểm tra & xuất bản','검증 및 공개')}</button><button onClick={()=>void save('unpublished')}>{t('Ẩn sản phẩm','상품 숨기기')}</button></div></>}
    </fieldset>
  </div>;
}
