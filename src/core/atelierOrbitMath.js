// Límite de la órbita del visor ampliado de Mi museo: 10° en total respecto a la vista frontal,
// medidos en círculo (la diagonal no suma 10° por eje).
export const ORBIT_MAX_DEG=10;
// Fracción del ancho del visor que hay que arrastrar para recorrer el límite completo.
export const ORBIT_DRAG_SPAN=0.35;

export function clampOrbit(x,y,max=ORBIT_MAX_DEG){
 const r=Math.hypot(x,y);
 if(!(r>max))return [x,y];
 const s=max/r;return [x*s,y*s];
}

// Arrastre incremental: cada movimiento se suma al ángulo ya limitado, así que al invertir
// la dirección en el borde la cámara responde al instante, sin zona muerta.
// Arrastrar a la derecha gira la obra hacia la derecha (la cámara se desplaza a la izquierda);
// arrastrar hacia abajo la inclina hacia el espectador (la cámara sube).
export function dragOrbit([ax,ay],dx,dy,width,max=ORBIT_MAX_DEG){
 const k=max/(Math.max(1,width)*ORBIT_DRAG_SPAN);
 return clampOrbit(ax-dx*k,ay-dy*k,max);
}
