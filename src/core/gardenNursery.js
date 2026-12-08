import {isMissedAttempt} from './errorReasons.js';

export const GARDEN_SPECIES=Object.freeze([
 {id:'tomato',name:'Tomatera',price:0,palette:['#147444','#70b541','#ed553a']},
 {id:'strawberry',name:'Fresa',price:0,palette:['#107548','#81bd48','#ed4264']},
 {id:'lavender',name:'Lavanda',price:0,palette:['#287b52','#8eb757','#9b5ae3']},
 {id:'sunflower',name:'Girasol',price:50,legacyPrice:12,prior:[16],tier:'selecta',palette:['#277443','#8eb63a','#ffbb26']},
 {id:'blueberry',name:'Arándano',price:56,legacyPrice:18,prior:[24],tier:'selecta',palette:['#167268','#67bc91','#6989ed']},
 {id:'tulip',name:'Tulipán granate',price:62,tier:'selecta'},
 {id:'iris',name:'Iris cobalto',price:68,tier:'selecta'},
 {id:'aloe',name:'Aloe de coral',price:74,tier:'selecta'},
 {id:'jade',name:'Planta de jade',price:80,tier:'selecta'},
 {id:'olive',name:'Olivo',price:90,legacyPrice:24,prior:[32],tier:'reserva',palette:['#4b762b','#b8c968','#acc64a']},
 {id:'dahlia',name:'Dalia carmesí',price:100,tier:'reserva'},
 {id:'bougainvillea',name:'Buganvilla',price:110,tier:'reserva'},
 {id:'camellia',name:'Camelia de porcelana',price:120,tier:'reserva'},
 {id:'jacaranda',name:'Jacarandá',price:135,prior:[42],tier:'reserva'},
 {id:'hydrangea',name:'Hortensia celeste',price:150,tier:'coleccion'},
 {id:'magnolia',name:'Magnolia rosada',price:165,tier:'coleccion'},
 {id:'copper-maple',name:'Arce de cobre',price:180,prior:[52],tier:'coleccion'},
 {id:'ginkgo',name:'Ginkgo dorado',price:200,tier:'coleccion'},
 {id:'baobab',name:'Baobab esmeralda',price:220,tier:'singular'},
 {id:'ceibo',name:'Ceibo coral',price:245,tier:'singular'},
 {id:'willow',name:'Sauce de plata',price:270,tier:'singular'},
 {id:'moon-bonsai',name:'Bonsái lunar',price:300,prior:[64],tier:'singular'},
 {id:'phoenix',name:'Fénix de otoño',price:350,tier:'singular'},
]);
const byId=new Map(GARDEN_SPECIES.map(s=>[s.id,s]));
const free=GARDEN_SPECIES.filter(s=>s.price===0);
const validTime=n=>Number.isSafeInteger(n)&&n>=0&&n<=8640000000000000;

export function defaultGardenPlant(row){
 const title=String(row?.title||'').toLowerCase();
 if(/pediatr|neonat/.test(title))return 'strawberry';
 if(/cardio|cirug/.test(title))return 'tomato';
 if(/psiquiatr|ginecol|obstetric/.test(title))return 'lavender';
 let hash=0;
 for(const c of String(row?.key||''))hash=(Math.imul(31,hash)+c.codePointAt(0))>>>0;
 return free[hash%free.length].id;
}

function purchaseOf(id,record){
 const variety=byId.get(id);
 if(!variety?.price)return null;
 // v159 stored only the purchase time. Those receipts retain their original price.
 if(variety.legacyPrice&&validTime(record))return {at:record,price:variety.legacyPrice};
 return validTime(record?.at)&&(record.price===variety.price||variety.prior?.includes(record.price))?{at:record.at,price:record.price}:null;
}
function normalize(x){
 const bought={},potted={};
 for(const [id,record] of Object.entries(x?.bought||{})){
  const proof=purchaseOf(id,record);
  if(proof)bought[id]=typeof record==='number'?record:proof;
 }
 for(const [key,p] of Object.entries(x?.potted||{}).slice(0,1000))
  if(/^(enam|crimed|library)::/.test(key)&&key.length<=512&&validTime(p?.at)&&(p.id===null||byId.has(p.id)))potted[key]={id:p.id,at:p.at};
 return {bought,potted};
}
export function mergeGardenNursery(a,b){
 if(!a&&!b)return undefined;
 const left=normalize(a),right=normalize(b),bought={},potted={};
 for(const id of [...new Set([...Object.keys(left.bought),...Object.keys(right.bought)])].sort()){
  const l=left.bought[id],r=right.bought[id];
  const a=purchaseOf(id,l),b=purchaseOf(id,r);
  bought[id]=!b||a&&(a.at>b.at||a.at===b.at&&a.price<=b.price)?l:r;
 }
 for(const key of [...new Set([...Object.keys(left.potted),...Object.keys(right.potted)])].sort().slice(0,1000)){
  const l=left.potted[key],r=right.potted[key];
  potted[key]=!r||l&&(l.at>r.at||l.at===r.at&&String(l.id)>String(r.id))?l:r;
 }
 return {bought,potted};
}

export function gardenWallet(data){
 const ledger=normalize(data?.settings?.garden);
 const first=new Map();
 for(const a of data?.attempts||[]){
  const at=Date.parse(a.at);
  if(!a.questionId||a.correct!==true||isMissedAttempt(a)||a.written==='partial'||!validTime(at))continue;
  if(!first.has(a.questionId)||at<first.get(a.questionId))first.set(a.questionId,at);
 }
 const earnedAt=[...first.values()].sort((a,b)=>a-b),owned=new Set(free.map(x=>x.id));
 let cursor=0,spent=0;
 const receipts=Object.entries(ledger.bought).map(([id,record])=>({id,...purchaseOf(id,record)}));
 for(const {id,at,price} of receipts.sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id))){
  while(cursor<earnedAt.length&&earnedAt[cursor]<=at)cursor++;
  if(cursor-spent<price)continue; // Deterministic after concurrent purchases; never an overdraft.
  spent+=price;owned.add(id);
 }
 return {owned,balance:earnedAt.length-spent,ledger};
}
export function equippedGardenPlant(row,wallet){
 const chosen=wallet.ledger.potted[row?.key]?.id;
 return wallet.owned.has(chosen)?chosen:defaultGardenPlant(row);
}

export function editGardenNursery(data,action,keySet,now=Date.now()){
 if(!validTime(now))throw Error('Fecha no válida.');
 const {owned,balance,ledger}=gardenWallet(data);
 const species=byId.get(action.id);
 if(action.kind==='buy'){
  if(!species?.price)throw Error('Esta planta no está a la venta.');
  if(owned.has(species.id))return data;
  if(balance<species.price)throw Error('Todavía no tienes fichas suficientes.');
  ledger.bought[species.id]={at:now,price:species.price};
 }else if(action.kind==='plant'){
  if(!keySet.has(action.key)||!/^(enam|crimed|library)::/.test(action.key)||action.key.length>512)throw Error('Esta parcela ya no está disponible.');
  if(action.id!==null&&(!species||!owned.has(species.id)))throw Error('Primero desbloquea esta planta.');
  const previous=ledger.potted[action.key];
  if(previous?.id===action.id)return data;
  ledger.potted[action.key]={id:action.id,at:Math.max(now,(previous?.at??-1)+1)};
 }else throw Error('Acción desconocida.');
 return {...data,settings:{...data.settings,garden:mergeGardenNursery(ledger,null)}};
}
