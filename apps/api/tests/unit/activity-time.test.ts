import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validateItinerary} from '../../src/modules/admin/tour-itinerary.ts';
import {dailyDocument,publicDailyTour} from '../../src/modules/catalog/daily-tour.ts';
import {activityWindow} from '../../src/modules/catalog/activity-time.ts';
import {ApiError} from '../../src/shared/errors.ts';

const rows=[{time:'09:00',endTime:'10:00'},{time:'10:00',endTime:'11:00'},{time:'11:00',endTime:'12:00'}];
type Row={time?:string;endTime?:string};
const daily=(values:Row[])=>dailyDocument({itinerary:values.map((row,i)=>({...row,key:'activity-'+i}))},false);
function tour(values:Row[]){
  const days=['a','b'].map((id,n)=>({id,titleVi:id,titleKo:id,dayNumber:n+1,
    meals:{breakfast:false,lunch:false,dinner:false},images:[],overviewVi:'',overviewKo:'',
    accommodationVi:'',accommodationKo:'',transportVi:'',transportKo:'',
    activities:values.map(({time,endTime},i)=>({id:id+i,titleVi:id,titleKo:id,descriptionKo:"",descriptionVi:"",startTime:time,endTime}))}));
  return validateItinerary({days},false);
}
test('same-day boundaries, separate days and picker constraints',()=>{
  assert.equal(tour(rows).days.length,2);
  assert.equal(daily(rows).itinerary.length,3);
  const m=activityWindow(rows,1);
  for(const [time,start,end] of [['09:59',false,false],['10:00',true,false],['10:01',true,true],['11:00',false,true],['11:01',false,false]] as const){
    assert.equal(m.startAllowed(time),start);
    assert.equal(m.endAllowed(time),end);
  }
});
test('write validators reject overlap, equality, inverted times, duplicates and reorder without mutation',()=>{
  for(const values of [[rows[0],rows[0]],[rows[1],rows[0]],[rows[0],{},rows[0]],
    ...[{time:'09:59',endTime:'11:00'},{time:'10:00',endTime:'11:01'},{time:'10:00',endTime:'10:00'},{time:'10:30',endTime:'10:00'}].map(x=>[rows[0],x,rows[2]])]){
    const before=structuredClone(values);
    for(const validate of [tour,daily])assert.throws(()=>validate(values),e=>e instanceof ApiError&&e.status===422&&e.fields.some(f=>/Time$|\.time$/.test(f.path)));
    assert.deepEqual(values,before);
  }
});
test('Daily legacy ranges and media order survive projection',()=>{
  const legacy={key:'a',timeLabel:{ko:'09:00 – 10:30'},assetId:'a',extraAssetIds:['c','b']};
  assert.throws(()=>dailyDocument({itinerary:[legacy,{key:'b',time:'10:29'}]},false),ApiError);
  const model=publicDailyTour(dailyDocument({itinerary:[legacy]},false));
  assert.deepEqual(model.itinerary[0].extraAssetIds,['c','b']);
});
