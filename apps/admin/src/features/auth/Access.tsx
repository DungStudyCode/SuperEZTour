import {LanguageSwitcher,useLocale} from '../../app/locale';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Brand } from '../../app/Brand';
import { useSession } from '../../app/session';
import { ErrorMessage,Panel } from '../../ui/components';
import { roleLabel } from '../../ui/format';
import style from './access.module.css';

export function Login(){
 const {t}=useLocale();
 const {login}=useSession(),[error,setError]=useState<unknown>(null);
 const {register,handleSubmit,resetField,formState:{isSubmitting,errors}}=useForm<{email:string;password:string}>();
 return <main className={style.canvas}><aside className={style.identity}><Brand/><span>{t('Cổng quản trị','관리자 포털')}</span></aside>
 <section className={style.card}><LanguageSwitcher/><h1>{t('Đăng nhập quản trị','관리자 로그인')}</h1><p>{t('Sử dụng tài khoản nhân viên để tiếp tục.','직원 계정으로 로그인하세요.')}</p>
 <form onSubmit={handleSubmit(async values=>{setError(null);try{await login(values.email,values.password);}catch(e){setError(e);}finally{resetField('password');}})}>
 <label>{t('Email công việc','업무 이메일')}<input type="email" autoComplete="username" {...register('email',{required:true})}/></label>
 <label>{t('Mật khẩu','비밀번호')}<input type="password" autoComplete="current-password" {...register('password',{required:true})}/></label>
 {(errors.email||errors.password)&&<p role="alert">{t('Nhập email và mật khẩu.','이메일과 비밀번호를 입력하세요.')}</p>}<ErrorMessage error={error}/><button className="primary" disabled={isSubmitting}>{isSubmitting?t('Đang đăng nhập…','로그인 중…'):t('Đăng nhập','로그인')}</button></form></section></main>;
}
export function PasswordForm({required=false}:{required?:boolean}){
 const {change,logout}=useSession(),[error,setError]=useState<unknown>(null),[done,setDone]=useState(false);
 const {register,handleSubmit,reset,watch,formState:{isSubmitting,errors}}=useForm<{current:string;password:string;confirmation:string}>();
 const form=<form onSubmit={handleSubmit(async v=>{setError(null);setDone(false);try{await change(v.password,required?undefined:v.current);setDone(true);}catch(e){setError(e);}finally{reset();}})}>
 {!required&&<label>Mật khẩu hiện tại<input type="password" autoComplete="current-password" {...register('current',{required:true})}/></label>}
 <label>Mật khẩu mới<input type="password" autoComplete="new-password" {...register('password',{required:true,validate:v=>[...v].length>=15&&new TextEncoder().encode(v).length<=1024})}/></label>
 <label>Nhập lại mật khẩu<input type="password" autoComplete="new-password" {...register('confirmation',{required:true,validate:v=>v===watch('password')})}/></label>
 {(errors.current||errors.password||errors.confirmation)&&<p role="alert">Kiểm tra mật khẩu hiện tại và xác nhận mật khẩu mới có ít nhất 15 ký tự.</p>}
 <ErrorMessage error={error}/>{done&&<p role="status">Đã đổi mật khẩu.</p>}<div className="actions"><button className="primary" disabled={isSubmitting}>Đổi mật khẩu</button>{required&&<button type="button" onClick={()=>void logout().catch(setError)}>Đăng xuất</button>}</div></form>;
 if(required)return <main className={style.canvas}><aside className={style.identity}><Brand/><span>Cổng quản trị</span></aside><section className={style.card}><h1>Đặt mật khẩu mới</h1><p>Đổi mật khẩu tạm trước khi vào trang quản trị.</p>{form}</section></main>;
 return <Panel title="Đổi mật khẩu"><div className="pad limit">{form}</div></Panel>;
}
export function Account(){
 const {state}=useSession();
 if(state.kind!=='ready')return null;
 return <><h1>Tài khoản</h1><div className="stack"><Panel title="Thông tin tài khoản"><div className="pad"><strong>{state.identity.displayName}</strong><p>{roleLabel(state.identity.role)}</p></div></Panel><PasswordForm/></div></>;
}
