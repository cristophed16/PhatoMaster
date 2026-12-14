import test from 'node:test';
import assert from 'node:assert/strict';
import {achievementNoticeTrack,baselineAchievementNotices,mergeAchievementNotices,unreadAchievements} from '../src/core/achievementNotices.js';

const track=id=>achievementNoticeTrack(id,'duels-10','fischer-64');
const medal=(id,unlocked=true)=>({id,unlocked});
test('old badges do not alert; each new badge increments until individually opened',()=>{
 const first=[medal('first'),medal('century',false),medal('streak',false)];
 const baseline=baselineAchievementNotices(null,first,['study'],track);
 const today=[medal('first'),medal('century'),medal('streak')];
 assert.deepEqual(unreadAchievements(baseline,today,track).map(x=>x.id),['century','streak']);
 assert.equal(baselineAchievementNotices(baseline,today,['study'],track),null);
 const opened=mergeAchievementNotices(baseline,{read:['century']});
 assert.deepEqual(unreadAchievements(opened,today,track).map(x=>x.id),['streak']);
 assert.equal(unreadAchievements(mergeAchievementNotices(baseline,opened,{read:['streak']}),today,track).length,0);
});
test('a delayed authoritative duel or surgery baseline does not mark recent study notifications as read',()=>{
 const local=baselineAchievementNotices(null,[medal('first')],['study'],track);
 const results=[medal('first'),medal('century'),medal('duels-10'),medal('surgery-80')];
 const synced=baselineAchievementNotices(local,results,['study','duelWins','surgery'],track);
 assert.deepEqual(unreadAchievements(synced,results,track).map(x=>x.id),['century']);
 assert.deepEqual(mergeAchievementNotices(synced,local),synced);
});
