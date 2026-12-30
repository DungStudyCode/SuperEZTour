import { bookingAvailable } from '../../../packages/ui/bookingAvailability';
import {CurrencyPage,PriceManagement} from './features/products/MarketPricing';
import {LocaleProvider} from './app/locale';
import ReactDOM from 'react-dom/client';
import {lazy,Suspense} from 'react';
import type {ReactNode} from 'react';
import {BrowserRouter,Navigate,Outlet,Route,Routes,useLocation} from 'react-router-dom';
import {QueryClient,QueryClientProvider} from '@tanstack/react-query';
import {AdminError} from './api/client';
import {SessionProvider,useSession} from './app/session';
import {Shell} from './app/Shell';
import {NotificationCenter} from './features/notifications/Notifications';
import {Account,Login,PasswordForm} from './features/auth/Access';
import {StateView} from './ui/components';
import {deferred} from './app/navigation';
import {ComingSoon} from './features/products/ProductWorkspace';
import {MediaLibraryPage} from './features/products/MediaLibrary';
import '@superez/contracts/styles/typography.css';
import './app/styles.css';
const DashboardPage=lazy(()=>import('./features/dashboard/Dashboard').then(m=>({default:m.DashboardPage})));
const Customers=lazy(()=>import('./features/customers/Customers').then(module=>({default:module.ConnectedCustomers})));
const TripDesk=lazy(()=>import('./features/leads/TripDesk'));
const BookingsPage=lazy(()=>import('./features/leads/Leads').then(m=>({default:m.BookingsPage})));
const LeadsPage=lazy(()=>import('./features/leads/Leads').then(m=>({default:m.LeadsPage})));
const Employees=lazy(()=>import('./features/employees/Employees').then(m=>({default:m.Employees})));
const ProductList=lazy(()=>import('./features/products/ProductList').then(m=>({default:m.ProductList})));
const ProductEditor=lazy(()=>import('./features/products/ProductEditor').then(m=>({default:m.ProductEditor})));
const AccommodationPreview=lazy(()=>import('./features/products/accommodation/AccommodationPreview'));
const BlogListPage=lazy(()=>import('./features/blog/BlogCms').then(m=>({default:m.BlogListPage})));
const BlogEditorPage=lazy(()=>import('./features/blog/BlogCms').then(m=>({default:m.BlogEditorPage})));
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
function AdminOnly({children}:{children:ReactNode}){const {state}=useSession();return state.kind==='ready'&&state.identity.role==='ADMIN'?children:<Navigate to="/forbidden" replace/>;}
ReactDOM.createRoot(document.getElementById('root')!).render(<QueryClientProvider client={cache}><LocaleProvider><SessionProvider><BrowserRouter basename="/admin"><Suspense fallback={<StateView kind="loading"/>}><Routes>
 <Route element={<Guard/>}><Route element={<Shell/>}><Route index element={<Navigate to="/dashboard" replace/>}/>
 <Route path="login"/><Route path="change-password"/><Route path="dashboard" element={<DashboardPage/>}/>
 {bookingAvailable&&<Route path="bookings" element={<BookingsPage/>}/>}
 <Route path="trips/:leadId?" element={<TripDesk/>}/><Route path="payments" element={<TripDesk payments/>}/>
 <Route path="leads" element={<LeadsPage/>}/><Route path="leads/:leadId" element={<LeadsPage/>}/>
 <Route path="customers/:customerId?" element={<AdminOnly><Customers/></AdminOnly>}/>
 <Route path="notifications" element={<NotificationCenter/>}/>
 <Route path="employees" element={<AdminOnly><Employees/></AdminOnly>}/><Route path="account" element={<Account/>}/>
 <Route path="settings/currency" element={<AdminOnly><CurrencyPage/></AdminOnly>}/>
 <Route path="products/prices" element={<AdminOnly><PriceManagement/></AdminOnly>}/>
 <Route path="products" element={<AdminOnly><ProductList/></AdminOnly>}/>
 <Route path="products/:category" element={<AdminOnly><ProductList/></AdminOnly>}/>
 <Route path="products/:category/new" element={<AdminOnly><ProductEditor/></AdminOnly>}/>
 <Route path="products/accommodation/:productId/preview" element={<AdminOnly><AccommodationPreview/></AdminOnly>}/>
 <Route path="products/:category/:productId" element={<AdminOnly><ProductEditor/></AdminOnly>}/>
 <Route path="media" element={<AdminOnly><MediaLibraryPage/></AdminOnly>}/>
 <Route path="blog" element={<AdminOnly><BlogListPage/></AdminOnly>}/>
 <Route path="blog/new" element={<AdminOnly><BlogEditorPage/></AdminOnly>}/>
 <Route path="blog/:articleId" element={<AdminOnly><BlogEditorPage/></AdminOnly>}/>
 {deferred.filter(item=>item.path!=='/media').map(item=><Route key={item.path} path={item.path.slice(1)} element={<AdminOnly><ComingSoon title={item.label} description={item.description}/></AdminOnly>}/>)}
 <Route path="forbidden" element={<StateView kind="error" message="Bạn không có quyền xem trang này."/>}/><Route path="*" element={<StateView kind="error" message="Không tìm thấy trang."/>}/></Route></Route>
 </Routes></Suspense></BrowserRouter></SessionProvider></LocaleProvider></QueryClientProvider>);
