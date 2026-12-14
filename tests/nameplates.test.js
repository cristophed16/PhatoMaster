import test from 'node:test';
import assert from 'node:assert/strict';
import {gardenWallet} from '../src/core/gardenNursery.js';
import {changeNameplate,mergeNameplates} from '../src/core/nameplateLedger.js';
import {NAMEPLATE_PRICE,validNameplate} from '../server/nameplate-catalog.js';

const stamp=Date.parse('2026-01-03T10:00:00.000Z');
const make=n=>({questions:[],settings:{},attempts:Array.from({length:n},(_,i)=>({id:'a'+i,questionId:'q'+i,at:new Date(stamp+i).toISOString(),correct:true,rating:3}))});
const step=(data,kind,id,offset=1000)=>changeNameplate(data,gardenWallet(data),kind,id,stamp+offset);

test('each cosmetic costs precisely 20 existing gold coins, with no repeat charge',()=>{
 assert.equal(NAMEPLATE_PRICE,20);
 const initial=make(40);
 assert.equal(gardenWallet(initial).balance,40);
 assert.throws(()=>step(make(19),'buy','cayetano'),/faltan monedas/);
 assert.throws(()=>step(initial,'equip','cayetano'),/Primero/);
 let data=step(initial,'buy','cayetano');
 assert.equal(gardenWallet(data).balance,20);
 assert.equal(step(data,'buy','cayetano'),data);
 data=step(data,'buy','san-fernando',1100);
 assert.equal(gardenWallet(data).balance,0);
 data=step(data,'equip','san-fernando',1200);
 assert.equal(gardenWallet(data).nameplateBadge,'san-fernando');
 assert.equal(gardenWallet(step(data,'equip',null,1300)).nameplateBadge,null);
 assert.equal(data.attempts,initial.attempts);
 assert.equal(validNameplate('https://externo.example/pixel'),null);
});

test('concurrent badges use the common ledger, never more than available balance',()=>{
 const data=make(20),a=step(data,'buy','cayetano'),b=step(data,'buy','san-fernando',1100);
 const merged=mergeNameplates(a.settings.nameplates,b.settings.nameplates);
 assert.deepEqual(merged,mergeNameplates(b.settings.nameplates,a.settings.nameplates));
 const wallet=gardenWallet({...data,settings:{nameplates:merged}});
 assert.equal(wallet.balance,0);assert.deepEqual([...wallet.nameplates],['cayetano']);
});
