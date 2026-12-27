import {useEffect,useState} from 'react';

const text = value => typeof value === 'string' ? value : '';
const pair = value => ({ko:text(value?.ko),vi:text(value?.vi)});
const media = ids => Array.isArray(ids) ? ids.filter(id=>typeof id==='string' && /^[a-f0-9]{64}$/.test(id)) : [];
function itinerary(days) {
  if (!Array.isArray(days)) return null;
  return days.map(day => ({
    id:text(day?.id),images:media(day?.images),title:pair(day?.title),summary:pair(day?.summary),
    activities:Array.isArray(day?.activities) ? day.activities.map(item => ({
      id:text(item?.id),images:media(item?.images),period:text(item?.period),title:pair(item?.title),description:pair(item?.description),
      time:text(item?.time),end:text(item?.end),
    })) : [],
  }));
}

function tourDays(days,saved) {
  const previous = new Map((saved||[]).map(day=>[day.id,day]));
  const activitiesById = new Map((saved||[]).flatMap(day=>day.activities.map(item=>[item.id,item])));
  return days.map(({id,title,summary,activities},i)=>({
    ...previous.get(id),id:id||'day-'+i,dayNumber:i+1,titleKo:title.ko,titleVi:title.vi,
    overviewKo:summary.ko,overviewVi:summary.vi,images:previous.get(id)?.images||[],
    activities:activities.map((item,j)=>({
      ...activitiesById.get(item.id),id:item.id||i+'-'+j,startTime:item.time,endTime:item.end,
      titleKo:item.title.ko,titleVi:item.title.vi,
      descriptionKo:item.description.ko,descriptionVi:item.description.vi,
    })),
  }));
}

// Only the authenticated preview routes consume this transient, text-only overlay.
export default function useEditorPreview(productId, saved) {
  const [draft, setDraft] = useState(null);
  useEffect(() => {
    if (window.parent === window || new URLSearchParams(location.search).get('view') !== 'live') return;
    function receive({origin,source,data}) {
      if (origin !== location.origin || source !== window.parent ||
          data?.type !== 'editor-copy' || data.id !== productId) return;
      const copy = {};
      for (const field of ['name','summary','overview']) {
        const pair = data[field];
        if (typeof pair?.ko === 'string' && typeof pair.vi === 'string') copy[field] = {ko:pair.ko,vi:pair.vi};
      }
      setDraft({id:productId,copy,days:itinerary(data.days)});
    }
    window.addEventListener('message',receive);
    window.parent.postMessage({type:'editor-ready',id:productId},location.origin);
    return () => window.removeEventListener('message',receive);
  },[productId]);
  if (!saved || draft?.id !== productId) return saved;
  const result = {...saved,...draft.copy};
  const {days} = draft;
  if (saved.honeymoon) {
    result.honeymoon = {...saved.honeymoon,...draft.copy};
    if (days) result.honeymoon.days = days;
  } else if (days && saved.dailyTour) {
    result.dailyTour = {...saved.dailyTour,itinerary:days.flatMap(day=>day.activities)};
  } else if (days && saved.categoryId === 'private-tours') {
    result.itinerary = tourDays(days,saved.itinerary);
  }
  return result;
}
