import test from 'node:test';
import assert from 'node:assert/strict';
import {GARDEN_SCENES,editGardenNursery,gardenWallet,mergeGardenNursery} from '../src/core/gardenNursery.js';
const now=Date.parse('2026-12-09T13:00:00Z'),key='enam::ENAM 2025::5';
const answers=n=>Array.from({length:n},(_,i)=>({id:'a-'+i,questionId:'q-'+i,at:new Date(now-600000+i).toISOString(),correct:true,written:null}));
const state=n=>({settings:{sessionSize:10,retention:.9},attempts:answers(n),questions:[]});
const act=(s,action,at=now)=>editGardenNursery(s,action,new Set([key]),at);

test('catálogo: clásico gratuito y cinco fondos a 500 monedas',()=>{
 assert.deepEqual(GARDEN_SCENES.map(s=>s.id),['clasico','zen','invernadero','claustro','crepusculo','pradera']);
 assert.equal(GARDEN_SCENES[0].price,0);
 assert.ok(GARDEN_SCENES.slice(1).every(s=>s.price===500));
 const w=gardenWallet(state(0));
 assert.equal(w.scene,'clasico');
 assert.deepEqual([...w.scenes],['clasico']);
});

test('comprar un fondo descuenta 500 monedas y no lo equipa solo',()=>{
 const s=state(1200);
 const bought=act(s,{kind:'buy-scene',id:'zen'});
 const w=gardenWallet(bought);
 assert.equal(w.balance,700);
 assert.ok(w.scenes.has('zen'));
 assert.equal(w.scene,'clasico');
 assert.equal(act(bought,{kind:'buy-scene',id:'zen'},now+1),bought,'comprar dos veces no cobra de nuevo');
});

test('sin saldo suficiente no se compra, y lo gratuito o desconocido no está a la venta',()=>{
 const s=state(499);
 assert.throws(()=>act(s,{kind:'buy-scene',id:'zen'}),/suficientes monedas/);
 assert.throws(()=>act(s,{kind:'buy-scene',id:'clasico'}),/no está a la venta/);
 assert.throws(()=>act(s,{kind:'buy-scene',id:'luna'}),/no está a la venta/);
 const two=act(act(state(1200),{kind:'buy-scene',id:'zen'}),{kind:'buy-scene',id:'pradera'},now+1);
 assert.equal(gardenWallet(two).balance,200);
 assert.throws(()=>act(two,{kind:'buy-scene',id:'claustro'},now+2),/suficientes monedas/);
});

test('fondos y plantas comparten saldo',()=>{
 const s=act(act(state(560),{kind:'buy-scene',id:'zen'}),{kind:'buy',id:'sunflower'},now+1);
 const w=gardenWallet(s);
 assert.equal(w.balance,10);
 assert.ok(w.owned.has('sunflower')&&w.scenes.has('zen'));
});

test('solo se equipan fondos propios; el clásico siempre',()=>{
 const s=state(1200);
 assert.throws(()=>act(s,{kind:'equip-scene',id:'zen'}),/desbloquea este fondo/);
 const eq=act(act(s,{kind:'buy-scene',id:'zen'}),{kind:'equip-scene',id:'zen'},now+1);
 assert.equal(gardenWallet(eq).scene,'zen');
 assert.equal(gardenWallet(act(eq,{kind:'equip-scene',id:'clasico'},now+2)).scene,'clasico');
});

test('sincronización: se conservan las compras de ambos dispositivos y gana el último fondo equipado',()=>{
 const base=state(1200);
 const a=act(act(base,{kind:'buy-scene',id:'zen'}),{kind:'equip-scene',id:'zen'},now+1).settings.garden;
 const b=act(act(base,{kind:'buy-scene',id:'pradera'},now+5),{kind:'equip-scene',id:'pradera'},now+6).settings.garden;
 const merged=mergeGardenNursery(a,b);
 assert.deepEqual(Object.keys(merged.scenes.bought).sort(),['pradera','zen']);
 assert.equal(merged.scenes.equipped.id,'pradera');
 assert.deepEqual(mergeGardenNursery(b,a),merged);
 const w=gardenWallet({...base,settings:{...base.settings,garden:merged}});
 assert.equal(w.balance,200);
 assert.equal(w.scene,'pradera');
});

test('recibos de fondos inválidos se descartan y no se cuelan sin pagar',()=>{
 const forged={...state(0),settings:{garden:{bought:{},potted:{},scenes:{bought:{zen:{at:now,price:5},luna:{at:now,price:500}},equipped:{id:'zen',at:now}}}}};
 const w=gardenWallet(forged);
 assert.equal(w.scenes.has('zen'),false);
 assert.equal(w.scene,'clasico');
 assert.equal(w.balance,0);
 const overdraft={...state(100),settings:{garden:{bought:{},potted:{},scenes:{bought:{zen:{at:now,price:500}}}}}};
 assert.equal(gardenWallet(overdraft).scenes.has('zen'),false);
 assert.equal(gardenWallet(overdraft).balance,100);
});

test('un jardín sin fondos guarda el mismo formato de siempre',()=>{
 const s=act(state(60),{kind:'buy',id:'sunflower'});
 assert.equal('scenes' in s.settings.garden,false);
});
