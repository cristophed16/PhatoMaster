import {useCallback,useEffect,useRef,useState} from 'react';

// Kept separate from the live poll: a slow history or a second page cannot hold back current games.
export function useDuelHistory(endpoint,field,enabled,accountId,badges=false){
 const current=useRef(null);
 const [state,update]=useState(null);
 const refresh=useCallback(async (cursor=null)=>{
  const context=current.current;
  if(!context||context.busy||context.signal.aborted)return;
  context.busy=true;
  update(prev=>({accountId,items:cursor&&prev?.accountId===accountId?prev.items:[],next:cursor,loading:true,error:''}));
  try{
   const params=new URLSearchParams({scope:'history'});
   if(badges)params.set('badges','1');
   if(cursor)params.set('cursor',cursor);
   const response=await fetch(endpoint+'?'+params,{cache:'no-store',signal:context.signal});
   const body=await response.json().catch(()=>null);
   if(!response.ok||!Array.isArray(body?.[field]))throw Error(body?.error||'No se pudo cargar el historial.');
   if(!context.signal.aborted)update(prev=>{
    const items=cursor?[...(prev?.items??[]),...body[field]]:body[field];
    return {accountId,items:[...new Map(items.map(d=>[d.id,d])).values()],next:body.nextCursor||null,loading:false,error:''};
   });
  }catch(e){
   if(!context.signal.aborted)update(prev=>({...prev,loading:false,error:e.message}));
  }finally{context.busy=false;}
 },[endpoint,field,accountId,badges]);
 useEffect(()=>{
  if(!enabled){update(null);return;}
  const controller=new AbortController();
  current.current={signal:controller.signal,busy:false};
  void refresh();
  return()=>controller.abort();
 },[enabled,refresh]);
 const data=state?.accountId===accountId?state:null;
 return {items:data?.items??[],loading:data?.loading??true,error:data?.error??'',next:data?.next??null,load:()=>void refresh(data?.next)};
}
