export function apiQuery(values:Record<string,string|undefined>){
  const params=new URLSearchParams();
  for(const [key,value] of Object.entries(values))if(value)params.set(key,value);
  return params.size?'?'+params:'';
}
export const isUuid=(id:string)=>/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id);
export function item(id:string){
  if(!isUuid(id))throw Error('Invalid Admin object identifier');
  return id.toLowerCase();
}
