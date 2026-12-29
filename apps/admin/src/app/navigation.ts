import { bookingAvailable } from '../../../../packages/ui/bookingAvailability';
import {CalendarCheck,Bell,BookOpen,ChartNoAxesCombined,ContactRound,Folder,Image,LayoutDashboard,MapPinned,Package,Settings,Truck,UsersRound} from 'lucide-react';
import {productRegistry} from '@superez/contracts/marketplace';
import {categories} from '../features/products/model';
import type {LucideIcon} from 'lucide-react';

type NavigationLink={path:string;label:string;icon:LucideIcon;admin?:boolean;description?:string;children?:{path:string;label:string;deferred?:boolean}[]};

export const productNavigation=categories.map(([id,label])=>({path:'/products/'+id,label,deferred:productRegistry[id]?.capabilities.create!=='REQUIRED'}));
export const deferred=[
  {path:'/suppliers',label:'Nhà cung cấp',description:'Hồ sơ đối tác, thông tin liên hệ và điều khoản hợp tác.',icon:Truck},
  {path:'/destinations',label:'Điểm đến',description:'Quản trị danh mục điểm đến và nội dung hiển thị theo thị trường.',icon:MapPinned},
  {path:'/website',label:'Nội dung website',description:'Quản trị nội dung song ngữ và vị trí hiển thị trên Customer Website.',icon:Folder},
  {path:'/media',label:'Thư viện Media',description:'Quản lý hình ảnh dùng chung, chú thích, bản quyền và nơi sử dụng.',icon:Image},
  {path:'/reports',label:'Báo cáo & Thống kê',description:'Xem báo cáo tổng hợp và phân tích theo kỳ khi có nguồn dữ liệu được duyệt.',icon:ChartNoAxesCombined},
];
export const navigation:{title:string;links:NavigationLink[]}[]=[
  {title:'Tổng quan',links:[{path:'/dashboard',label:'Tổng quan',icon:LayoutDashboard}]},
  {title:'Kinh doanh',links:[
    ...(bookingAvailable?[{path:'/bookings',label:'Đặt dịch vụ',icon:CalendarCheck}]:[]),
    {path:'/leads',label:'Yêu cầu tư vấn',icon:ContactRound},
    {path:'/customers',label:'Khách hàng',icon:UsersRound,admin:true},
    {path:'/products',label:'Quản lý sản phẩm',icon:Package,children:[{path:'/products',label:'Tất cả sản phẩm'},{path:'/products/prices',label:'Giá theo thị trường'},...productNavigation],admin:true},
    {...deferred[0],admin:true},
  ]},
  {title:'Quản trị website',links:[{path:'/blog',label:'Blog & Travel Journal',icon:BookOpen,admin:true},...deferred.slice(1,4).map(link=>({...link,admin:true}))]},
  {title:'Hệ thống',links:[
    {path:'/settings/currency',label:'Cài đặt tiền tệ',icon:Settings,admin:true},
    {...deferred[4],admin:true},{path:'/employees',label:'Nhân viên',icon:UsersRound,admin:true},
    {path:'/notifications',label:'Thông báo',icon:Bell},{path:'/account',label:'Tài khoản',icon:Settings},
  ]},
];
