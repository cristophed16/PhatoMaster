import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {duelRequest,fischerQualifies} from '../server/duels.js';
import {questions} from '../server/duel-bank.js';

const minute=60000,zero=1000,deadline=zero+48*60*minute;
const config={action:'create',friend:'b',duration:600,topic:'mixto',timing:'correspondence',shareComparison:true,wildcards:true};
const optIn={shareComparison:true,wildcards:true};
function setup(){
 const db=new DatabaseSync(':memory:');
 for(const f of ['0000_friends','0002_duels','0003_duel_moves','0004_duel_wildcard'])db.exec(readFileSync('drizzle/'+f+'.sql','utf8'));
 for(const [uid,alias] of [['a','Ana'],['b','Ben'],['c','Clara']])db.prepare('INSERT INTO profiles(uid,alias) VALUES(?,?)').run(uid,alias);
 db.exec("INSERT INTO friendships VALUES('a','b')");
 const DB={prepare(q){return {bind(...args){const s=db.prepare(q);return {run:()=>({meta:s.run(...args)}),first:()=>s.get(...args),all:()=>({results:s.all(...args)})};}}}};
 async function api(uid,now,body,suffix=''){
  const origin='https://example.org';
  return duelRequest(new Request(origin+'/api/duels'+suffix,{method:body?'POST':'GET',headers:{Origin:origin,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined}),{DB},uid,now);
 }
 async function create(now=zero,extra={}){
  const r=await api('a',now,{...config,...extra});
  assert.equal(r.status,201);
  return r.json();
 }
 const row=id=>db.prepare('SELECT * FROM duels WHERE id=?').get(id);
 const key=(id,token)=>{const e=JSON.parse(row(id).round).entries[token];return e.opts.indexOf(questions[e.i].answer);};
 const view=async(uid,now,id)=>(await api(uid,now,null,'?id='+id)).json();
 const act=(uid,now,id,action,fields={})=>api(uid,now,{action,id,...fields});
 return {api,create,row,key,view,act,db};
}
function hidden(state){
 for(const name of ['rival','review','players','winner','result','timeline','highlight','wildcardHistory','recovery'])
  assert.equal(Object.hasOwn(state,name),false,name+' must not be disclosed yet');
}

test('Amigos invites use different personal clocks, shared questions and a private final review',async()=>{
 const {api,create,view,act,key}=setup();
 assert.equal((await api('a',zero,{...config,friend:'c'})).status,409);
 assert.equal((await api('a',zero,{...config,duration:540})).status,400);
 assert.equal((await api('a',zero,{...config,mode:'boss'})).status,400);
 let hosting=await create();
 const {id,state,timing}=hosting;
 assert.equal(state,'playing');
 assert.equal(hosting.starts,zero);assert.equal(hosting.ends,zero+10*minute);assert.ok(hosting.question);
 assert.equal(timing,'correspondence');
 assert.equal((await api('c',zero,null,'?id='+id)).status,404);
 assert.equal((await api('a',zero,{...config})).status,409);
 assert.equal((await api('a',zero,{...config,timing:'live'})).status,201);
 const received=(await (await api('b',zero)).json()).duels.find(m=>m.id===id);
 assert.equal(received.timing,'correspondence');
 assert.equal(received.role,'guest');
 assert.equal(received.state,'pending');
 assert.equal((await act('a',zero,id,'accept',optIn)).status,409);
 assert.equal((await act('b',zero,id,'start')).status,409);
 assert.equal((await act('b',zero,id,'accept')).status,409);
 const invitation=await view('b',3*minute,id);
 assert.equal(invitation.state,'pending');assert.equal(invitation.deadline,deadline);
 assert.equal(invitation.startOnAccept,true);assert.equal(invitation.question,undefined);hidden(invitation);
 assert.equal((await act('a',3*minute,id,'start')).status,409);
 const hostAt=5*minute,guestAt=30*minute;
 const questionsSeen=[hosting.question];
 hidden(hosting);
 for(let i=0;i<4;i++){
  if(i===3){
   const tactic=await act('a',hostAt+3,id,'wildcard',{token:3,kind:'discard'});
   assert.equal(tactic.status,200);
   hidden(await tactic.json());
  }
  const answer=await act('a',hostAt+i,id,'answer',{token:i,choice:key(id,i)});
  assert.equal(answer.status,200);
  hosting=await answer.json();
  if(i<2)questionsSeen.push(hosting.question);
 }
 assert.equal(hosting.self.points,350);
 assert.equal((await act('a',zero+10*minute,id,'answer',{token:4,choice:key(id,4)})).status,409);
 const hWaiting=await view('a',guestAt,id);
 assert.equal(hWaiting.state,'waiting');
 hidden(hWaiting);
 assert.equal((await view('b',guestAt,id)).state,'pending');
 const accepted=await Promise.all([act('b',guestAt,id,'accept',optIn),act('b',guestAt,id,'accept',optIn)]);
 assert.deepEqual(accepted.map(x=>x.status).sort(),[200,409]);
 let guest=await accepted.find(x=>x.status===200).json();
 assert.equal(guest.starts,guestAt);assert.equal(guest.ends,guestAt+10*minute);
 assert.notEqual(guest.starts,hosting.starts);
 for(let i=0;i<3;i++){
  assert.deepEqual(guest.question,questionsSeen[i]);
  hidden(guest);
  guest=await (await act('b',guestAt+i,id,'answer',{token:i,choice:key(id,i)})).json();
 }
 hidden(await view('a',guestAt+1,id));hidden(await view('b',guestAt+10*minute-1,id));
 const done=await view('a',guestAt+10*minute,id);
 assert.equal(done.state,'finished');assert.equal(done.result,'victory');assert.equal(done.players.host.points,350);assert.equal(done.players.guest.points,300);
 assert.equal(done.review.length,4);
 assert.equal(done.review[0].selected,done.review[0].opponentSelected);
 assert.equal(done.review[3].points,50);
 assert.equal(done.review[3].opponentSelected,null);
 assert.equal((await view('b',guestAt+10*minute,id)).result,'defeat');
 assert.equal((await api('c',guestAt+10*minute,null,'?id='+id)).status,404);
 const redo=await (await act('b',guestAt+10*minute,id,'rematch',optIn)).json();
 assert.notEqual(redo.id,id);
 assert.equal(redo.timing,'correspondence');assert.equal(redo.duration,600);
});

test('accepting concurrently with the sender’s answer preserves the same deck and both actions',async()=>{
 const {create,act,view,key,row}=setup();
 const {id,question}=await create();
 const before=JSON.parse(row(id).round).entries;
 const [answer,accept]=await Promise.all([
  act('a',zero+minute,id,'answer',{token:0,choice:key(id,0)}),
  act('b',zero+minute,id,'accept',optIn),
 ]);
 assert.equal(answer.status,200);assert.equal(accept.status,200);
 assert.deepEqual((await accept.json()).question,question);
 assert.equal((await view('a',zero+minute,id)).self.correct,1);
 assert.deepEqual(JSON.parse(row(id).round).entries,before);
});

test('the guest can start in the last millisecond and receives ten full minutes',async()=>{
 const {api,create,view,act,key}=setup();
 const {id}=await create();
 await act('a',zero+minute,id,'answer',{token:0,choice:key(id,0)});
 const at=deadline-1;
 const invited=await view('b',at,id);
 assert.equal(invited.state,'pending');assert.equal(invited.startOnAccept,true);hidden(invited);
 const turn=await (await act('b',at,id,'accept',optIn)).json();
 assert.equal(turn.state,'playing');assert.equal(turn.starts,at);assert.equal(turn.ends,at+10*minute);
 assert.equal((await view('b',deadline,id)).state,'playing');hidden(await view('a',deadline,id));
 assert.equal((await (await api('b',deadline,null,'?scope=active')).json()).duels[0].state,'playing');
 assert.deepEqual((await (await api('b',deadline,null,'?scope=invites')).json()).duels,[]);
 assert.equal((await act('b',turn.ends-1,id,'answer',{token:0,choice:key(id,0)})).status,200);
 assert.equal((await act('b',turn.ends,id,'answer',{token:1,choice:key(id,1)})).status,409);
 assert.equal((await view('a',turn.ends,id)).result,'tie');
});

test('unaccepted invitations expire at 48 hours; old invitations retain their original workflow',async()=>{
 const {create,view,act,key,row,db}=setup();
 const {id}=await create();
 await act('a',zero+minute,id,'answer',{token:0,choice:key(id,0)});
 assert.equal((await act('b',deadline,id,'accept',optIn)).status,409);
 assert.equal((await view('a',deadline,id)).state,'expired');hidden(await view('a',deadline,id));
 const legacy=await create(deadline+1);
 const deck=JSON.parse(row(legacy.id).round);delete deck.postalAutoStart;delete deck.hostTurnStart;
 db.prepare('UPDATE duels SET round=? WHERE id=?').run(JSON.stringify(deck),legacy.id);
 assert.equal((await view('a',deadline+1,legacy.id)).state,'pending');
 const accepted=await (await act('b',deadline+1,legacy.id,'accept',optIn)).json();
 assert.equal(accepted.state,'ready');assert.equal(accepted.question,undefined);
 assert.equal((await act('a',deadline+2,legacy.id,'start')).status,200);
 assert.equal((await act('b',legacy.deadline-10*minute+1,legacy.id,'start')).status,409);
});

test('an empty sender turn does not leave a stale notification or prevent sending a fresh challenge',async()=>{
 const {api,create,view}=setup();
 const {id}=await create();
 const {duels}=await (await api('b',zero+10*minute,null,'?scope=invites')).json();
 assert.equal(duels.length,0);
 assert.equal((await view('b',zero+10*minute,id)).state,'expired');
 assert.notEqual((await create(zero+10*minute+1)).id,id);
});

test('third mistake ends only the personal turn and results require both players; abandoned zero-answer turn gives no win',async()=>{
 const {create,view,act,key}=setup();
 const {id}=await create();
 for(let i=0;i<3;i++)assert.equal((await act('a',zero+i,id,'answer',{token:i,choice:(key(id,i)+1)%4})).status,200);
 const waiting=await view('a',zero+3,id);assert.equal(waiting.state,'waiting');
 const {recovery,...privateState}=waiting;hidden(privateState);
 assert.ok(recovery.every(q=>q.options.length===4&&!q.canRetry&&!q.summary));
 assert.equal((await act('a',zero+3,id,'recover',{token:0,choice:key(id,0)})).status,409);
 assert.equal((await act('a',zero+3,id,'answer',{token:3,choice:key(id,3)})).status,409);
 const guest=await (await act('b',zero+minute,id,'accept',optIn)).json();
 assert.equal(guest.state,'playing');hidden(guest);
 const empty=await view('a',zero+11*minute,id);assert.equal(empty.state,'expired');hidden(empty);
 const retry=await create(zero+11*minute+1);
 assert.notEqual(retry.id,id);
});

test('correspondence does not change the live-duel Fischer achievement',async()=>{
 const {create,view,act,key,row}=setup();
 const {id}=await create();
 await act('b',zero,id,'accept',optIn);
 await act('b',zero,id,'answer',{token:0,choice:key(id,0)});
 for(let i=0;i<16;i++)await act('a',zero+i,id,'answer',{token:i,choice:key(id,i)});
 const done=await view('a',zero+10*minute,id);
 assert.equal(done.result,'victory');assert.equal(done.self.points,1600);
 assert.equal(fischerQualifies(row(id),'a',zero+10*minute),false);
});

test('players can submit, accept, start, leave, and compare through Amigos',async()=>{
 const [{unlink},{build},{JSDOM},{default:React,act:renderAct},{createRoot}]=await Promise.all([
  import('node:fs/promises'),import('esbuild'),import('jsdom'),import('react'),import('react-dom/client')
 ]);
 const file='src/components/duel-correspondence.render-test.mjs';
 await build({entryPoints:['src/components/FriendsHub.jsx'],outfile:file,bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
 const {default:FriendsHub}=await import('../'+file);
 const dom=new JSDOM('<div id="app"></div>',{url:'https://example.org',pretendToBeVisual:true});
 const prev={window:globalThis.window,document:globalThis.document,fetch:globalThis.fetch,IS_REACT_ACT_ENVIRONMENT:globalThis.IS_REACT_ACT_ENVIRONMENT};
 Object.assign(globalThis,{window:dom.window,document:dom.window.document,IS_REACT_ACT_ENVIRONMENT:true});
 const {api,key}=setup();
 let viewer='a',now=zero,challengeId='',inviteForGuest=[];
 const inviteNotifications=async()=>{
  const {duels}=await (await api('b',now)).json();
  return duels.filter(duel=>duel.state==='pending'&&duel.role==='guest');
 };
 globalThis.fetch=async(path,init)=>{
  if(path==='/api/friends')return Response.json({me:{alias:viewer==='a'?'Ana':'Ben'},friends:[viewer==='a'?{uid:'b',alias:'Ben'}:{uid:'a',alias:'Ana'}]});
  const postedBody=init?.body;
  const result=await api(viewer,now,postedBody?JSON.parse(postedBody):undefined,path.split('/api/duels')[1]||'');
  if(postedBody&&JSON.parse(postedBody).action==='create')challengeId=(await result.clone().json()).id;
  return result;
 };
 const el=document.querySelector('#app'),root=createRoot(el);
 const button=text=>[...el.querySelectorAll('button')].find(b=>b.textContent.includes(text));
 const click=async text=>renderAct(async()=>{const b=button(text);assert.ok(b,text);assert.equal(b.disabled,false,text);b.click();});
 function Screen({room}){
  const [page,go]=React.useState('friends');
  const [opened,open]=React.useState(room);
  return React.createElement(FriendsHub,{data:{attempts:[]},go,showDuels:page==='duels',invites:viewer==='b'?inviteForGuest:[],
   openInvite:match=>{open(match);go('duels');},requestedDuel:opened,onDuelRoom:open});
 }
 const render=(k,room='')=>renderAct(async()=>root.render(React.createElement(Screen,{key:k,room})));
 const refresh=()=>renderAct(async()=>window.dispatchEvent(new window.Event('focus')));
 try{
  await render('a');
  await click('Retar a duelo');
  await renderAct(async()=>el.querySelector('input[name=duel-timing][value=correspondence]').click());
  assert.match(el.textContent,/48 horas para iniciar/);
  await click('Enviar y empezar');
  assert.ok(challengeId);
  assert.match(el.textContent,/Duelo por correspondencia con Ben/);
  assert.doesNotMatch(el.textContent,/Empezar mi turno/);
  const q0=el.querySelector('.duel-case-text').textContent;
  await renderAct(async()=>el.querySelectorAll('.duel-answer')[key(challengeId,0)].click());
  now=zero+20*minute;viewer='b';inviteForGuest=await inviteNotifications();
  await render('b');
  assert.match(el.textContent,/Ana te retó a un duelo por correspondencia/);
  await click('Ver reto');
  await click('Aceptar y empezar');
  assert.match(el.querySelector('[aria-label="Marcador de tu turno"]').textContent,/Marcador oculto/);
  assert.equal(el.querySelector('[data-side=rival] .duel-station-score'),null);
  assert.equal(el.querySelector('.duel-case-text').textContent,q0);
  await renderAct(async()=>el.querySelectorAll('.duel-answer')[key(challengeId,0)].click());
  assert.doesNotMatch(el.textContent,/Comparar respuestas|Marcador final/);
  now=zero+30*minute;await refresh();
  assert.match(el.querySelector('[aria-label="Marcador final"]').textContent,/Empate/);
  assert.match(el.textContent,/Comparar respuestas/);
 }finally{
  await renderAct(async()=>root.unmount());dom.window.close();Object.assign(globalThis,prev);await unlink(file);
 }
});
