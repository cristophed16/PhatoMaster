import React from 'react';
import BotanicalPlant from './botanical/BotanicalPlant.jsx';

// Punto de entrada estable del jardín y del vivero. Cada especie se dibuja en
// botanical/species; los identificadores de colección no cambian. La sed se
// indica solo con la gota: la planta se dibuja igual con o sin riego pendiente.
export default function GardenPlant({stage=4,id='tomato',animate=true,ambient=false}){
 return <BotanicalPlant id={id} stage={stage} animate={animate} ambient={ambient}/>;
}
