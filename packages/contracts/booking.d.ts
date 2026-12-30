export type ItemState='CHECKING'|'AVAILABLE'|'HELD'|'UNAVAILABLE'|'BOOKED';
export type BookingItem={id:string;line:number;productId:string;revision:string;category:string;date:string;state:ItemState;hold:string};
export type Party={name:string;contact:string;adults:number;children:number;members:string;flight:string;arrival:string;notes:string};
export type Payment={id:string;amount:number;ref:string;at:string;reverse?:string};
export type Booking={
 id:string;code:string;title:string;version:number;currency:'KRW'|'VND';total:number;paid:number;
 deposit:number;due:string;party:Party;items:BookingItem[];payments:Payment[];
 status:'COMPLETED'|'CHECKING'|'ISSUE'|'DEPOSIT'|'CONFIRMED'|'VOUCHER'|'CANCEL_REQUESTED'|'CANCELLED'|'EXPIRED'|'REQUOTE';
 meeting?:{time:string;place:string;vehicle:string;note:string};
 guide?:{name:string;contact:string;phone?:string;kakao?:string;photo?:string};guideSkipped?:boolean;departed?:string;
 report?:{ref:string;amount:number;proof:string};voucher?:string;reason?:string
};
export type SupplierCheck={supplier:string;reference:string;note:string;cost?:number};
export type Transfer={bank:string;holder:string;account:string;options:{amount:number;ref:string;qr?:string}[]};
export type Detail={transfer?:Transfer;booking?:Booking;revision:string;history:{at:string;kind:string}[];internal?:Record<string,SupplierCheck>;profit?:number;finance:boolean;defaults?:Partial<Party>};
export type BookingRow=Pick<Booking,'code'|'status'|'total'|'paid'|'version'|'currency'> & {
 deposit?:number;transactions?:Payment[];completedAt?:string;departed?:string;guideAssigned?:boolean;assignee?:string;tag?:string;ready:number;balance:number;reported:boolean;overdue:boolean;ref:string;lead:string;destination:string;agent:string;updated:string;name:string;date:string;guests:number;categories:string[];count:number;due:string;title:string
};
