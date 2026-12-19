import assert from 'node:assert/strict';
import {test} from 'node:test';
import {nextStart,startsEarlier,syncTime} from '../src/features/products/itinerary/activityTime.ts';
import {createEmptyActivity} from '../src/features/products/itinerary/tourItineraryModel.ts';

test('new activities inherit only a valid end from the same day',()=>{
 assert.equal(nextStart([]),'');
 assert.equal(nextStart([{endTime:'12:00'},{}]),'');
 assert.equal(nextStart([{startTime:'13:00',endTime:'12:00'}]),'');
 assert.equal(nextStart([{endTime:'24:00'}]),'');
 assert.equal(nextStart([{endTime:'00:00'}]),'00:00');
 assert.equal(nextStart([{time:'09:00',timeLabel:{ko:'09:00 – 10:45'}}]),'10:45');
 assert.equal(nextStart([{time:'09:00',endTime:'',timeLabel:{ko:'09:00 – 10:45'}}]),'');
 const first=createEmptyActivity({startTime:'09:00',endTime:'14:30'});
 const second=createEmptyActivity({startTime:nextStart([first])});
 assert.equal(second.startTime,'14:30');
 assert.equal(startsEarlier([first,second],1),false);
 second.startTime='15:15';
 first.endTime='16:00';
 assert.equal(startsEarlier([first,second],1),true);
 assert.equal(second.startTime,'15:15');
 assert.equal(createEmptyActivity(second).startTime,'15:15');
 assert.equal(startsEarlier([{time:'10:00'},{},{time:'09:00'}],2),true);
});

test('Daily Tour keeps custom pickup and return times while editing the itinerary',()=>{
 const previous={startTime:'07:30',endTime:'18:00',itinerary:[{time:'08:00',endTime:'17:00'}]};
 const edited={...previous,itinerary:[{time:'09:00',endTime:'16:00'}]};
 syncTime(edited,previous);
 assert.equal(edited.startTime,'07:30');
 assert.equal(edited.endTime,'18:00');
 syncTime(edited);
 assert.equal(edited.startTime,'09:00');
 assert.equal(edited.endTime,'16:00');
 assert.equal(previous.itinerary[0].time,'08:00');
});
