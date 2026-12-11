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

const work=(id,name,collection,allegory,price,extra={})=>Object.freeze({id,name,collection,allegory,price,free:false,ready:false,retrato:false,author:null,period:null,note:'',legend:null,verify:false,...extra});

// Gratuitas por decisión del usuario (sustituye la sección 5 del documento maestro): exactamente tres.
export const ATELIER_SCULPTURES=Object.freeze([
 work('cratera','Crátera con relieves','esenciales','Integración',0,{free:true,ready:true,
  author:'Taller helenístico o neoático',period:'Antigüedad clásica',verify:true,
  legend:{material:"Mármol",place:null,text:"En el banquete griego, la crátera era el gran vaso donde se mezclaba el vino con agua antes de servirlo: beberlo puro se consideraba un exceso. Las versiones de mármol, demasiado pesadas para el uso diario, se convirtieron en piezas de prestigio para villas y jardines romanos. Su friso continuo hace que las figuras parezcan avanzar alrededor del vaso."},
  note:'Un vaso para mezclar el vino y el agua. Sus relieves reúnen muchas figuras en un solo friso continuo.'}),
 work('cabeza-cicladica','Cabeza cicládica','esenciales','Claridad',0,{free:true,ready:true,
  author:'Cultura cicládica',period:'c. 2700–2300 a. C.',
  legend:{material:"Mármol",place:null,text:"Cabezas como esta pertenecían a figuras de brazos cruzados, el tipo más característico de las islas Cícladas, en el mar Egeo. Hoy admiramos su blancura, pero restos de pigmento muestran que muchas tenían ojos, cejas y otros rasgos pintados. Su sencillez fascinó a escultores y pintores del siglo XX, como Brâncuși y Modigliani."},
  note:'Un óvalo y una nariz bastan. La forma se reduce a lo esencial sin perder presencia.'}),
 work('gato-egipcio','Gato egipcio','esenciales','Intuición',0,{free:true,ready:true,retrato:true,
  author:'Antiguo Egipto',period:'Baja Época (aprox.)',verify:true,
  legend:{material:null,place:null,text:"En el antiguo Egipto, el gato se asociaba con Bastet, diosa protectora del hogar, de la maternidad y de la alegría, cuyo gran santuario estaba en Bubastis, en el delta del Nilo. Los fieles dejaban figuras de gatos sentados como ofrenda, y muchos gatos se momificaban en su honor. La postura erguida y el collar grabado expresan dignidad y una vigilancia serena."},
  note:'Sentado y atento, asociado a Bastet. Percibe antes de razonar.'}),
 work('david','David','grandes-obras','Superación',110,{ready:true,
  author:'Miguel Ángel (vaciado de la cabeza)',period:'1501–1504',
  legend:{material:"Mármol de Carrara · vaciado en yeso de la cabeza",place:"Original: Galería de la Academia, Florencia",text:"Miguel Ángel tenía veintiséis años cuando recibió un bloque de mármol que otros escultores habían empezado y abandonado décadas antes. De él sacó una figura de más de cuatro metros que muestra a David antes del combate, no después de la victoria: la tensión está en la mirada. Este modelo procede de un vaciado en yeso de la cabeza conservado en la Real Colección de Vaciados de Copenhague."},
  note:'La mirada antes del combate: concentración frente a una dificultad que parecía insuperable.'}),
 work('atenea','Atenea','mitologia','Sabiduría',120,{prior:[90],ready:true,
  author:'Tradición grecorromana',period:'Antigüedad clásica',verify:true,
  legend:{material:"Mármol",place:null,text:"Atenea, diosa de la sabiduría, de la estrategia y de los oficios, protegía la ciudad que lleva su nombre. Los escultores la representaron a menudo con el casco alzado sobre la frente: no está lista para el combate, sino para pensar. El búho y el olivo, sus atributos, se convirtieron en símbolos del conocimiento."},
  note:'La diosa del juicio y la estrategia, con el casco alzado.'}),
 work('atenea-varvakeion','Atenea Varvakeion','mitologia','Sabiduría',130,{prior:[100],ready:true,
  author:'Copia romana de la Atenea Pártenos de Fidias',period:'s. III d. C.',
  legend:{material:"Mármol",place:"Original: Museo Arqueológico Nacional, Atenas",text:"La Atenea Pártenos de Fidias, de oro y marfil y de unos doce metros de altura, presidía el interior del Partenón y se perdió en la Antigüedad tardía. Esta copia reducida, de alrededor de un metro, apareció en 1880 cerca del colegio Varvakeion de Atenas y es la réplica más completa que se conserva. Su casco, con una esfinge entre dos pegasos, repite el del original."},
  note:'Eco reducido de la gran estatua del Partenón, con su casco ornamentado.'}),
 work('hercules','Hércules','mitologia','Determinación',130,{prior:[100],ready:true,
  author:'Tradición grecorromana',period:'Antigüedad clásica',verify:true,
  legend:{material:"Mármol",place:null,text:"Hijo de Zeus y de una mortal, Heracles —Hércules para los romanos— tuvo que cumplir doce trabajos imposibles para expiar una culpa. Los escultores lo imaginaron con barba rizada, ceño marcado y una fuerza contenida que a veces parece cansada. No es el héroe que nunca falla, sino el que vuelve a empezar después de cada prueba."},
  note:'El héroe de los doce trabajos: una dificultad cada vez, sin rendirse.'}),
 work('venus-de-milo','Venus de Milo','grandes-obras','Belleza',180,{ready:true,retrato:true,
  author:'Alejandro de Antioquía (atribuida)',period:'c. 150–125 a. C.',
  legend:{material:"Mármol de Paros",place:"Original: Museo del Louvre, París",text:"Un campesino la encontró en 1820 en la isla de Milo, en el mar Egeo, y al año siguiente llegó al Louvre. Sus brazos nunca aparecieron, así que nadie sabe con certeza qué gesto hacía ni qué sostenía. Esa ausencia ha contribuido a convertirla en una de las imágenes de la belleza más reconocidas del mundo."},
  note:'La belleza aparece cuando cada parte encuentra su lugar.'}),
 work('laocoonte','Laocoonte','grandes-obras','Resistencia ante la adversidad',120,{ready:true,
  author:'Agesandro, Atenodoro y Polidoro de Rodas (cabeza)',period:'s. I a. C. – s. I d. C.',
  legend:{material:"Mármol",place:"Original: Museos Vaticanos, Roma",text:"Según la leyenda, el sacerdote troyano Laocoonte advirtió contra el caballo de madera y fue atacado, junto a sus hijos, por dos serpientes enviadas por los dioses. El grupo escultórico apareció en 1506 en una viña de Roma, y Miguel Ángel fue de los primeros en verlo. Este modelo reproduce la cabeza del sacerdote, donde el sufrimiento y la resistencia conviven."},
  note:'El rostro de quien resiste mientras la dificultad lo rodea.'}),
 work('marco-aurelio','Marco Aurelio','filosofia','Disciplina',120,{prior:[90],ready:true,
  author:'Retrato romano',period:'s. II d. C.',
  legend:{material:"Mármol",place:null,text:"Marco Aurelio gobernó Roma entre 161 y 180 d. C., gran parte de ese tiempo en campaña. En esos años escribió en griego unas notas personales, conocidas hoy como Meditaciones, que nunca pensó publicar. En ellas se recuerda a sí mismo que debe actuar con justicia, aceptar lo que no depende de él y volver cada día a sus principios."},
  note:'El emperador estoico que escribía para sí mismo cada noche.'}),
 work('socrates','Sócrates','filosofia','Curiosidad intelectual',120,{prior:[90],ready:true,
  author:'Copia romana de un retrato griego',period:'original del s. IV a. C.',
  legend:{material:"Mármol",place:null,text:"Sócrates no escribió nada: lo conocemos por sus discípulos, sobre todo Platón y Jenofonte. Recorría Atenas haciendo preguntas que obligaban a sus interlocutores a examinar lo que creían saber, y fue condenado a muerte en 399 a. C. Sus retratos, creados después de su muerte, insisten en la nariz chata y en unos rasgos que los antiguos comparaban con los de un sileno."},
  note:'Preguntar hasta que la respuesta resista el examen.'}),
 work('epicuro','Epicuro','filosofia','Moderación',110,{prior:[80],ready:true,
  author:'Copia romana de un original griego',period:'original del s. III a. C.',
  legend:{material:"Mármol",place:null,text:"Epicuro (341–270 a. C.) fundó en Atenas una escuela que se reunía en un jardín y que admitía también a mujeres y a esclavos. Enseñaba que la felicidad está en la serenidad y en la ausencia de dolor y de miedo, y que se alcanza con placeres sencillos y con la amistad. Sus retratos lo muestran con barba larga y mirada tranquila."},
  note:'La serenidad de quien distingue lo necesario de lo superfluo.'}),
 work('pensador-rodin','El pensador (Rodin)','grandes-obras','Razonamiento',160,{ready:true,retrato:true,
  author:'Auguste Rodin',period:'1880–1904',
  legend:{material:"Bronce",place:"Original: Museo Rodin, París",text:"Rodin lo concibió hacia 1880 como remate de La puerta del Infierno, un gran portal inspirado en la Divina comedia: la figura representaba a Dante contemplando su poema y se llamó primero El poeta. Expuesto por separado y ampliado en 1904, se convirtió en un símbolo universal del pensamiento. Rodin modeló un cuerpo en tensión, como si pensar fuera un esfuerzo físico."},
  note:'Todo el cuerpo trabaja para sostener una idea.'}),
 work('medusa','Medusa','mitologia','Enfrentar el miedo',150,{ready:true,
  author:'Gian Lorenzo Bernini',period:'c. 1644–1648',
  legend:{material:"Mármol",place:"Original: Museos Capitolinos, Roma",text:"En el mito, Medusa convertía en piedra a quien la miraba, hasta que Perseo la venció observando su reflejo en un escudo. Bernini no la muestra como un monstruo, sino en el instante de verse a sí misma: con el ceño angustiado y los cabellos transformándose en serpientes. Así, el escultor convierte en mármol a la figura que petrificaba."},
  note:'Mirar de frente lo que inquieta es el primer paso para comprenderlo.'}),
 work('pensador-zikaras','El pensador (Zikaras)','grandes-obras','Razonamiento',150),
 work('sejmet','Sejmet','legendarios','Fuerza sanadora',160,{ready:true,retrato:true,
  author:'Antiguo Egipto',period:'Imperio Nuevo (aprox.)',verify:true,
  legend:{material:null,place:null,text:"Sejmet, «la Poderosa», era una diosa con cabeza de leona capaz de enviar epidemias y también de curarlas. Sus sacerdotes actuaban como sanadores y figuran entre los médicos más antiguos documentados. El faraón Amenhotep III mandó tallar cientos de estatuas suyas en piedra oscura, sentadas o de pie, quizá para aplacarla durante una época de enfermedad."},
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
/** Imagen ampliada de la fase actual (las fases I–IV tienen su versión grande; la V usa el detalle). */
export const atelierZoomImage=(id,phase)=>phase>=5?'/atelier/'+id+'/detalle.webp':'/atelier/'+id+'/fase'+(phase||1)+'-grande.webp';
export const atelierImage=(id,phase)=>'/atelier/'+id+'/'+(phase==='detalle'||phase==='retrato'?phase:'fase'+phase)+'.webp';
