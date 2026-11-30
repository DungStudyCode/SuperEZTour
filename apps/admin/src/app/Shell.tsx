import {useState} from 'react';
import {NavLink,Outlet,useLocation} from 'react-router-dom';
import {Compass,LayoutDashboard,UsersRound,ContactRound,PanelsTopLeft,LogOut,PanelLeftClose,PanelLeftOpen,Menu} from 'lucide-react';
import {useSession} from './session';
import {roleLabel} from '../ui/format';
import styles from './shell.module.css';
import {NotificationBell,NotificationProvider} from '../features/notifications/Notifications';
const all=[['/dashboard','Tổng quan',LayoutDashboard],['/leads','Lead',ContactRound],['/employees','Nhân viên',UsersRound],['/account','Tài khoản',PanelsTopLeft]] as const;
export function Shell(){
 const {state,logout}=useSession(),loc=useLocation();
 const [compact,setCompact]=useState(false),[mobile,setMobile]=useState(false),[leaving,setLeaving]=useState(false);
 if(state.kind!=='ready')return null;
 const links=all.filter(([path])=>path!=='/employees'||state.identity.role==='ADMIN');
 const title=loc.pathname==='/notifications'?'Thông báo':links.find(([path])=>loc.pathname.startsWith(path))?.[1]??'Quản trị';
 return <NotificationProvider key={state.identity.id}><div className={styles.shell} data-compact={compact}>
 <a href="#main-content" className={styles.skip}>Chuyển đến nội dung</a>
 {mobile&&<button className={styles.mobileOverlay} onClick={()=>setMobile(false)} aria-label="Đóng menu"/>}
 <aside className={styles.sidebar} data-mobile={mobile} aria-label="Thanh điều hướng">
  <NavLink className={styles.brand} to="/dashboard" onClick={()=>setMobile(false)} title="Super EZ Tour"><span><Compass size={24}/></span><span className={styles.wordmark}>Super EZ Tour<small>Quản trị nội bộ</small></span></NavLink>
  <nav aria-label="Chính">{links.map(([path,label,Icon])=><NavLink to={path} key={path} title={label} onClick={()=>setMobile(false)} className={({isActive})=>isActive?styles.active:undefined}><Icon size={19}/><span>{label}</span></NavLink>)}</nav>
 </aside>
 <div className={styles.workspace}><header className={styles.header}>
  <button type="button" className={`icon ${styles.desktopToggle}`} aria-label={compact?'Mở rộng thanh bên':'Thu gọn thanh bên'} onClick={()=>setCompact(!compact)}>{compact?<PanelLeftOpen size={19}/>:<PanelLeftClose size={19}/>}</button>
  <button type="button" className={`icon ${styles.mobileToggle}`} aria-label="Menu" aria-expanded={mobile} onClick={()=>setMobile(!mobile)}><Menu size={21}/></button>
  <span className={styles.context}>{title}</span><span className={styles.spacer}/>
  <NotificationBell/>
  <NavLink to="/account" className={styles.account}><span className={styles.avatar}>{state.identity.displayName.slice(0,1).toUpperCase()}</span><span><strong>{state.identity.displayName}</strong><small>{roleLabel(state.identity.role)}</small></span></NavLink>
  <button type="button" className="icon" aria-label="Đăng xuất" title="Đăng xuất" disabled={leaving} onClick={()=>{setLeaving(true);void logout().catch(()=>{}).finally(()=>setLeaving(false));}}><LogOut size={19}/></button>
 </header><main id="main-content" tabIndex={-1} className={styles.main}><Outlet/></main></div></div></NotificationProvider>;
}
