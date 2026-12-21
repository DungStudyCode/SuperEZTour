import {tripFields} from '@superez/contracts/my-trip';

// Only fields declared by the booking contract may enter a saved trip.
export function serviceSelection(product, selection) {
  const kind=product.categoryId;
  const fields=tripFields[kind];
  if(!fields)throw new Error('Unknown service');
  const guests={
    adults:Number(selection.adults??Math.max(2,product.minGuests??1)),
    children:Number(selection.children??0)
  };
  const count=guests.adults+guests.children;
  const configuration={kind};
  for(const [field,type] of Object.entries(fields)){
    if(type==='date'&&selection.requestedDate)configuration[field]=selection.requestedDate;
    if(type==='time'&&selection.time)configuration[field]=selection.time;
    if(['guests','groupSize','passengers'].includes(field))configuration[field]=count;
    if(field==='adults')configuration.adults=guests.adults;
  }
  return {guests,configuration,quantity:kind==='attraction-tickets'?count:1};
}
