// La regla `pistola`: el tiro que sale guarda al primer compañero que toca. Con alguien guardado, donde el tiro choca aparece esa persona.
import { ANCHO_VISTA, PISTOLA } from '../constantes';
import { cx, toca } from '../geometria';
import { estira } from './camara';
import { cosas, enJuego, ocupado, paredEn } from './choques';
import { castiga } from './reglas';
import type { Mundo } from '../mundo';
import type { Caja, Disparo, Jugador } from '../tipos';

export const guardado = (w: Mundo, j: Jugador): Jugador | undefined => w.jugadores.find((q) => q.en === j.id);

/** Todos los que lleva, uno adentro del otro. */
export function cadena(w: Mundo, j: Jugador): Jugador[] {
  const va: Jugador[] = [];
  for (let q = guardado(w, j); q && !va.includes(q); q = guardado(w, q)) va.push(q);
  return va;
}

/** Un tiro por vez: hasta que choca o se va de cámara no sale otro. */
export function disparar(w: Mundo, j: Jugador): void {
  if (w.disparos.some((d) => d.de === j.id)) return;
  const { lado } = PISTOLA;
  w.disparos.push({ de: j.id, dir: j.dir, x: j.dir > 0 ? j.x + j.w - lado : j.x, y: j.y + Math.round((j.h - lado) / 2), w: lado, h: lado });
  if (castiga(w)) w.accionaron.push(j);
}

/** ¿Sigue a la vista? La cámara va al medio del grupo, sin salirse del mapa. */
function seVe(w: Mundo, d: Caja): boolean {
  const xs = w.jugadores.filter((j) => estira(w, j)).map(cx);
  if (d.x < 0 || d.x + d.w > w.ancho || !xs.length) return false;
  const medio = (Math.min(...xs) + Math.max(...xs)) / 2, borde = Math.max(0, Math.min(w.ancho - ANCHO_VISTA, medio - ANCHO_VISTA / 2));
  return d.x + d.w > borde && d.x < borde + ANCHO_VISTA;
}

/** Pone a quien estaba guardado contra lo que tocó el tiro, en el lugar libre más cercano. Si no entra, sigue guardado. */
function aparecer(w: Mundo, d: Disparo, q: Jugador): void {
  const x = d.dir > 0 ? d.x + d.w - q.w : d.x, y = d.y + Math.round((d.h - q.h) / 2);
  for (let i = 0; i <= 2 * q.h; i++) {
    const c = { x, y: y + (i % 2 ? -1 : 1) * Math.ceil(i / 2), w: q.w, h: q.h };
    if (ocupado(w, c, [q])) continue;
    Object.assign(q, { x: c.x, y: c.y, en: 0, dir: d.dir, vy: 0, salto: 0, buffer: 0, coyote: 0, envion: 0, inercia: 0, tiro: 0, restoX: 0, restoY: 0, piso: false });
    return;
  }
}

/** Si roza el borde de un hueco de media casilla, entra igual: embocarlo justo, saltando, pedía una puntería de dos cuadros. */
function encajar(w: Mundo, d: Disparo): void {
  const pared = (y: number) => paredEn(w, { x: d.x, y, w: d.w, h: d.h });
  if (!pared(d.y)) return;
  for (let k = 1; k <= PISTOLA.encaja; k++) for (const y of [d.y - k, d.y + k]) if (!pared(y) && pared(y - 8) && pared(y + 8)) { d.y = y; return; }
}

/** Avanza un píxel. Devuelve si sigue volando. */
function avanzar(w: Mundo, d: Disparo, j: Jugador): boolean {
  d.x += d.dir;
  if (!seVe(w, d)) return false;
  encajar(w, d);
  const lleva = guardado(w, j), q = w.presentes().find((p) => p !== j && toca(d, p));
  if (!q && !paredEn(w, d) && !cosas(w).some((c) => toca(d, c))) return true;
  d.x -= d.dir;
  if (lleva) aparecer(w, d, lleva);
  // Si era de los que llevan a otros, los sigue llevando.
  else if (q) Object.assign(q, { en: j.id, tiro: 0, envion: 0, inercia: 0, planea: false, andando: false });
  return false;
}

export function moverDisparos(w: Mundo): void {
  w.disparos = w.disparos.filter((d) => {
    const j = w.jugadores.find((q) => q.id === d.de);
    if (!j || !enJuego(j)) return false;
    for (let i = 0; i < PISTOLA.vel; i++) if (!avanzar(w, d, j)) return false;
    return true;
  });
}
