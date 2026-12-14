import test from 'node:test';
import assert from 'node:assert/strict';
import {gardenProtectedQuestions,refreshGardenSession,usesStudyScene} from '../src/core/gardenReviewTiming.js';
import {gardenEnamQueue,gardenEnamReviews} from '../src/core/gardenEnamReview.js';
const now=Date.parse('2026-12-11T22:00:00Z'),at=offset=>new Date(now+offset).toISOString();
const day=86_400_000;
const q=id=>({id,book:'ENAM 2025',chapter:'5',chapterTitle:'Cirugía General',options:['A','B'],answer:0});
const plot={key:'enam::ENAM 2025::5',bank:'enam',title:'Cirugía General'};
const miss=(questionId,offset=-3*day)=>({id:'miss-'+questionId,questionId,correct:false,at:at(offset)});
const hit=(questionId,offset,level='verySure')=>({id:'hit-'+questionId,questionId,correct:true,retrospectiveConfidence:level,at:at(offset)});

test('a confident success cannot fill a Garden round before the longer of FSRS or the minimum spacing',()=>{
 const data={questions:['fresh','protected-by-fsrs','protected-after-recovery','forgot-again','eligible','uncertain'].map(q),attempts:[
  ...['protected-by-fsrs','forgot-again','eligible','uncertain'].map(id=>miss(id,-8*day)),
  hit('protected-by-fsrs',-2*day),hit('forgot-again',-2*day),{...miss('forgot-again',-1000),id:'new-miss-forgot-again'},hit('eligible',-2*day),
  hit('uncertain',-10000,'hesitant'),
  {...miss('protected-after-recovery',-10000),reevaluationResult:'recovered',reevaluatedAt:at(-5000),reevaluationConfidence:'verySure'},
 ],cards:{'protected-by-fsrs':{dueAt:at(3*day)},'protected-after-recovery':{dueAt:at(-2000)},eligible:{dueAt:at(-1000)}}};
 const before=structuredClone(data);
 const protection=gardenProtectedQuestions(data,now);
 assert.equal(protection.get('protected-by-fsrs'),now+3*day);
 assert.equal(protection.get('protected-after-recovery'),now+day-5000);
 const queue=gardenEnamQueue(gardenEnamReviews(data,[plot],{now}).get(plot.key),{random:()=>.9});
 assert.equal(queue[0],'fresh');
 assert.deepEqual(new Set(queue),new Set(['fresh','forgot-again']));
 assert.deepEqual(data,before,'selection must not change history or FSRS');
 const tomorrow=gardenEnamQueue(gardenEnamReviews(data,[plot],{now:now+day}).get(plot.key),{random:()=>.9});
 assert.ok(!tomorrow.includes('protected-after-recovery'),'a recovered item is no longer a pending error in this garden round');
 assert.ok(!tomorrow.includes('protected-by-fsrs'));
});

test('a paused draft removes stale pending items without skipping feedback or prior attempts',()=>{
 const base={gardenStudy:true,mode:'exam',queue:['done','hold','fresh','also-hold'],index:1,attemptId:'paused',stage:'options',selected:null,highlightActive:true,
 learning:{phase:'initial',initial:{done:{attemptId:'done-id'}}},completedAttemptIds:['done-id']};
 const holds=new Map([['hold',now+day],['also-hold',now+day]]);
 const adjusted=refreshGardenSession(base,holds);
 assert.equal(adjusted.done,false);
 assert.deepEqual(adjusted.session.queue,['done','fresh']);
 assert.equal(adjusted.session.index,1);
 assert.deepEqual(adjusted.session.completedAttemptIds,base.completedAttemptIds);
 assert.equal(adjusted.session.highlightActive,false);
 assert.deepEqual(base.queue,['done','hold','fresh','also-hold']);
 assert.deepEqual(refreshGardenSession(base,holds,[{id:'paused',questionId:'hold',correct:true}]).session.queue,['done','hold','fresh']);
 assert.equal(refreshGardenSession({...base,queue:['done','hold']},holds).done,true);
 assert.equal(refreshGardenSession({...base,gardenStudy:false},holds).session.gardenStudy,false);
});

test('the correction round skips stale pending questions only, and the Garden scene applies also to older drafts',()=>{
 const learning={phase:'reevaluation',errors:['hold','remaining'],reevaluationIndex:0,reevaluation:{},gardenRetryQueue:['hold','remaining','hold']};
 const draft={gardenReview:{key:plot.key},mode:'exam',queue:['hold','remaining'],index:1,learning};
 const held=new Map([['hold',now+day]]);
 const adjusted=refreshGardenSession(draft,held);
 assert.deepEqual(adjusted.session.learning.gardenRetryQueue,['remaining']);
 assert.deepEqual(adjusted.session.learning.errors,learning.errors);
 const answered={...draft,learning:{...learning,reevaluation:{hold:{correct:true}}}};
 assert.deepEqual(refreshGardenSession(answered,held).session.learning.gardenRetryQueue,['hold','remaining']);
 assert.equal(usesStudyScene(draft),true);
 assert.equal(usesStudyScene({...draft,mode:'rapid'}),false);
 assert.equal(usesStudyScene({...draft,duel:true}),false);
});
