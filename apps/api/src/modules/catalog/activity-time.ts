// Pure domain rules shared by both Admin editors and API write validators.
type Step={startTime?:string|null;time?:string;endTime?:string|null;timeLabel?:{ko?:string;vi?:string}};
const clock=/^(?:[01]\d|2[0-3]):[0-5]\d$/;
export function activityTimes(step:Step){
  const range=[step.timeLabel?.ko,step.timeLabel?.vi]
    .map(label=>label?.match(/^\s*(\d\d:\d\d)\s*[–-]\s*(\d\d:\d\d)\s*$/))
    .find(m=>m&&clock.test(m[1])&&clock.test(m[2]));
  return {start:step.startTime||step.time||range?.[1]||'',end:step.endTime??range?.[2]??''};
}

// Omitted times stay optional. Empty rows must not hide a conflict across the gap.
export function activityWindow(day:Step[],index:number){
  const rows=day.map(activityTimes);
  const {start,end}=rows[index];
  let lower='',upper='';
  rows.forEach((row,i)=>{
    if(i<index){
      if(row.end>lower)lower=row.end;
      if(row.start>lower)lower=row.start;
    }
    if(i>index&&row.start&&(!upper||row.start<upper))upper=row.start;
  });
  const startAllowed=(v:string)=>v>=lower&&(!end||v<end)&&(!upper||v<=upper);
  const endAllowed=(v:string)=>v>start&&v>lower&&(!upper||v<=upper);
  return {startAllowed,endAllowed,
    startError:!!start&&(!clock.test(start)||!startAllowed(start)),
    endError:!!end&&(!start||!clock.test(end)||!endAllowed(end))};
}
