// Catálogo del Atelier. Solo datos estáticos y ligeros: las imágenes viven en public/atelier/<id>/
// y se piden bajo demanda (la que se ve, nunca las cinco fases a la vez).
// `ready`: la obra tiene sus cinco fases y recursos definitivos. Una obra sin `ready` no se muestra
// como adquirible ni equipable (documento maestro, sección 6).
// `price`: propuesta en monedas de oro existentes, comparable al vivero (50–350); pendiente de aprobación.
// `verify`: la ficha artística contiene datos que aún deben verificarse antes de publicar.
export const ATELIER_COLLECTIONS=Object.freeze([
 ['esenciales','Obras esenciales'],
 ['mitologia','Mitología griega'],
 ['filosofia','Filosofía y pensamiento'],
 ['grandes-obras','Grandes obras escultóricas'],
 ['naturaleza','Naturaleza monumental'],
 ['legendarios','Seres legendarios'],
]);

const work=(id,name,collection,allegory,price,extra={})=>Object.freeze({id,name,collection,allegory,price,free:false,ready:false,retrato:false,author:null,period:null,note:'',verify:false,...extra});

// Gratuitas por decisión del usuario (sustituye la sección 5 del documento maestro): exactamente tres.
export const ATELIER_SCULPTURES=Object.freeze([
 work('cratera','Crátera con relieves','esenciales','Integración',0,{free:true,ready:true,
  author:'Taller helenístico o neoático',period:'Antigüedad clásica',verify:true,
  note:'Un vaso para mezclar el vino y el agua. Sus relieves reúnen muchas figuras en un solo friso continuo.'}),
 work('cabeza-cicladica','Cabeza cicládica','esenciales','Claridad',0,{free:true,ready:true,
  author:'Cultura cicládica',period:'c. 2700–2300 a. C.',
  note:'Un óvalo y una nariz bastan. La forma se reduce a lo esencial sin perder presencia.'}),
 work('gato-egipcio','Gato egipcio','esenciales','Intuición',0,{free:true,ready:true,retrato:true,
  author:'Antiguo Egipto',period:'Baja Época (aprox.)',verify:true,
  note:'Sentado y atento, asociado a Bastet. Percibe antes de razonar.'}),
 work('david','David','grandes-obras','Superación',110,{ready:true,
  author:'Miguel Ángel (vaciado de la cabeza)',period:'1501–1504',
  note:'La mirada antes del combate: concentración frente a una dificultad que parecía insuperable.'}),
 work('atenea','Atenea','mitologia','Sabiduría',120,{prior:[90],ready:true,
  author:'Tradición grecorromana',period:'Antigüedad clásica',verify:true,
  note:'La diosa del juicio y la estrategia, con el casco alzado.'}),
 work('atenea-varvakeion','Atenea Varvakeion','mitologia','Sabiduría',130,{prior:[100],ready:true,
  author:'Copia romana de la Atenea Pártenos de Fidias',period:'s. III d. C.',
  note:'Eco reducido de la gran estatua del Partenón, con su casco ornamentado.'}),
 work('hercules','Hércules','mitologia','Determinación',130,{prior:[100],ready:true,
  author:'Tradición grecorromana',period:'Antigüedad clásica',verify:true,
  note:'El héroe de los doce trabajos: una dificultad cada vez, sin rendirse.'}),
 work('venus-de-milo','Venus de Milo','grandes-obras','Belleza',180,{ready:true,retrato:true,
  author:'Alejandro de Antioquía (atribuida)',period:'c. 150–125 a. C.',
  note:'La belleza aparece cuando cada parte encuentra su lugar.'}),
 work('laocoonte','Laocoonte','grandes-obras','Resistencia ante la adversidad',120,{ready:true,
  author:'Agesandro, Atenodoro y Polidoro de Rodas (cabeza)',period:'s. I a. C. – s. I d. C.',
  note:'El rostro de quien resiste mientras la dificultad lo rodea.'}),
 work('marco-aurelio','Marco Aurelio','filosofia','Disciplina',120,{prior:[90],ready:true,
  author:'Retrato romano',period:'s. II d. C.',
  note:'El emperador estoico que escribía para sí mismo cada noche.'}),
 work('socrates','Sócrates','filosofia','Curiosidad intelectual',120,{prior:[90],ready:true,
  author:'Copia romana de un retrato griego',period:'original del s. IV a. C.',
  note:'Preguntar hasta que la respuesta resista el examen.'}),
 work('epicuro','Epicuro','filosofia','Moderación',110,{prior:[80],ready:true,
  author:'Copia romana de un original griego',period:'original del s. III a. C.',
  note:'La serenidad de quien distingue lo necesario de lo superfluo.'}),
 work('pensador-rodin','El pensador (Rodin)','grandes-obras','Razonamiento',160),
 work('pensador-zikaras','El pensador (Zikaras)','grandes-obras','Razonamiento',150),
 work('sejmet','Sejmet','legendarios','Fuerza sanadora',160,{ready:true,retrato:true,
  author:'Antiguo Egipto',period:'Imperio Nuevo (aprox.)',verify:true,
  note:'Diosa leona de la guerra y de la curación; sus sacerdotes ejercían como médicos.'}),
]);
export const ATELIER_MATERIALS=Object.freeze([{id:'carrara',name:'Mármol de Carrara',price:0,free:true,ready:true}]);
// Los escenarios son solo CSS: cambian la sala, nunca las obras ni el progreso.
export const ATELIER_SCENES=Object.freeze([
 {id:'marmol',name:'Galería de mármol',detail:'Luz de día, piedra clara',price:0,free:true,ready:true},
 {id:'nocturno',name:'Museo nocturno',detail:'Focos individuales, sala en penumbra',price:60,free:false,ready:true},
 {id:'renacentista',name:'Galería renacentista',detail:'Muros ocres y luz cálida lateral',price:80,free:false,ready:true},
]);

export const sculptureById=new Map(ATELIER_SCULPTURES.map(s=>[s.id,s]));
export const materialById=new Map(ATELIER_MATERIALS.map(m=>[m.id,m]));
export const sceneById=new Map(ATELIER_SCENES.map(s=>[s.id,s]));
export const FREE_SCULPTURES=Object.freeze(ATELIER_SCULPTURES.filter(s=>s.free).map(s=>s.id));
export const DEFAULT_MATERIAL='carrara',DEFAULT_SCENE='marmol';
/** Artículo que se puede comprar: tiene precio, no es gratuito y sus recursos están completos. */
export function atelierItem(kind,id){
 const item=kind==='sculpture'?sculptureById.get(id):kind==='scene'?sceneById.get(id):null;
 return item&&item.ready&&!item.free&&item.price>0?item:null;
}
/**
 * Precios válidos de un recibo ya emitido: el actual y los anteriores (`prior`), aunque la obra
 * deje de estar a la venta. Así un cambio de catálogo nunca retira una obra comprada ni devuelve oro.
 * Al cambiar un precio, añade el anterior a `prior` en lugar de borrarlo. Nunca elimines del catálogo
 * una entrada que ya se vendió: déjala con `ready:false` (y su `prior` si pasa a ser gratuita).
 */
export function receiptPricesOf(item){
 if(!item)return null;
 // Una obra que pasó a ser gratuita conserva sus recibos anteriores mediante `prior`.
 const prices=[...(item.free?[]:[item.price]),...(item.prior||[])].filter(p=>Number.isSafeInteger(p)&&p>0);
 return prices.length?new Set(prices):null;
}
export function atelierReceiptPrices(kind,id){
 return receiptPricesOf(kind==='sculpture'?sculptureById.get(id):kind==='scene'?sceneById.get(id):null);
}
export const atelierImage=(id,phase)=>'/atelier/'+id+'/'+(phase==='detalle'||phase==='retrato'?phase:'fase'+phase)+'.webp';
