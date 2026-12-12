import {createContext,useContext,useEffect,useState} from 'react';
import type {ReactNode} from 'react';

type Locale='vi'|'ko';
const LocaleContext=createContext({locale:'vi' as Locale,setLocale:(_:Locale)=>{}});
const storageKey='superez-admin-ui-locale';

export function LocaleProvider({children}:{children:ReactNode}){
  const [locale,setLocale]=useState<Locale>(()=>{
    try{return localStorage.getItem(storageKey)==='ko'?'ko':'vi';}catch{return 'vi';}
  });
  useEffect(()=>{
    document.documentElement.lang=locale;
    try{localStorage.setItem(storageKey,locale);}catch{/* UI can still switch in this tab. */}
  },[locale]);
  return <LocaleContext.Provider value={{locale,setLocale}}>{children}</LocaleContext.Provider>;
}

export function useLocale(){
  const {locale,setLocale}=useContext(LocaleContext);
  return {locale,setLocale,t:(vi:string,ko:string)=>locale==='ko'?ko:vi};
}

export function LanguageSwitcher(){
  const {locale,setLocale,t}=useLocale();
  return <div className="actions" role="group" aria-label={t('Ngôn ngữ giao diện','화면 언어')}>
    <button type="button" lang="vi" aria-pressed={locale==='vi'} onClick={()=>setLocale('vi')}>VI</button>
    <button type="button" lang="ko" aria-pressed={locale==='ko'} onClick={()=>setLocale('ko')}>KO</button>
  </div>;
}

export const categoryKo:Record<string,string>={
  'private-tours':'프라이빗 투어',accommodation:'숙소','private-transport':'전용 차량',golf:'골프',
  'attraction-tickets':'입장권',experiences:'체험',dining:'미식',cruises:'크루즈',
  'spa-wellness':'스파 및 웰니스','local-guides':'현지 가이드',
};

export const navigationKo:Record<string,string>={
  dashboard:'대시보드',leads:'상담 요청',customers:'고객',products:'상품 관리',suppliers:'공급업체',destinations:'여행지',
  website:'웹사이트 콘텐츠',media:'미디어 라이브러리',reports:'보고서 및 통계',employees:'직원',
  notifications:'알림',account:'계정',
};
