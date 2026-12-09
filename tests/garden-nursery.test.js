import test from 'node:test';
import assert from 'node:assert/strict';
import {GARDEN_SPECIES,editGardenNursery,gardenWallet,mergeGardenNursery,defaultGardenPlant,equippedGardenPlant} from '../src/core/gardenNursery.js';
import {buildProgressGarden} from '../src/core/progressGarden.js';
const now=Date.parse('2026-12-08T13:00:00Z'),key='enam::ENAM 2025::5';
const answers=n=>Array.from({length:n},(_,i)=>({id:'garden-attempt-'+i,questionId:'p-'+i,at:new Date(now-60000+i).toISOString(),correct:true,written:null}));
const state=n=>({settings:{sessionSize:10,retention:.9},attempts:answers(n),questions:[]});
const buy=(s,id,at=now)=>editGardenNursery(s,{kind:'buy',id},new Set([key]),at);
const plant=(s,id,at=now)=>editGardenNursery(s,{kind:'plant',id,key},new Set([key]),at);

test('a gold coin is earned once per distinct clean correct answer; not by repeats, partial recall or misses',()=>{
 const s=state(50);
 s.attempts.push({...s.attempts[0],id:'repeat'},{...s.attempts[0],id:'partial',questionId:'partial',written:'partial'},{...s.attempts[0],id:'miss',questionId:'miss',correct:false});
 assert.equal(gardenWallet(s).balance,50);
 const bought=buy(s,'sunflower');
 assert.equal(gardenWallet(bought).balance,0);
 assert.ok(gardenWallet(bought).owned.has('sunflower'));
 assert.equal(buy(bought,'sunflower'),bought);
 assert.throws(()=>buy(bought,'olive'),/suficientes monedas de oro/);
});
test('planting uses only owned varieties, can be reset, and does not change stage or question history',()=>{
 const s=state(50);s.questions=[{id:'p-0',book:'ENAM 2025',chapter:'5',chapterTitle:'Cirugía',options:['A','B'],answer:0}];
 const options={now:new Date(now),timeZone:'UTC'};
 const before=buildProgressGarden(s,options)[0];
 assert.equal(defaultGardenPlant(before),'tomato');
 assert.throws(()=>plant(s,'sunflower'),/desbloquea/);
 const equipped=plant(buy(s,'sunflower'),'sunflower');
 assert.equal(equippedGardenPlant(before,gardenWallet(equipped)),'sunflower');
 assert.equal(equippedGardenPlant(before,gardenWallet(plant(equipped,null,now+1))),'tomato');
 assert.equal(buildProgressGarden(equipped,options)[0].stage,before.stage);
 assert.equal(equipped.attempts,s.attempts);
 assert.equal(equipped.questions,s.questions);
});
test('merged purchases and individual plot choices are idempotent; concurrent buying never overdraws',()=>{
 const s=state(90),first=plant(buy(s,'sunflower',now),'sunflower',now);
 const second=plant(buy(s,'olive',now+1),'olive',now+1);
 const a=mergeGardenNursery(first.settings.garden,second.settings.garden);
 assert.deepEqual(a,mergeGardenNursery(second.settings.garden,first.settings.garden));
 assert.deepEqual(a,mergeGardenNursery(a,a));
 const merged={...s,settings:{...s.settings,garden:a}};
 const wallet=gardenWallet(merged);
 assert.ok(wallet.owned.has('sunflower'));assert.equal(wallet.owned.has('olive'),false);
 assert.equal(wallet.balance,40);
 assert.equal(equippedGardenPlant({key,title:'Cirugía'},wallet),'tomato');
});

test('a receipt from the old catalogue keeps its plant and its exact historical cost',()=>{
 const old=state(24);
 old.settings.garden={bought:{olive:now},potted:{[key]:{at:now,id:'olive'}}};
 assert.ok(gardenWallet(old).owned.has('olive'));
 assert.equal(gardenWallet(old).balance,0);
 assert.equal(equippedGardenPlant({key},gardenWallet(old)),'olive');
 assert.throws(()=>buy(state(24),'olive'),/suficientes monedas de oro/);
 const prev=state(32);prev.settings.garden={bought:{olive:{at:now,price:32}}};
 assert.equal(gardenWallet(prev).balance,0);assert.ok(gardenWallet(prev).owned.has('olive'));
 const next=buy(state(90),'olive');
 assert.deepEqual(next.settings.garden.bought.olive,{at:now,price:90});
 assert.equal(gardenWallet(next).balance,0);
 assert.equal(mergeGardenNursery(old.settings.garden,next.settings.garden).bought.olive,now);
});

test('collection trees cost their displayed amount and unlock independently of study progress',()=>{
 const s=state(300);
 const next=buy(s,'moon-bonsai');
 assert.equal(gardenWallet(next).balance,0);
 assert.ok(gardenWallet(next).owned.has('moon-bonsai'));
 assert.throws(()=>buy(state(299),'moon-bonsai'),/suficientes monedas de oro/);
 assert.equal(next.attempts,s.attempts);
});

test('catalogue offers 20 distinct unlockables in ascending price from 50, plus the three starters and 13 specialty plants',()=>{
 const priced=GARDEN_SPECIES.filter(s=>s.price);
 assert.equal(GARDEN_SPECIES.length,36);
 assert.equal(new Set(GARDEN_SPECIES.map(s=>s.id)).size,36);
 const earned=GARDEN_SPECIES.filter(s=>s.earn);
 assert.equal(earned.length,13);
 assert.ok(earned.every(s=>s.price===0&&s.tier==='logro'));
 assert.equal(GARDEN_SPECIES.filter(s=>s.price===0&&!s.earn).length,3);
 assert.equal(priced.length,20);
 assert.equal(priced[0].price,50);
 assert.ok(priced.every((s,i)=>i===0||s.price>priced[i-1].price));
});

test('official duel receipts add to historical study coins, survive sync, and cannot double credit',async()=>{
 const {addGardenDuelRewards}=await import('../src/core/gardenNursery.js');
 const solo='solo:7a5887f6-18f0-4d6f-887f-21bb696c3672',group='group:24c0e5f4-5975-41d4-9005-6009d15b840c';
 const s=state(45);
 const a=addGardenDuelRewards(s,[{id:solo,at:now-1,coins:5},{id:'own',at:now,coins:5}]);
 const b=addGardenDuelRewards(s,[{id:group,at:now-1,coins:2}]);
 assert.equal(gardenWallet(a).balance,50);
 assert.equal(gardenWallet(b).balance,47);
 assert.equal(addGardenDuelRewards(a,[{id:solo,at:now-1,coins:5}]),a);
 const bought=buy(a,'sunflower');
 assert.ok(gardenWallet(bought).owned.has('sunflower'));
 const garden=mergeGardenNursery(bought.settings.garden,b.settings.garden);
 assert.deepEqual(garden,mergeGardenNursery(b.settings.garden,bought.settings.garden));
 assert.equal(gardenWallet({...s,settings:{...s.settings,garden}}).balance,2);
 assert.equal(gardenWallet({...s,settings:{...s.settings,garden:structuredClone(garden)}}).balance,2);
 assert.equal(bought.attempts,s.attempts);
});

test('versioned streak rewards expand the allowed receipts without rewriting the balance of old duels',async()=>{
 const {addGardenDuelRewards}=await import('../src/core/gardenNursery.js');
 const id=i=>'solo:abcd0000-1111-4444-8888-'+String(i).padStart(12,'0');
 const s=state(50);
 const legacy=addGardenDuelRewards(s,[{id:id(1),at:now-10,coins:5}]);
 const apply=x=>addGardenDuelRewards(x,[{id:id(2),at:now-9,coins:1,v:2},{id:id(3),at:now-9,coins:53,v:2},{id:id(4),at:now-9,coins:54,v:2},{id:id(5),at:now-9,coins:10}]);
 const next=apply(legacy);
 assert.equal(gardenWallet(next).balance,109);
 assert.equal(apply(next),next);
 assert.deepEqual(next.settings.garden.duelEarned[id(1)],{at:now-10,coins:5});
 assert.equal(gardenWallet(buy(next,'sunflower')).balance,59);
 assert.deepEqual(mergeGardenNursery(legacy.settings.garden,next.settings.garden),mergeGardenNursery(next.settings.garden,legacy.settings.garden));
});

test('score bonuses use each completed 500 points and keep balances versioned',async()=>{
 const {gardenDuelReward}=await import('../server/garden-reward-rules.js');
 const {addGardenDuelRewards}=await import('../src/core/gardenNursery.js');
 assert.deepEqual(gardenDuelReward(5,2,true,3,1,450),{coins:6,bonus:1,scoreBonus:0});
 assert.deepEqual(gardenDuelReward(5,2,true,3,1,500),{coins:7,bonus:1,scoreBonus:1});
 assert.deepEqual(gardenDuelReward(12,2,false,3,4,1200),{coins:18,bonus:4,scoreBonus:2});
 assert.equal(gardenDuelReward(12,1,true,3,4,1200).coins,0);
 assert.equal(gardenDuelReward(12,2,true,2,4,1200).coins,16);
 const id=i=>'solo:abcd0000-1111-4444-8888-'+String(i).padStart(12,'0');
 const receipts=[{id:id(1),at:now-10,coins:53,v:2},{id:id(2),at:now-5,coins:61,v:3},{id:id(3),at:now-3,coins:62,v:3}];
 const saved=addGardenDuelRewards(state(0),receipts);
 assert.equal(gardenWallet(saved).balance,114);
 assert.equal(saved.settings.garden.duelEarned[id(2)].v,3);
 assert.equal(addGardenDuelRewards(saved,receipts),saved);
});
