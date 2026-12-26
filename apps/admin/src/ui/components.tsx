import * as Dialog from '@radix-ui/react-dialog';
import {X, CircleAlert, Inbox, LoaderCircle} from 'lucide-react';
import {useState} from 'react';
import type {ReactNode} from 'react';
import type {Status} from '../api/types';
import {AdminError} from '../api/client';
import {errorText,statusLabel} from './format';
import styles from './ui.module.css';
export function Badge({status}:{status:Status}){return <span className={styles.badge} data-status={status}>{statusLabel[status]}</span>}
export function Panel({title,children,action}:{title:string;children:ReactNode;action?:ReactNode}){return <section className={styles.panel}><div className={styles.panelHead}><h2>{title}</h2>{action}</div>{children}</section>}
export function ErrorMessage({error}:{error:unknown}){return error?<div role="alert" className={styles.failure}><CircleAlert size={17}/><div>{errorText(error)}{error instanceof AdminError&&error.reference&&<div><small>Mã yêu cầu {error.reference}</small></div>}</div></div>:null;}
export function StateView({kind,message,retry,retryLabel='Thử lại'}:{kind:'loading'|'empty'|'error';message?:string;retry?:()=>void;retryLabel?:string}){
 const Icon=kind==='loading'?LoaderCircle:kind==='empty'?Inbox:CircleAlert;
 return <div className={styles.state} role={kind==='error'?'alert':'status'}><Icon size={24}/><p>{message??(kind==='loading'?'Đang tải…':kind==='empty'?'Chưa có dữ liệu.':'Không thể tải dữ liệu.')}</p>{retry&&<button onClick={retry}>{retryLabel}</button>}</div>;
}
export function Modal({title,description,close,children,restoreFocus,drawer=false,closeLabel='Đóng'}:{title:string;description:string;close:()=>void;children:ReactNode;restoreFocus?:()=>boolean;drawer?:boolean;closeLabel?:string}){
 const [opener]=useState(()=>document.activeElement);
 return <Dialog.Root open onOpenChange={open=>{if(!open)close();}}><Dialog.Portal><Dialog.Overlay className={styles.overlay}/><Dialog.Content className={drawer?styles.drawer:styles.dialog}
   onCloseAutoFocus={event=>{event.preventDefault();if(restoreFocus?.())return;if(opener instanceof HTMLElement&&opener.isConnected&&opener!==document.body)opener.focus();else document.getElementById('main-content')?.focus();}}>
   <div className={styles.dialogHead}><div><Dialog.Title className={styles.dialogTitle}>{title}</Dialog.Title><Dialog.Description className={styles.dialogDescription}>{description}</Dialog.Description></div>
   <Dialog.Close asChild><button type="button" className="icon" aria-label={closeLabel}><X size={20}/></button></Dialog.Close></div>
   {children}
 </Dialog.Content></Dialog.Portal></Dialog.Root>;
}
export function Pager({previous,next,labels={pagination:'Phân trang',previous:'Trang trước',next:'Trang sau'}}:{previous?:()=>void;next?:()=>void;labels?:{pagination:string;previous:string;next:string}}){return <nav className={styles.pager} aria-label={labels.pagination}><button disabled={!previous} onClick={previous}>{labels.previous}</button><button disabled={!next} onClick={next}>{labels.next}</button></nav>}
export function Heading({title,subtitle,action}:{title:string;subtitle?:string;action?:ReactNode}){return <div className={styles.heading}><div><h1>{title}</h1>{subtitle&&<p>{subtitle}</p>}</div>{action}</div>}
