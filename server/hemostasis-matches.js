const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}});
const ranks=new Set(['aprendiz','interno','residente','especialista']);
const patients=new Set(['sano','warf','hep','hemoA','hemoB']);
const gameIdPattern=/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;
const boundedInteger=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;

export async function hemostasisMatchesRequest(req,env,uid,now=Date.now()){
 if(!uid)return json({error:'Inicia sesión en PathoMaster.'},401);
 const url=new URL(req.url);
 if(req.method!=='POST'||req.headers.get('Origin')!==url.origin||!req.headers.get('Content-Type')?.startsWith('application/json'))return json({},403);
 const body=await req.json().catch(()=>null);
 if(!body||!gameIdPattern.test(body.gameId||'')||!boundedInteger(body.score,0,1000000)||typeof body.won!=='boolean'
  ||!boundedInteger(body.level,1,2)||!ranks.has(body.rank)||!patients.has(body.patient)
  ||!boundedInteger(body.seconds,0,3600)||!boundedInteger(body.volemia,0,100)
  ||!boundedInteger(body.maxThrombosis,0,100)||!boundedInteger(body.errors,0,1000))return json({error:'El resultado no es válido.'},400);
 const db=env?.DB;
 if(!db)return json({error:'La tabla de resultados no está disponible.'},503);
 try{
  const result=await db.prepare(`INSERT OR IGNORE INTO hemostasis_matches
   (uid,game_id,score,won,level,rank,patient,seconds,volemia,max_thrombosis,errors,created)
   VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`).bind(uid,body.gameId,body.score,body.won?1:0,body.level,body.rank,body.patient,
    body.seconds,body.volemia,body.maxThrombosis,body.errors,new Date(now).toISOString()).run();
  return json({ok:true,duplicate:!result.meta?.changes});
 }catch{return json({error:'No se pudo guardar el resultado.'},503);}
}
