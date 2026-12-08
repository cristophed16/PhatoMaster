import React from 'react';
import './achievement-icons.css';

const artwork=Object.freeze({
 'master-4':'criterio-amplio',
 'recover-3':'vuelta-al-caso',
 'master-3':'terreno-conocido',
 'correct-2':'buen-ojo-clinico',
});
export const hasAchievementArt=id=>Object.hasOwn(artwork,id);

export default function AchievementIcon({id}){
 if(!hasAchievementArt(id))return null;
 return <img className="pm-achievement-art" src={'/achievement-icons/'+artwork[id]+'.svg'} width={128} height={128} alt="" aria-hidden="true" data-achievement-art={id} draggable={false}/>;
}
