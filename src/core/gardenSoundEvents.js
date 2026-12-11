// Decide qué efecto sonoro merece una visita al jardín comparando con la anterior.
// Prioridad: logro nuevo > una planta creció > una planta sedienta fue regada.
export function gardenSoundEvent(prev,rows,earned){
 const snapshot={plots:Object.fromEntries(rows.map(r=>[r.key,[r.stage]])),earned:[...earned].sort()};
 if(!prev||typeof prev!=='object'||!prev.plots||typeof prev.plots!=='object')return {event:null,snapshot};
 const before=new Set(Array.isArray(prev.earned)?prev.earned:[]);
 if(snapshot.earned.some(id=>!before.has(id)))return {event:'achievement',snapshot};
 let grow=false;
 for(const r of rows){
  const p=prev.plots[r.key];
  if(!Array.isArray(p))continue;
  if(r.stage>p[0])grow=true;
 }
 return {event:grow?'grow':null,snapshot};
}
