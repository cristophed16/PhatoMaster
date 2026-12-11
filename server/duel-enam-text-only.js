// Only these edition-specific stems were reviewed as answerable without the illustration.
// Preserve the study-bank item and its ID; omit the image only in the arena.
const reviewed = new Map([
 ['enam-88a1ca0b3bb6e3061405e5e3830bb0b7',{
  reference:'Radiografía: ver imagen. ',
  notes:{
   0:'La aspiración puede causar dificultad respiratoria desde el nacimiento, pero no explica los ruidos intestinales en el hemitórax.',
   2:'Los ruidos intestinales en el hemitórax izquierdo y los ruidos cardíacos desplazados a la derecha orientan a la presencia de vísceras abdominales en el tórax.',
   3:'La neumonía neonatal puede causar dificultad respiratoria, pero no explica los ruidos intestinales en el tórax ni el desplazamiento de los ruidos cardíacos.',
  },
 }],
 ['enam-537f92ad423add92fc9fa39be2698d6b',{reference:'Véase la imagen. '}],
 ['enam-312675a820346a399a079332cb4af054',{
  reference:' (ver imagen)',
  notes:{
    2:'Una erupción dolorosa que sigue un dermatoma torácico orienta a herpes zóster. La distribución y el dolor son las pistas clave.',
  },
 }],
]);
export function withoutComplementaryEnamImage(q){
 const edit=reviewed.get(q?.id);
 if(!edit||typeof q.prompt!=='string'||!q.prompt.includes(edit.reference)||!Array.isArray(q.distractors))return q;
 const {restoredFigure,...provenance}=q.provenance;
 return {...q,prompt:q.prompt.replace(edit.reference,''),images:[],provenance,
  distractors:q.distractors.map((note,index)=>edit.notes?.[index]??note)};
}
