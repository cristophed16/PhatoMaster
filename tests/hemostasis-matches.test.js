import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {hemostasisMatchesRequest} from '../server/hemostasis-matches.js';

const origin='https://pm.test';
const game={type:'pathomaster:hemostasis-result',gameId:'8f18a5d1-6e87-4d10-8a11-cd28ea7c7439',score:1234,won:true,level:1,rank:'interno',patient:'sano',seconds:37,volemia:92,maxThrombosis:12,errors:1};
function setup(){
 const db=new DatabaseSync(':memory:');db.exec(readFileSync('drizzle/0012_hemostasis_matches.sql','utf8').replaceAll('--> statement-breakpoint',''));
 const DB={prepare(sql){return {bind(...values){const statement=db.prepare(sql);return {run:async()=>({meta:statement.run(...values)})};}};}};
 return {db,env:{DB}};
}
function request(data=game,{method='POST',headers={Origin:origin,'Content-Type':'application/json'},url=origin+'/api/hemostasis-matches'}={}){
 return new Request(url,{method,headers,body:method==='POST'?JSON.stringify(data):undefined});
}

test('saves authenticated game results and ignores duplicate match ids',async()=>{
 const {db,env}=setup();
 const first=await hemostasisMatchesRequest(request(),env,'ana',Date.UTC(2026,11,11));
 assert.equal(first.status,200);assert.deepEqual(await first.json(),{ok:true,duplicate:false});
 const duplicate=await hemostasisMatchesRequest(request({...game,score:99,won:false}),env,'ana',Date.UTC(2026,11,12));
 assert.deepEqual(await duplicate.json(),{ok:true,duplicate:true});
 const row=db.prepare('SELECT uid,score,won,patient FROM hemostasis_matches').get();
 assert.deepEqual({...row},{uid:'ana',score:1234,won:1,patient:'sano'});
});

test('stores matches separately for different authenticated accounts',async()=>{
 const {db,env}=setup();
 await hemostasisMatchesRequest(request(),env,'ana');await hemostasisMatchesRequest(request(),env,'beto');
 assert.equal(db.prepare('SELECT count(*) n FROM hemostasis_matches').get().n,2);
});

test('requires same-origin JSON and authenticated account',async()=>{
 const {env}=setup();
 assert.equal((await hemostasisMatchesRequest(request(),env,'')).status,401);
 assert.equal((await hemostasisMatchesRequest(request(game,{headers:{Origin:'https://evil.test','Content-Type':'application/json'}}),env,'ana')).status,403);
 assert.equal((await hemostasisMatchesRequest(request(game,{headers:{Origin:origin}}),env,'ana')).status,403);
});

test('rejects malformed ids and out-of-range game payload fields',async()=>{
 const {env}=setup();
 for(const change of [{gameId:'old'}, {score:-1}, {won:'win'}, {level:3}, {rank:'unknown'}, {patient:'other'}, {seconds:3601}, {volemia:101}, {maxThrombosis:101}, {errors:-1}]){
  assert.equal((await hemostasisMatchesRequest(request({...game,...change}),env,'ana')).status,400,JSON.stringify(change));
 }
});
