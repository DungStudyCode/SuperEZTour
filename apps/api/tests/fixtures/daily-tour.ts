// Synthetic acceptance vectors from the Owner's handoff; never seeded into a business catalog.
export const label={ko:'테스트 일정',vi:'Lịch trình kiểm thử'};
const price=(amount:number,manualKrw:number)=>({amount,manualKrw,method:'manual'});
export function dailyFixture(){return structuredClone({destination:'phu-quoc',name:label,summary:label,overview:label,coverId:'a'.repeat(64),gallery:[{id:'a'.repeat(64),alt:label,rightsProof:'Synthetic isolated test image'}],placements:['marketplace','destination'],dailyTour:{
  durationMinutes:480,startTime:'08:00',endTime:'16:00',meal:label,transferEnabled:true,hotelEnabled:true,notesEnabled:true,maxGuests:20,
  highlights:[label],includes:[label],excludes:[],policies:[{key:'weather',title:label,description:label}],faq:[{key:'faq',question:label,answer:label}],
  itinerary:[{key:'first',time:'08:00',title:label,description:label,assetId:'a'.repeat(64)}],
  tiers:[{key:'adult',role:'adult',title:label,policy:label,min:1,max:20,active:true,price:price(1190000,69000),cost:900000,supplier:'INTERNAL-SUPPLIER'},
    {key:'child',role:'child',title:label,policy:label,min:0,max:19,active:true,price:price(850000,49000),cost:500000}],
  pickupZones:[{key:'central',title:label,mode:'included',unit:'booking'}, {key:'north',title:label,mode:'fixed',unit:'booking',price:price(350000,20000),cost:250000},
    {key:'unknown',title:label,mode:'quote-required',unit:'booking'}],
}})}
export const dailySelection={kind:'experiences',serviceDate:'2026-12-20',tierCounts:{adult:2,child:1},pickupZoneId:'north',hotel:'Khách sạn',notes:'문의',currency:'KRW'};
