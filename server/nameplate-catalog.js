// These are cosmetic collectibles, never academic verification.
export const NAMEPLATE_PRICE=20;
export const NAMEPLATES=Object.freeze([
 {id:'cayetano',name:'Cayetano Heredia'},
 {id:'san-fernando',name:'San Fernando · UNMSM'},
]);
const ids=new Set(NAMEPLATES.map(x=>x.id));
export const validNameplate=id=>ids.has(id)?id:null;
