// Wall-clock values are not instants. Never parse them through Date.
export function formatClock(value:string):string {
  return value.replace(/(오전|오후)\s*(0?[1-9]|1[0-2]):([0-5]\d)/g,
    (_,period,h,m)=>String(+h%12+(period==='오후'?12:0)).padStart(2,'0')+':'+m)
    .replace(/\b([01]?\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?(?:\s*(AM|PM|SA|CH)\b)?/gi,
    (original,h,m,period)=>{
      if(period&&(+h<1||+h>12))return original;
      const hour=period?+h%12+(/^(PM|CH)$/i.test(period)?12:0):+h;
      return String(hour).padStart(2,'0')+':'+m;
    });
}
