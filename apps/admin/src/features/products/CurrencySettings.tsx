import {useState} from 'react';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {useLocale} from '../../app/locale';
import {useSession} from '../../app/session';
import {ArrowRightLeft,Save} from 'lucide-react';
import type {CurrencyPolicy} from '@superez/contracts/marketplace';
import {ErrorMessage} from '../../ui/components';

const path='/catalog/currency',queryKey=['catalog-currency'];
type Response={policy:CurrencyPolicy|null};
export default function CurrencySettings(){
 const {api}=useSession(),{t}=useLocale(),cache=useQueryClient();
 const query=useQuery({queryKey,queryFn:({signal})=>api.get<Response>(path,'golf',signal),refetchOnWindowFocus:false});
 const [busy,lock]=useState(false),[error,fail]=useState<unknown>(),[saved,done]=useState(false);
 const policy=query.data?.policy;
 return <details open className="ag-fx"><summary><ArrowRightLeft size={17}/>{t('Tỷ giá chung cho tất cả sản phẩm','전체 상품 공통 환율')}
 <strong>{policy?'1 KRW = '+policy.rate+' VND':t('Chưa thiết lập','미설정')}</strong></summary>
 {query.isError?<ErrorMessage error={query.error}/>:query.data&&<form key={policy?.revision??0} onChange={()=>done(false)} onSubmit={async e=>{
   e.preventDefault();
   const form=new FormData(e.currentTarget);
   const rate=Number(form.get('rate')),step=Number(form.get('step'));
   if(busy||!confirm(t('Cập nhật tỷ giá trên tất cả sản phẩm có giá?','모든 가격 표시 상품에 환율을 적용할까요?')))return;
   lock(true);fail(null);done(false);
   try{
     const {data}=await api.write<Response>(path,'golf',{rate,step,revision:policy?.revision??0});
     cache.setQueryData(queryKey,data);done(true);
   }catch(err){fail(err)}finally{lock(false)}
 }}>
 <label>{t('VNĐ cho 1 won','1원당 베트남 동')}<input required type="number" step="0.000001" min="0.000001" max="999999.999999" name="rate" defaultValue={policy?.rate}/></label>
 <label>{t('Làm tròn gần nhất','반올림 단위')}<select name="step" defaultValue={policy?.step??1}>{[1,10,100,1000].map(n=><option key={n} value={n}>{n} KRW</option>)}</select></label>
 <button disabled={busy} className="ag-save"><Save size={16}/>{t('Lưu tỷ giá','환율 저장')}</button>
 {saved&&<span role="status">{t('Đã cập nhật','저장되었습니다')}</span>}{!!error&&<ErrorMessage error={error}/>}
 </form>}</details>
}
