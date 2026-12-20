import {ApiError} from '../../shared/errors.ts';

type Package = {packageTier?:import('@superez/contracts/marketplace').ProductTier|null;key:string; title:{ko:string;vi:string}; price:{amount:number;currency:string;unit:string;status:string}};
type Course = {location?:Record<string,unknown>;packages:Package[]; facts:{holes:number}};
type Section = {heading?:{vi:string}|null; body:{vi:string}};
export const isCourse = (s:Section) => s.heading?.vi === 'golf-travel-v1';

// A versioned, bilingual Catalog content section. Only the public projection is imported.
export function readCourse(content:Section[]):Course | undefined {
  const section=content.find(isCourse);
  if (!section) return;
  const course:Course=JSON.parse(section.body.vi);
  if (!course.packages?.length || new Set(course.packages.map(p=>p.key)).size!==course.packages.length ||
      course.packages.some(({key,price})=>!(/^[a-z][a-z0-9-]{0,79}$/).test(key) ||
        price.status!=='REFERENCE_QUOTE'||price.currency!=='VND'||price.unit!=='PER_GOLFER'||
        !Number.isSafeInteger(price.amount)||price.amount<=0)) throw new ApiError(422,'INVALID_CONFIGURATION');
  if(course.location){delete course.location.pin;delete course.location.mapsQuery}
  return course;
}

export function estimateGolf(course:Course|undefined,packageId:unknown,players:unknown,revision:number) {
  const selected=course?.packages.find(p=>p.key===packageId);
  if(!selected || typeof players!=='number'||!Number.isInteger(players)||players<1||players>999 ||
     !Number.isSafeInteger(selected.price.amount*players)) throw new ApiError(422,'INVALID_CONFIGURATION');
  return {amount:selected.price.amount*players,currency:selected.price.currency,pricingRevision:revision};
}
