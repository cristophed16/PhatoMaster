// One History API entry per PathoMaster view. Internal IDs stay out of URLs.
export const hashes=Object.freeze({
 home:'',library:'#biblioteca','my-library':'#mi-biblioteca',crimed:'#crimed','crimed-errors':'#errores-crimed',games:'#videojuegos','hemostasis-game':'#videojuego-hemostasia','quick-review':'#repaso-de-claves',
 import:'#importar',stats:'#progreso',atelier:'#atelier','simulation-hub':'#simulacros-enam','rapid-results':'#repaso-rapido','rapid-complete':'#repaso-guardado',errors:'#errores',marked:'#marcadas',
 friends:'#amigos',duels:'#duelos',evidence:'#metodo',settings:'#ajustes',sharing:'#compartir-biblioteca',profile:'#mi-perfil','profile-shop':'#tienda','profile-edit':'#editar-perfil','profile-privacy':'#privacidad','profile-awards':'#logros',study:'#estudio','study-complete':'#practica-completada','ward-round':'#pase-de-visita',
});
const idFor=(page,id)=>['duels','rapid-results','rapid-complete'].includes(page)&&typeof id==='string'&&/^[a-z0-9_-]{1,64}$/i.test(id)?id:'';
export function routeFor(hash,state){
 const page=Object.keys(hashes).find(k=>hashes[k]===hash)||'home',saved=state?.pathomaster;
 if(saved?.page!==page||!Number.isSafeInteger(saved.depth)||saved.depth<0)return {page,id:'',depth:0};
 return {page,id:idFor(page,saved.id),depth:saved.depth,prevPage:Object.hasOwn(hashes,saved.prevPage)?saved.prevPage:null,
  prevId:idFor(saved.prevPage,saved.prevId)};
}
export function nextRoute(current,page,id,replace=false){
 if(!Object.hasOwn(hashes,page))return current;
 id=idFor(page,id);
 if(current.page===page&&current.id===id)return current;
 return {page,id,depth:replace?current.depth:current.depth+1,
  prevPage:replace?current.prevPage:current.page,prevId:replace?current.prevId:current.id};
}
export function writeRoute(window,route,replace=false){
 const {pathname,search}=window.location;
 window.history[replace?'replaceState':'pushState']({...window.history.state,pathomaster:route},'',pathname+search+hashes[route.page]);
}
