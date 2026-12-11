import React from 'react';
import {Gamepad2,ArrowRight} from 'lucide-react';
import './video-games.css';

export default function VideoGames({onPlay}){
 return <section className="pm-video-games" aria-labelledby="video-games-title">
  <header className="page-heading"><span className="eyebrow">JUGAR</span><h1 id="video-games-title">Videojuegos</h1><p>Una pausa interactiva para poner a prueba lo que recuerdas.</p></header>
  <article className="pm-game-card">
   <div className="pm-game-art" aria-hidden="true"><Gamepad2 size={38}/><span>III → VII</span><i>Xa</i></div>
   <div className="pm-game-copy"><span className="eyebrow">JUEGO 01</span><h2>Hemostasia</h2><p>Forma el coágulo paso a paso: enlaza los factores y sella la lesión.</p><button type="button" className="primary" onClick={onPlay}>Jugar <ArrowRight size={17} aria-hidden="true"/></button></div>
  </article>
 </section>;
}
