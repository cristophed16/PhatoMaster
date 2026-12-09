// Estrellas al terminar una sesión de estudio y monedas extra por ellas.
// 3 estrellas: todas correctas. 2: al menos el 70 %. 1: al menos el 50 %. 0: menos.
// Las metas se redondean a favor del jugador: hacia abajo salvo que el decimal
// supere 0,51 (5 preguntas: 70 % = 3,5 → 3 aciertos; 7 preguntas: 70 % = 4,9 → 5).
export const STUDY_STARS_MIN_QUESTIONS=5;
export function starGoal(total,share){
 const x=total*share,whole=Math.floor(x+1e-9),frac=x-whole;
 return frac>0.51+1e-9?whole+1:whole;
}
export function studyStars(right,total){
 if(!(total>0))return 0;
 if(right>=total)return 3;
 if(right>=Math.max(1,starGoal(total,.7)))return 2;
 if(right>=Math.max(1,starGoal(total,.5)))return 1;
 return 0;
}
// Una moneda por estrella, solo en sesiones de 5 preguntas o más.
export const studyStarCoins=(stars,total)=>total>=STUDY_STARS_MIN_QUESTIONS?stars:0;
