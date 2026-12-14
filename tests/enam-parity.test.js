import test from 'node:test';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import {randomBytes} from 'node:crypto';
import {enamManifestRequest,enamRequest,enamPracticeRequest} from '../server/enam.js';
import {enamMembers} from '../server/enam-membership.js';
import practice from '../server/enam-practice-catalog.js';
import {enamCoverage,createEnamRefresh} from '../src/core/enamManifest.js';
import {freshState} from '../src/core/storage.js';
import {parseQuestionRows} from '../src/core/importer.js';
import {mergeStates} from '../src/core/sync.js';
import {unansweredQuestions} from '../src/core/scheduler.js';
import {answeredQuestions} from '../src/core/scheduler.js';
import {buildProgressGarden} from '../src/core/progressGarden.js';
import {gardenEnamReviews} from '../src/core/gardenEnamReview.js';
import {studyableQuestions} from '../src/core/studyableQuestions.js';
import {ENAM_CATEGORIES,categoriesIn,matchesEnamFilter} from '../src/core/enam.js';

const BASE='https://pathomaster.example';
function officialExample(chapter,index){
 return {id:'enam-'+(1e5+chapter*1000+index).toString(16).padStart(32,'0'),book:'ENAM 2025',chapter:String(chapter),chapterTitle:chapter===5?'Cirugía General':chapter===16?'Ciencias Básicas':'Especialidad '+chapter,
 prompt:`Caso oficial sintético ${chapter} pregunta ${index}`,options:['Alfa','Beta','Gamma','Delta'],answer:1,provenance:{label:'Tomo de prueba',bank:'ENAM 2025'}};
}
async function prepare(rows){
 const secret=randomBytes(32),iv=randomBytes(12);
 const key=await crypto.subtle.importKey('raw',secret,'AES-GCM',false,['encrypt']);
 const body=gzipSync(JSON.stringify({format:'pathomaster-enam',version:45,questions:rows}));
 const sealed=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,body);
 return {env:{ENAM_BANK_KEY_REV45:secret.toString('base64')},ciphertext:Buffer.concat([iv,Buffer.from(sealed)]).toString('base64')};
}

test('complete server ENAM converges across every chapter after a mobile interruption, without reinstalling current content',async()=>{
 const chapterIds=[...new Set([...ENAM_CATEGORIES.flatMap(([, , chapters])=>chapters),...practice.map(q=>+q.chapter)])];
 const rows=chapterIds.flatMap(chapter=>Array.from({length:chapter===5?210:chapter===16?75:2},(_,i)=>officialExample(chapter,i)));
 const {env,ciphertext}=await prepare(rows);
 const official=parseQuestionRows(rows,{},8000);
 const initial={...freshState(official),enamBankRevision:45,enamPracticeRevision:1};
 const corrected=practice.find(q=>q.provenance?.examDate==='2025-12-07'&&q.provenance?.examNumber===111);
 const question={...corrected,chapter:'23',chapterTitle:'Neurología'};
 initial.questions.push(question);
 const attempt={id:'sample',questionId:question.id,at:'2026-12-01T15:31:00Z',rating:3,correct:true,confidence:80,
  retrospectiveConfidence:'sure',retrospectiveConfidenceAt:'2026-12-01T15:32:00Z',gardenGrowth:true};
 const card={lastReviewAt:attempt.at,reps:1,lapses:0};
 const settings={...initial.settings,garden:{bought:{},potted:{}}};
 const account={...initial,questions:[],attempts:[attempt],cards:{[question.id]:card},settings};
 const makeDevice=(label,data,networkBad=false)=>{
  let state=structuredClone(data),index=null,offline=networkBad,clock=Date.now();
  const requests=[],statuses=[],who={uid:'same-account'};
  const save=async x=>state={...x,revision:state.revision+1};
  const send=async (path,options)=>{
   requests.push({path,options});
   const req=new Request(BASE+path,{...options,headers:{...options?.headers,'User-Agent':label}});
   if(path==='/api/enam-manifest')return enamManifestRequest(req,env,who,ciphertext);
   if(path.startsWith('/api/enam-practice')){
    if(offline&&path.includes('part=1'))throw Error('network interruption');
    return enamPracticeRequest(req,who);
   }
   if(path.startsWith('/api/enam-bank'))return enamRequest(req,env,who,ciphertext);
   throw Error(path);
  };
  return {refresh:createEnamRefresh({send,load:async()=>state,save,readIndex:async()=>index,writeIndex:async x=>{index=x;},now:()=>clock}),
   statuses,setSafe:()=>{offline=false;},tick:()=>{clock+=301000;},requests,load:()=>state,save};
 };
 const pc=makeDevice('Chrome Desktop',initial);
 const mobile=makeDevice('Chrome Android',initial,true);
 await pc.refresh();
 assert.equal(unansweredQuestions(pc.load(),'ENAM 2025::5').length,341);
 assert.equal(unansweredQuestions(pc.load(),'ENAM 2025::16').length,159);
 await assert.rejects(()=>mobile.refresh({onStatus:s=>mobile.statuses.push(s)}),/interruption/);
 assert.equal(mobile.statuses.at(-1).state,'error');
 assert.equal(unansweredQuestions(mobile.load(),'ENAM 2025::5').length,210);
 assert.equal(unansweredQuestions(mobile.load(),'ENAM 2025::16').length,75);
 mobile.setSafe();
 await mobile.refresh({force:true,onStatus:s=>mobile.statuses.push(s)});
 assert.equal(mobile.statuses.at(-1),null);
 for(const device of [pc,mobile]){
  const matches=device.load().questions.filter(q=>q.id===question.id);
  assert.equal(matches.length,1);
  assert.equal(matches[0].chapter,'25');
 }
 // Apply normal account snapshots without altering the card or attempt IDs.
 await pc.save(await mergeStates(pc.load(),account));
 await mobile.save(await mergeStates(mobile.load(),account));
 for(const chapter of chapterIds){
  const scope='ENAM 2025::'+chapter;
  assert.deepEqual(unansweredQuestions(mobile.load(),scope).map(q=>q.id).sort(),unansweredQuestions(pc.load(),scope).map(q=>q.id).sort(),scope);
 }
 assert.deepEqual(mobile.load().attempts,pc.load().attempts);
 assert.equal(mobile.load().attempts[0].gardenGrowth,true);
 assert.equal(mobile.load().attempts[0].retrospectiveConfidence,'sure');
 assert.deepEqual(mobile.load().cards,pc.load().cards);
 assert.equal(mobile.requests.some(r=>r.path.startsWith('/api/enam-bank')),false,'only the missing supplement is pulled');
 const n=mobile.requests.length;
 await mobile.refresh();
 assert.equal(mobile.requests.length,n);
 mobile.tick();
 await mobile.refresh();
 assert.deepEqual(mobile.requests.slice(n).map(x=>x.path),['/api/enam-manifest']);
 assert.ok(mobile.requests.at(-1).options.headers['If-None-Match']);
 const unauthorized=await enamManifestRequest(new Request(BASE+'/api/enam-manifest'),env,{},ciphertext);
 assert.equal(unauthorized.status,401);
});

test('only exact legacy alternatives in the same chapter can satisfy the canonical catalog',async()=>{
 const q=officialExample(16,0),p=practice[0];
 const manifest={official:{members:await enamMembers([q])},practice:{members:await enamMembers([p])}};
 const stored={questions:[{...q,id:'legacy-id',options:q.options.toReversed()},p]};
 assert.deepEqual(await enamCoverage(stored,manifest),{official:[],practice:[]});
 stored.questions[0]={...stored.questions[0],chapter:'3'};
 assert.equal((await enamCoverage(stored,manifest)).official.length,1);
});


test('Library ENAM categories and every Garden plot use the same currently studyable questions',()=>{
 const chapters=ENAM_CATEGORIES.flatMap(([, , list])=>list);
 const main=chapters.flatMap(chapter=>Array.from({length:chapter===16?75:1},(_,i)=>{
  const q=officialExample(chapter,i);
  if(chapter===16&&i>=5)q.provenance.category='med';
  return q;
 }));
 const rows=parseQuestionRows([...main,...practice],{},8000);
 const basics=rows.filter(q=>q.chapter==='16');
 assert.equal(basics.length,159);
 assert.equal(basics.filter(q=>q.provenance.category==='med').length,140);
 // v245 prefers provenance over chapter and surfaces only nineteen of these 159 in the index.
 assert.equal(basics.filter(q=>(q.provenance.category||'bas')==='bas').length,19);
 const data={...freshState([...rows,basics[0],{...basics[0],id:'invalid-no-key',answer:-1}]),
  attempts:[{id:'attempt',questionId:basics[0].id,correct:true,at:'2026-12-01T00:00:00.000Z'}],
  rapidRuns:[{id:'run',at:'2026-12-01T00:10:00.000Z',answers:[{questionId:basics[1].id,correct:false}]}],
  cards:{[basics[2].id]:{lastReviewAt:'2026-12-01T00:20:00.000Z',reps:1}}};
 const original=structuredClone(data);
 const questions=studyableQuestions(data.questions);
 const garden=buildProgressGarden(data,{now:new Date('2026-12-11T12:00:00Z')});
 const reviews=gardenEnamReviews(data,garden);
 for(const [key,,list] of ENAM_CATEGORIES){
  const category='enam:'+key;
  const library=questions.filter(q=>matchesEnamFilter(q,category));
  const plots=garden.filter(p=>p.bank==='enam'&&list.includes(Number(p.key.split('::').at(-1))));
  assert.deepEqual(library.map(q=>q.id).sort(),questions.filter(q=>list.includes(Number(q.chapter))).map(q=>q.id).sort(),category);
  assert.equal(library.length,plots.reduce((n,p)=>n+p.total,0),category);
  const fresh=unansweredQuestions(data,category);
  assert.deepEqual(fresh.map(q=>q.id).sort(),plots.flatMap(p=>reviews.get(p.key).fresh.map(q=>q.id)).sort(),category);
  assert.equal(answeredQuestions(data,category).length,plots.reduce((n,p)=>n+p.covered,0),category);
 }
 assert.equal(categoriesIn({questions}).find(c=>c.key==='enam:bas').count,159);
 assert.equal(unansweredQuestions(data,'enam:bas').length,156);
 assert.deepEqual(data,original);
});

test('Sutura uses the shared surgery catalog, not the attempted count or a partial download',async()=>{
 const {createSurgeryAchievementCatalog}=await import('../src/core/enamManifest.js');
 const {studyMetrics,achievementsFor}=await import('../src/core/private-profile.js');
 const {validSocialMetrics,eligibleRewards}=await import('../server/social-profile-shape.js');
 const surgery=Array.from({length:10},(_,i)=>officialExample(i<8?5:8,i));
 const outside=officialExample(16,0);
 const official=surgery.slice(0,8),practice=surgery.slice(8);
 const manifest={format:'pathomaster-enam-manifest',official:{version:45,members:await enamMembers([...official,outside])},practice:{version:1,members:await enamMembers(practice)}};
 const local=[...surgery.slice(0,6),{...surgery[6],id:'local-legacy-surgery-id',options:surgery[6].options.toReversed()},outside];
 const at='2026-12-11T12:00:00.000Z';
 const attempt=(q,i)=>({id:'surgery-test-'+i,questionId:q.id,at,correct:true});
 let data={questions:local,attempts:[...local.map(attempt),attempt(local[0],42)]},scope=await createSurgeryAchievementCatalog(data,manifest);
 const find=m=>achievementsFor(m).find(a=>a.id==='surgery-80');
 let m=studyMetrics(data,Date.parse(at),scope);
 assert.deepEqual(m.surgery,{total:10,correct:7});
 assert.equal(m.answerStreak,8,'repeated question did not inflate the streak');
 assert.equal(find(m).current,70);
 assert.equal(find(m).unlocked,false);
 assert.equal(find({...m,recovered:1000}).unlocked,false);
 assert.deepEqual(validSocialMetrics(m)?.surgery,m.surgery);
 data={questions:[...local,surgery[7]],attempts:[...data.attempts,attempt(surgery[7],43)]};
 scope=await createSurgeryAchievementCatalog(data,manifest);
 m=studyMetrics(data,Date.parse(at),scope);
 assert.equal(find(m).unlocked,true);
 assert.deepEqual(eligibleRewards({frame:'sutura-plata'},achievementsFor(m).filter(a=>a.unlocked).map(a=>a.id)),{frame:'sutura-plata'});
 assert.equal(validSocialMetrics({...m,surgery:{correct:11,total:10}}),null);
});
