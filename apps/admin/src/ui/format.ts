import { AdminError } from '../api/client';
import type { Status } from '../api/types';
export const statusLabel:Record<Status,string>={NEW:'Mới',CONTACTED:'Đã liên hệ',CONSULTING:'Đang tư vấn',QUOTED:'Đã báo giá',CONFIRMED:'Đã xác nhận',CLOSED:'Đã đóng'};
export const dateTime=(value:string)=>new Intl.DateTimeFormat('vi-VN',{dateStyle:'short',timeStyle:'short',timeZone:'Asia/Seoul'}).format(new Date(value));
export const roleLabel=(value:string)=>value==='ADMIN'?'Quản trị viên':'Chuyên viên tư vấn';
export const number=(value:number)=>new Intl.NumberFormat('vi-VN').format(value);
export const destinations:Record<string,string>={'ha-noi':'Hà Nội','da-nang':'Đà Nẵng'};
export const disclosureReasons={INITIAL_CONTACT:'Liên hệ lần đầu',FOLLOW_UP:'Liên hệ tiếp theo',CONTACT_VERIFICATION:'Xác minh liên hệ',CONSULTATION_PREPARATION:'Chuẩn bị tư vấn',OTHER:'Lý do khác'};
export const closureReasons={CUSTOMER_CANCELLED:'Khách hủy',NO_RESPONSE:'Không phản hồi',NOT_INTERESTED:'Không còn quan tâm',DUPLICATE:'Trùng yêu cầu',INVALID_REQUEST:'Yêu cầu không hợp lệ',SPAM:'Tin rác',OTHER:'Lý do khác'};
const statusMessages:Record<number,string>={401:'Phiên đăng nhập đã hết hạn.',403:'Bạn không có quyền thực hiện thao tác này.',404:'Không tìm thấy dữ liệu hoặc bạn không có quyền truy cập.',409:'Thao tác xung đột với trạng thái hiện tại.',412:'Dữ liệu vừa thay đổi. Hãy tải lại và kiểm tra trước khi lưu.',422:'Thông tin chưa đúng định dạng. Hãy kiểm tra lại các trường.',428:'Cần tải lại phiên bản hiện tại trước khi lưu.',429:'Bạn đã đạt giới hạn thao tác. Hãy chờ rồi thử lại.',503:'Dịch vụ tạm thời không khả dụng.'};
export function errorText(error:unknown){
  if(!(error instanceof AdminError))return 'Đã xảy ra lỗi. Vui lòng thử lại.';
  if(error.code==='INVALID_CREDENTIALS')return 'Email hoặc mật khẩu chưa đúng.';
  if(error.code==='DUPLICATE_PRODUCT_SLUG')return 'Slug sản phẩm đã tồn tại. Vui lòng chọn slug khác.';
  if(error.code==='DUPLICATE_PRODUCT_CODE')return 'Mã sản phẩm đã được sử dụng cho sản phẩm khác.';
  if(error.code==='INVALID_TOUR_CHILD_PRICING')return 'Cấu hình giá trẻ em có độ tuổi hoặc giá trị chồng lấn/không hợp lệ.';
  if(error.code==='INVALID_TOUR_SEASON_OVERLAP')return 'Khoảng thời gian áp dụng giá theo mùa bị chồng lấn hoặc ngày không hợp lệ.';
  if(error.code==='INVALID_TOUR_SURCHARGE_DATES')return 'Khoảng ngày áp dụng phụ thu không hợp lệ.';
  if(error.code==='INVALID_TOUR_PRICE_TIERS')return 'Các khoảng giá theo số lượng khách bị chồng lấn hoặc nằm ngoài quy mô đoàn.';
  if(error.code==='INCOMPLETE_TOUR_PRICE')return 'Chưa hoàn tất giá bán và quy mô đoàn để công khai.';
  if(error.code==='INVALID_TOUR_ITINERARY')return 'Lịch trình có trường thiếu thông tin hoặc khung giờ chưa hợp lệ.';
  if(error.code==='LAST_ACTIVE_ADMIN')return 'Cần duy trì ít nhất một quản trị viên có thể đăng nhập.';
  if(error.code==='TIMEOUT')return 'Yêu cầu quá thời gian chờ. Hãy kiểm tra trạng thái trước khi gửi lại.';
  if(error.code==='NETWORK')return 'Không kết nối được máy chủ.';
  if(error.code==='UNEXPECTED_RESPONSE')return 'Máy chủ trả về dữ liệu không đúng định dạng.';
  if(error.code==='INVALID_CSRF_TOKEN'||error.code==='INVALID_CSRF_CHALLENGE')return 'Phiên xác nhận đã thay đổi. Hãy thử lại thao tác.';
  return (statusMessages[error.status]??'Không thể hoàn tất yêu cầu.')+(error.retryAfter?' Thử lại sau '+error.retryAfter+' giây.':'');
}
