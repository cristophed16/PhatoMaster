// Catálogo del Atelier. Solo datos estáticos: las imágenes viven como archivos y se cargan bajo demanda.
// `ready` indica que la obra tiene sus cinco fases y recursos definitivos; una obra sin `ready`
// no se muestra como adquirible (documento maestro, sección 6).
export const ATELIER_COLLECTIONS=Object.freeze([
 ['esenciales','Obras esenciales'],
 ['mitologia','Mitología griega'],
 ['filosofia','Filosofía y pensamiento'],
 ['grandes-obras','Grandes obras escultóricas'],
 ['naturaleza','Naturaleza monumental'],
 ['legendarios','Seres legendarios'],
]);

const work=(id,name,collection,allegory,extra={})=>Object.freeze({id,name,collection,allegory,free:false,ready:false,...extra});

// Gratuitas por decisión del usuario (sustituye la sección 5 del documento maestro): exactamente tres.
export const ATELIER_SCULPTURES=Object.freeze([
 work('cratera','Crátera con relieves','esenciales','Integración',{free:true}),
 work('cabeza-cicladica','Cabeza cicládica','esenciales','Claridad',{free:true}),
 work('gato-egipcio','Gato egipcio','esenciales','Intuición',{free:true}),
 work('david','David','grandes-obras','Superación'),
 work('atenea','Atenea','mitologia','Sabiduría'),
 work('atenea-varvakeion','Atenea Varvakeion','mitologia','Sabiduría'),
 work('hercules','Hércules','mitologia','Determinación'),
 work('venus-de-milo','Venus de Milo','grandes-obras','Belleza'),
 work('laocoonte','Laocoonte','grandes-obras','Resistencia ante la adversidad'),
 work('marco-aurelio','Marco Aurelio','filosofia','Disciplina'),
 work('socrates','Sócrates','filosofia','Curiosidad intelectual'),
 work('epicuro','Epicuro','filosofia','Moderación'),
 work('pensador-rodin','El pensador (Rodin)','grandes-obras','Razonamiento'),
 work('pensador-zikaras','El pensador (Zikaras)','grandes-obras','Razonamiento'),
 work('sejmet','Sejmet','legendarios','Fuerza sanadora'),
]);
export const ATELIER_MATERIALS=Object.freeze([{id:'carrara',name:'Mármol de Carrara',free:true}]);
export const ATELIER_SCENES=Object.freeze([{id:'marmol',name:'Galería de mármol',free:true}]);

export const sculptureById=new Map(ATELIER_SCULPTURES.map(s=>[s.id,s]));
export const materialById=new Map(ATELIER_MATERIALS.map(m=>[m.id,m]));
export const sceneById=new Map(ATELIER_SCENES.map(s=>[s.id,s]));
export const FREE_SCULPTURES=Object.freeze(ATELIER_SCULPTURES.filter(s=>s.free).map(s=>s.id));
export const DEFAULT_MATERIAL='carrara',DEFAULT_SCENE='marmol';
