import {categoryKo,LanguageSwitcher,navigationKo,useLocale} from './locale';
import {useEffect,useState} from 'react';
import {ChevronDown,ChevronRight,LogOut,Menu,PanelLeftClose,PanelLeftOpen} from 'lucide-react';
import {Link,NavLink,Outlet,useLocation} from 'react-router-dom';
import {useSession} from './session';
import {navigation,productNavigation} from './navigation';
import {roleLabel} from '../ui/format';
import {NotificationBell,NotificationProvider} from '../features/notifications/Notifications';
import {Brand} from './Brand';
import styles from './shell.module.css';

export function Shell(){
  const {t}=useLocale();
  const {state,logout}=useSession(),{pathname}=useLocation();
  const [compact,setCompact]=useState(false),[mobile,setMobile]=useState(false),[leaving,setLeaving]=useState(false);
  const [opened,setOpened]=useState<boolean|null>(null);
  const productRoute=pathname==='/products'||pathname.startsWith('/products/');
  const expanded=opened??productRoute;
  useEffect(()=>{
    if(!mobile)return;
    function cancel(e:KeyboardEvent){if(e.key==='Escape')setMobile(false);}
    window.addEventListener('keydown',cancel);
    return ()=>window.removeEventListener('keydown',cancel);
  },[mobile]);
  if(state.kind!=='ready')return null;
  const isAdmin=state.identity.role==='ADMIN';
  const match=navigation.flatMap(group=>group.links).find(link=>pathname===link.path||pathname.startsWith(link.path+'/'));
  const category=productNavigation.find(link=>pathname===link.path||pathname.startsWith(link.path+'/'));
  const nested=Boolean(category)&&pathname!==category?.path;
  const navLabel=(path:string,label:string)=>t(label,navigationKo[path.slice(1)]??label);
  const childLabel=(path:string,label:string)=>t(label,path==='/products'?'모든 상품':categoryKo[path.split('/').at(-1)??'']??label);
  return <NotificationProvider key={state.identity.id}>
    <div className={styles.shell} data-compact={compact}>
      <a href="#main-content" className={styles.skip}>Chuyển đến nội dung</a>
      {mobile&&<button className={styles.mobileOverlay} onClick={()=>setMobile(false)} aria-label="Đóng menu"/>}
      <aside className={styles.sidebar} data-mobile={mobile} aria-label="Thanh điều hướng">
        <NavLink className={styles.brand} to="/dashboard" onClick={()=>setMobile(false)} title="Super EZ Tour">
          <Brand compact={compact&&!mobile}/>
        </NavLink>
        <nav aria-label="Chính">
          {navigation.map(group=>{
            const links=group.links.filter(link=>!link.admin||isAdmin);
            return links.length>0&&<section key={group.title} className={styles.group} aria-label={group.title==='Tài chính'?t(group.title,'재무'):group.title}>
              <p>{group.title==='Tài chính'?t(group.title,'재무'):group.title}</p>
              {links.map(link=>{
                const Icon=link.icon;
                return link.children?<div className={styles.productMenu} key={link.path}>
                  <button type="button" title={navLabel(link.path,link.label)} aria-expanded={expanded} aria-controls="admin-product-menu" className={productRoute?styles.active:undefined}
                    onClick={()=>{if(compact&&!mobile){setCompact(false);setOpened(true);}else setOpened(!expanded);}}>
                    <Icon size={19}/><span>{navLabel(link.path,link.label)}</span><ChevronDown size={15} className={styles.disclosure}/>
                  </button>
                  {expanded&&<div id="admin-product-menu" className={styles.children}>
                    {link.children.map(child=><NavLink end={child.path==='/products'} title={child.label} to={child.path} key={child.path}
                      className={({isActive})=>isActive?styles.active:undefined} onClick={()=>setMobile(false)}><span>{childLabel(child.path,child.label)}</span>
                      {child.deferred&&<i className={styles.deferred} aria-label="Đang phát triển" title="Đang phát triển"/>}</NavLink>)}
                  </div>}
                </div>:<NavLink key={link.path} to={link.path} title={link.label} onClick={()=>setMobile(false)}
                  className={({isActive})=>isActive?styles.active:undefined}><Icon size={19}/><span>{navLabel(link.path,link.label)}</span>
                  {link.description&&<i className={styles.deferred} aria-label="Đang phát triển" title="Đang phát triển"/>}</NavLink>;
              })}
            </section>;
          })}
        </nav>
      </aside>
      <div className={styles.workspace}>
        <header className={styles.header}>
          <button type="button" className={`icon ${styles.desktopToggle}`} aria-label={compact?'Mở rộng thanh bên':'Thu gọn thanh bên'}
            onClick={()=>setCompact(!compact)}>{compact?<PanelLeftOpen size={19}/>:<PanelLeftClose size={19}/>}</button>
          <button type="button" className={`icon ${styles.mobileToggle}`} aria-label="Menu" aria-expanded={mobile}
            onClick={()=>setMobile(!mobile)}><Menu size={20}/></button>
          <nav aria-label={t('Đường dẫn','현재 위치')} className={styles.breadcrumb}>
            <Link to="/dashboard">{t('Quản trị','관리')}</Link><ChevronRight size={14}/>
            {category?<><Link to="/products">{t('Quản lý sản phẩm','상품 관리')}</Link><ChevronRight size={14}/>
              {nested?<Link to={category.path}>{childLabel(category.path,category.label)}</Link>:<strong>{childLabel(category.path,category.label)}</strong>}
              {nested&&<><ChevronRight size={14}/><strong>{pathname.endsWith('/new')?t('Tạo mới','새 상품'):t('Chi tiết','상세')}</strong></>}</>
              :<strong>{match?.label??'Trang quản trị'}</strong>}
          </nav>
          <span className={styles.spacer}/>
          <LanguageSwitcher/>
          <NotificationBell/>
          <details className={styles.user}>
            <summary className={styles.account} aria-label="Menu tài khoản">
              <span className={styles.avatar}>{state.identity.displayName.slice(0,1).toUpperCase()}</span>
              <span><strong>{state.identity.displayName}</strong><small>{roleLabel(state.identity.role)}</small></span><ChevronDown size={14}/>
            </summary>
            <div className={styles.userMenu}>
              <Link to="/account" onClick={e=>e.currentTarget.closest('details')?.removeAttribute('open')}>Tài khoản của tôi</Link>
              <button type="button" disabled={leaving} aria-label="Đăng xuất" onClick={()=>{
                setLeaving(true);void logout().catch(()=>{}).finally(()=>setLeaving(false));
              }}><LogOut size={16}/> Đăng xuất</button>
            </div>
          </details>
        </header>
        <main id="main-content" tabIndex={-1} className={styles.main}><Outlet/></main>
      </div>
    </div>
  </NotificationProvider>;
}
