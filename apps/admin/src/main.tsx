import ReactDOM from 'react-dom/client';
import {lazy,Suspense} from 'react';
import {BrowserRouter,Navigate,Outlet,Route,Routes,useLocation} from 'react-router-dom';
import {QueryClient,QueryClientProvider} from '@tanstack/react-query';
import {AdminError} from './api/client';
import {SessionProvider,useSession} from './app/session';
import {Shell} from './app/Shell';
import {NotificationCenter} from './features/notifications/Notifications';
import {Account,Login,PasswordForm} from './features/auth/Access';
import {StateView} from './ui/components';
import './app/styles.css';
const DashboardPage=lazy(()=>import('./features/dashboard/Dashboard').then(m=>({default:m.DashboardPage})));
const LeadsPage=lazy(()=>import('./features/leads/Leads').then(m=>({default:m.LeadsPage})));
const Employees=lazy(()=>import('./features/employees/Employees').then(m=>({default:m.Employees})));
const cache=new QueryClient({defaultOptions:{queries:{staleTime:20000,refetchOnWindowFocus:false,
 retry:(n,error)=>n<1&&error instanceof AdminError&&(error.status===503||error.code==='NETWORK'||error.code==='TIMEOUT')},mutations:{retry:false}}});
function Guard(){
 const {state,refresh}=useSession(); const loc=useLocation();
 if(state.kind==='loading')return <StateView kind="loading"/>;
 if(state.kind==='unavailable')return <StateView kind="error" message="Không thể xác minh phiên đăng nhập." retry={()=>void refresh()}/>;
 if(state.kind==='guest')return loc.pathname==='/login'?<Login/>:<Navigate to="/login" replace/>;
 if(state.kind!=='ready')return null;
 if(state.identity.passwordChangeRequired)return loc.pathname==='/change-password'?<PasswordForm required/>:<Navigate to="/change-password" replace/>;
 if(loc.pathname==='/login'||loc.pathname==='/change-password')return <Navigate to="/dashboard" replace/>;
 return <Outlet/>;
}
function AdminOnly(){const {state}=useSession();return state.kind==='ready'&&state.identity.role==='ADMIN'?<Employees/>:<Navigate to="/forbidden" replace/>;}
ReactDOM.createRoot(document.getElementById('root')!).render(<QueryClientProvider client={cache}><SessionProvider><BrowserRouter basename="/admin"><Suspense fallback={<StateView kind="loading"/>}><Routes>
 <Route element={<Guard/>}><Route element={<Shell/>}><Route index element={<Navigate to="/dashboard" replace/>}/>
 <Route path="login"/><Route path="change-password"/><Route path="dashboard" element={<DashboardPage/>}/>
 <Route path="leads" element={<LeadsPage/>}/><Route path="leads/:leadId" element={<LeadsPage/>}/>
 <Route path="notifications" element={<NotificationCenter/>}/>
 <Route path="employees" element={<AdminOnly/>}/><Route path="account" element={<Account/>}/>
 <Route path="forbidden" element={<StateView kind="error" message="Bạn không có quyền xem trang này."/>}/><Route path="*" element={<StateView kind="error" message="Không tìm thấy trang."/>}/></Route></Route>
 </Routes></Suspense></BrowserRouter></SessionProvider></QueryClientProvider>);
