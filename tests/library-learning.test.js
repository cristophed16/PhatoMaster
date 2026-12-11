import test from 'node:test';
import assert from 'node:assert/strict';
import {
 advanceGardenReevaluation,beginLibraryReevaluation,createLibraryLearningState,isLibraryLearningSession,
 libraryLearningSummary,librarySessionSnapshot,mergeLibrarySessionSnapshots,
 optionOrderForReevaluation,recordInitialChoice,recordReevaluationChoice,
 recordRetrospectiveConfidence,requiresVisibleAlternativesForRecall,
 restoreLibrarySession,revealReevaluationOptions
} from '../src/core/libraryLearning.js';

const question=(id,prompt='¿Cuál es el diagnóstico más probable?')=>({id,prompt,options:['Primera opción','Segunda opción','Tercera opción','Cuarta opción'],answer:0});
const librarySession=learning=>({fromLibrary:true,mode:'exam',queue:['a'],index:0,attemptId:'attempt-a',learning});

test('method scope is limited to question sessions explicitly started from Biblioteca',()=>{
 assert.equal(isLibraryLearningSession(librarySession(createLibraryLearningState('session-a'))),true);
 assert.equal(isLibraryLearningSession({mode:'exam'}),false);
 for(const extra of [{mode:'rapid'},{duel:true},{markedReview:true},{errorReview:'due'},{simulation:true}])
  assert.equal(isLibraryLearningSession({...librarySession(createLibraryLearningState('s')), ...extra}),false);
 assert.equal(isLibraryLearningSession({...librarySession(createLibraryLearningState('s')),gardenStudy:'tree'}),true);
 assert.equal(isLibraryLearningSession({...librarySession(createLibraryLearningState('s')),gardenStudy:true,fromLibrary:undefined}),true);
});

test('initial answers are recorded once and incorrect questions enter reevaluation exactly once',()=>{
 let state=createLibraryLearningState('session-a');
 state=recordInitialChoice(state,'a','attempt-a',1,false);
 state=recordInitialChoice(state,'a','attempt-a',0,true);
 state=recordInitialChoice(state,'b','attempt-b',0,false);
 assert.deepEqual(state.errors,['a','b']);
 assert.equal(state.initial.a.selectedIndex,1);
 assert.equal(state.initial.a.correct,false);
});

test('confidence is retrospective, independent, and idempotent for all three levels',()=>{
 for(const level of ['hesitant','sure','verySure']){
  const state=recordRetrospectiveConfidence(recordInitialChoice(createLibraryLearningState('s'),'a','a',0,true),'a',level);
  assert.equal(state.initial.a.confidence,level);
  assert.equal(recordRetrospectiveConfidence(state,'a','verySure'),state);
 }
});

test('reevaluation starts once and deterministic option order moves the key when safe',()=>{
 const q=question('a'),state=recordInitialChoice(createLibraryLearningState('s'),'a','attempt-a',1,false);
 const first=beginLibraryReevaluation(state,[q]),order=optionOrderForReevaluation(q,'s');
 assert.equal(first.phase,'reevaluation');
 assert.deepEqual(first.orders.a,order);
 assert.notEqual(order.indexOf(q.answer),q.answer);
 assert.deepEqual(optionOrderForReevaluation(q,'s'),order);
 const withPrior=beginLibraryReevaluation(state,[q],{a:order}).orders.a;
 assert.notEqual(withPrior.indexOf(q.answer),order.indexOf(q.answer));
 const resolvedKey=optionOrderForReevaluation(q,'resolved-key',2);
 assert.notEqual(resolvedKey.indexOf(2),2,'a reviewed ENAM key uses the originally graded answer index');
});

test('sequence-dependent options retain their source order',()=>{
 const q=question('order','Ordene las etapas de la respuesta inflamatoria.');
 assert.deepEqual(optionOrderForReevaluation(q,'s'),[0,1,2,3]);
});

test('questions that need the alternatives remain visible before recall reveal',()=>{
 assert.equal(requiresVisibleAlternativesForRecall(question('a','¿Cuál de las siguientes afirmaciones es falsa?')),true);
 assert.equal(requiresVisibleAlternativesForRecall(question('a','¿Qué asociación es incorrecta?')),true);
 assert.equal(requiresVisibleAlternativesForRecall(question('b')),false);
});

test('all-correct, all-incorrect, mixed, and single-question sessions keep first-pass accuracy objective',()=>{
 let correct=createLibraryLearningState('correct');correct=recordInitialChoice(correct,'a','a',0,true);
 assert.deepEqual(libraryLearningSummary(correct,['a']),{initialCorrect:1,initialCount:1,initialAccuracy:100,recovered:0,errorCount:0,pending:0,initialConfidence:{hesitant:0,sure:0,verySure:0},errorsWithHighConfidence:0,reevalConfidence:{hesitant:0,sure:0,verySure:0}});
 let wrong=createLibraryLearningState('wrong');wrong=recordInitialChoice(wrong,'a','a',2,false);wrong=recordRetrospectiveConfidence(wrong,'a','verySure');
 wrong=beginLibraryReevaluation(wrong,[question('a')]);wrong=recordReevaluationChoice(wrong,'a',0,true);
 const result=libraryLearningSummary(wrong,['a']);
 assert.equal(result.initialAccuracy,0);
 assert.equal(result.recovered,1);
 assert.equal(result.pending,0);
 assert.equal(result.errorsWithHighConfidence,1);
 assert.notEqual(result.initialAccuracy,100,'same-session recovery never changes first-pass precision');
});

test('reevaluation selection is a single result and never creates a second attempt',()=>{
 let state=beginLibraryReevaluation(recordInitialChoice(createLibraryLearningState('s'),'a','attempt-a',1,false),[question('a')]);
 state=revealReevaluationOptions(state,'a');
 state=recordReevaluationChoice(state,'a',0,true);
 const same=recordReevaluationChoice(state,'a',1,false);
 assert.equal(state.revealed.a,true);
 assert.equal(state.reevaluation.a.recovered,true);
 assert.equal(state.reevaluation.a.selectedIndex,0);
 assert.equal(same,state);
});

test('session summary preserves initial accuracy and counts recoveries separately',()=>{
 let state=createLibraryLearningState('s');
 state=recordInitialChoice(state,'a','a',0,true);
 state=recordInitialChoice(state,'b','b',2,false);
 state=recordInitialChoice(state,'c','c',1,false);
 for(const [id,level] of [['a','sure'],['b','verySure'],['c','hesitant']])state=recordRetrospectiveConfidence(state,id,level);
 state=beginLibraryReevaluation(state,[question('b'),question('c')]);
 state=recordReevaluationChoice(state,'b',0,true);
 state=recordReevaluationChoice(state,'c',0,false);
 const summary=libraryLearningSummary(state,['a','b','c']);
 assert.equal(summary.initialAccuracy,33);
 assert.equal(summary.initialCorrect,1);
 assert.equal(summary.recovered,1);
 assert.equal(summary.pending,1);
 assert.equal(summary.errorsWithHighConfidence,1);
 assert.deepEqual(summary.initialConfidence,{hesitant:1,sure:1,verySure:1});
});

test('local and synced session snapshots restore by account session revision',()=>{
 const old=librarySession(createLibraryLearningState('same'));
 const local={...old,_syncRevision:2};
 const remoteSession={...old,index:1,_syncRevision:3};
 const remote=librarySessionSnapshot(remoteSession,3,'2026-12-11T10:00:00.000Z');
 assert.equal(restoreLibrarySession(local,remote).index,1);
 const tombstone={...remote,closed:true,session:undefined,revision:4};
 assert.equal(restoreLibrarySession(local,tombstone),null);
});

test('snapshot merge keeps the newest revision and respects completion tombstones',()=>{
 const local=librarySessionSnapshot(librarySession(createLibraryLearningState('same')),2,'2026-12-11T09:00:00.000Z');
 const remote=librarySessionSnapshot(librarySession(createLibraryLearningState('same')),3,'2026-12-11T08:00:00.000Z');
 assert.equal(mergeLibrarySessionSnapshots(local,remote),remote);
 const closed=librarySessionSnapshot(librarySession(createLibraryLearningState('same')),4,'2026-12-11T10:00:00.000Z',true);
 assert.equal(mergeLibrarySessionSnapshots(remote,closed),closed);
});


test('the Garden retry cap leaves a third miss pending and keeps position-dependent choices in order',()=>{
 const q=question('a','¿Cuál es el diagnóstico más probable?');
 q.options[3]='Todas las anteriores';
 let state=recordInitialChoice(createLibraryLearningState('plant'),q.id,'attempt-a',1,false,0);
 state=beginLibraryReevaluation(state,[q]);
 state=revealReevaluationOptions(state,q.id);
 state=recordReevaluationChoice(state,q.id,2,false);
 state=advanceGardenReevaluation(state,q,[0,1,2,3],0);
 assert.deepEqual(state.gardenRetryQueue,['a','a']);
 assert.deepEqual(state.orders.a,[0,1,2,3]);
 assert.equal(state.revealed.a,undefined);
 assert.equal(state.gardenPreviousMistake.a,2);
 assert.equal(state.initial.a.selectedIndex,1);
 state=recordReevaluationChoice(state,q.id,1,false);
 assert.equal(advanceGardenReevaluation(state,q,[0,1,2,3],0),state);
 assert.equal(libraryLearningSummary(state,[q.id]).pending,1);
});
