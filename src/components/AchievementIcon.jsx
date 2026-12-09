import React from 'react';
import './achievement-icons.css';
import GardenPlant from './GardenPlant.jsx';
import {SPECIALTY_TRACKS} from '../../server/social-profile-shape.js';

const artwork=Object.freeze({
 'master-4':'criterio-amplio',
 'recover-3':'vuelta-al-caso',
 'master-3':'terreno-conocido',
 'correct-2':'buen-ojo-clinico',
});
// Los logros de especialidad usan como medalla la planta que desbloquean.
const specialtyPlant=Object.freeze(Object.fromEntries(SPECIALTY_TRACKS.map(t=>['esp-'+t.id,t.plant])));
export const hasAchievementArt=id=>Object.hasOwn(artwork,id)||Object.hasOwn(specialtyPlant,id);

export default function AchievementIcon({id}){
 if(!hasAchievementArt(id))return null;
 if(Object.hasOwn(specialtyPlant,id))return <span className="pm-achievement-art pm-achievement-plant" aria-hidden="true" data-achievement-art={id}><GardenPlant id={specialtyPlant[id]} stage={4} animate={false}/></span>;
 return <img className="pm-achievement-art" src={'/achievement-icons/'+artwork[id]+'.svg'} width={128} height={128} alt="" aria-hidden="true" data-achievement-art={id} draggable={false}/>;
}
