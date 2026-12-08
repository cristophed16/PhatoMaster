import {readGardenDuelPage} from './duels.js';
import {readGardenGroupPage} from './group-duels.js';
import {gardenDuelId,gardenRewardPageSize} from './garden-reward-rules.js';
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}});

export async function gardenRewardsRequest(req,env,uid,now=Date.now()){
 if(!uid)return reply({error:'Inicia sesión.'},401);
 if(req.method!=='GET')return reply({error:'Solicitud no permitida.'},405);
 const params=new URL(req.url).searchParams;
 const mode=params.get('mode');
 if(mode!=='solo'&&mode!=='group')return reply({error:'Modo desconocido.'},400);
 const id=params.get('beforeId'),at=params.get('beforeAt'),stamp=Number(at);
 if((id!==null||at!==null)&&(!gardenDuelId(id)||at===null||!/^\d{1,16}$/.test(at)||!Number.isSafeInteger(stamp)||stamp>now))return reply({error:'Página no válida.'},400);
 try{
  const reader=mode==='solo'?readGardenDuelPage:readGardenGroupPage;
  const {rows,rewards,partial}=await reader(env,uid,now,id?{id,at:stamp}:null);
  const last=rows.at(-1);
  const next=rows.length===gardenRewardPageSize&&last&&gardenDuelId(last.id)?{id:last.id,at:last.created}:null;
  return reply({rewards,next,...(partial?{partial:true}:{})});
 }catch{
  return reply({error:'No pudimos actualizar las monedas de duelos.'},503);
 }
}
