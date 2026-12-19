import {activityWindow,activityTimes} from '../../../../../api/src/modules/catalog/activity-time.ts';
export {activityWindow,activityTimes};
type Step={startTime?:string|null;time?:string;endTime?:string|null;timeLabel?:{ko?:string;vi?:string}};
const clock=/^(?:[01]\d|2[0-3]):[0-5]\d$/;

// Only used when appending to the same day. Legacy Daily Tour ranges can live in a label.
export function nextStart(steps:Step[]):string{
  const previous=steps.at(-1);
  if(!previous)return '';
  const end=previous.endTime??[previous.timeLabel?.ko,previous.timeLabel?.vi]
    .map(label=>label?.match(/^\s*\d\d:\d\d\s*[–-]\s*(\d\d:\d\d)\s*$/)?.[1]).find(Boolean);
  const start=previous.startTime||previous.time;
  return end&&clock.test(end)&&(!start||end>start)?end:'';
}

export function startsEarlier(steps:Step[],index:number):boolean{
  return activityWindow(steps,index).startError;
}

// Preserve manually set tour bounds unless the editor requests a full recalculation.
export function syncTime(tour:Record<string,any>,previous?:Record<string,any>){
 const steps=tour.itinerary.filter((x:Step)=>x.time);
 const before=previous?.itinerary.filter((x:Step)=>x.time)??[];
 const keepStart=previous?.startTime&&previous.startTime!==before[0]?.time;
 const keepEnd=previous?.endTime&&previous.endTime!==nextStart(before);
 const start=keepStart?tour.startTime:steps[0]?.time||tour.startTime;
 const last=steps.at(-1);
 const end=keepEnd?tour.endTime:last?.endTime||last?.timeLabel?.ko?.match(/(\d\d:\d\d)$/)?.[1]||(tour.endTime>last?.time?tour.endTime:last?.time);
 const minutes=(v:string)=>Number(v.slice(0,2))*60+Number(v.slice(3));
 if(start&&end&&end>start)Object.assign(tour,{startTime:start,endTime:end,durationMinutes:minutes(end)-minutes(start)});
}
