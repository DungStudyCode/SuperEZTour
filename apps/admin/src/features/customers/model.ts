export type CustomerStatus = 'active' | 'locked';
export type Customer = {
  locale?: 'ko' | 'vi'; inquiries?:number; tripCount?:number;
  id: string; name?: string; email?: string; phone?: string; avatarUrl?: string;
  method?: 'EMAIL' | 'KAKAO'; registeredAt?: string; lastLoginAt?: string;
  status: CustomerStatus; emailVerified?: boolean;
};
export type CustomerDetail = Customer & {
  canManage: boolean;
  trips?: { id:string; name:string; updatedAt?:string }[];
  consultationRequests?: { id:string; leadId?:string; title:string; createdAt?:string }[];
  history?: { id:string; description:string; occurredAt?:string }[];
};
export type CustomerFilters = { search:string; status:string; verification:string; method:string; page:number };
export type CustomerAction = {kind:'delete';reason:string;confirmation:string} | {kind:'lock'; reason:string} | {kind:'unlock' | 'revoke'};
export type CustomerAdapter = {
  cacheKey:string;
  list(filters:CustomerFilters,signal:AbortSignal):Promise<{items:Customer[]; hasNext:boolean}>;
  detail(id:string,signal:AbortSignal):Promise<CustomerDetail>;
  perform(id:string,action:CustomerAction):Promise<void>;
};
const unavailable = async () => { throw new Error('Customer data unavailable'); };
export const customerAdapter:CustomerAdapter = {
  cacheKey:'unavailable', list:unavailable, detail:unavailable, perform:unavailable,
};
export const initialFilters:CustomerFilters = {search:'',status:'',verification:'',method:'',page:1};

