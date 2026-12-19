export const places=[
  ['ha-noi','Hà Nội','하노이'],['da-nang','Đà Nẵng','다낭'],['sa-pa','Sa Pa','사파'],['ha-long','Hạ Long','하롱'],
  ['ninh-binh','Ninh Bình','닌빈'],['hue','Huế','후에'],['nha-trang','Nha Trang','나트랑'],['da-lat','Đà Lạt','달랏'],
  ['ho-chi-minh','Hồ Chí Minh','호찌민'],['phu-quoc','Phú Quốc','푸꾸옥'],
];
const xml=(value:string)=>value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g,'').replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]??c));
export function downloadWorkbook(rows:string[][]){
  const body=rows.map(row=>'<Row>'+row.map(cell=>'<Cell><Data ss:Type="String">'+xml(cell)+'</Data></Cell>').join('')+'</Row>').join('');
  const file=new Blob(['<?xml version="1.0" encoding="UTF-8"?><?mso-application progid="Excel.Sheet"?>',
    '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">',
    '<Worksheet ss:Name="Products"><Table>',body,'</Table></Worksheet></Workbook>'],{type:'application/xml;charset=utf-8'});
  const url=URL.createObjectURL(file);
  const link=document.createElement('a');
  link.href=url;link.download='super-ez-products.xml';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
