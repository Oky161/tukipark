// La regla `aspira`: mientras se mantiene Acción, lo primero que hay adelante viene y queda en el aire, pegado a quien aspira.
import { ASPIRA, T } from '../constantes';
import { solapeX, toca } from '../geometria';
import { ACCION, DER, IZQ } from '../teclas';
import { cosas, libre, paredEn } from './choques';
import { correrDibujo } from './dibujo';
import { moverX, moverY, pila } from './movimiento';
import type { Mundo } from '../mundo';
import type { Aspirado, Bloque, Caja, Jugador } from '../tipos';

type Presa = Jugador | Bloque;
const hueco = (j: Caja, m: Caja, dir: number): number => (dir > 0 ? m.x - j.x - j.w : j.x - m.x - m.w);

/** ¿Hay algo macizo entre los dos? Mira a la altura del medio de quien aspira. */
function tapado(w: Mundo, j: Jugador, m: Caja): boolean {
  const lejos = hueco(j, m, j.dir), c = { x: j.dir > 0 ? j.x + j.w : j.x - lejos, y: j.y + j.h / 2 - 1, w: lejos, h: 2 };
  return lejos > 0 && (paredEn(w, c) || cosas(w).some((o) => o !== m && toca(c, o)));
}

/** Lo que tiene adelante: compañeros, y cajas que mueve uno solo. */
function presa(w: Mundo, j: Jugador): Presa | undefined {
  const lejos = (m: Caja) => hueco(j, m, j.dir);
  return [...w.presentes(), ...w.bloques.filter((b) => b.pide <= 1 && !b.cayendo && (!b.de || b.de === j.id))]
    .filter((m) => m !== j && lejos(m) >= 0 && lejos(m) <= w.reglas.aspira! * T && Math.min(j.y + j.h, m.y + m.h) - Math.max(j.y, m.y) >= ASPIRA.roza)
    .sort((a, b) => lejos(a) - lejos(b)).find((m) => !tapado(w, j, m));
}

/** Quién lo sostiene de verdad: dos en el aire no se sostienen entre ellos, ni nadie parado en lo mismo que aspira. */
function sostienen(w: Mundo): Set<Presa> {
  const flotan = w.aspirados.filter((a) => a.m && libre(w, a.m, 0, 1)).map((a) => a.m!), quedan = new Set<Presa>();
  const firme = (j: Jugador, vistos: Jugador[]): boolean => {
    if (flotan.some((m) => m !== j && pila(w, m).includes(j))) return false;
    const suyos = w.aspirados.filter((a) => a.m === j);
    if (!suyos.length || !libre(w, j, 0, 1)) return true;
    return suyos.some((a) => !vistos.includes(a.j) && firme(a.j, [...vistos, j]));
  };
  for (const a of w.aspirados) if (a.m && firme(a.j, [])) quedan.add(a.m);
  return quedan;
}

/** Lo acerca hasta pegarlo, con los pies a la altura de los de quien aspira. */
function traer(w: Mundo, a: Aspirado): void {
  const { j, m } = a, va = w.teclas(j) & (DER | IZQ), empuja = va === (j.dir > 0 ? DER : IZQ);
  let falta = hueco(j, m!, j.dir);
  // Caminando hacia adelante lo lleva por delante.
  if (!falta && empuja && !(m!.tipo === 'jugador' && w.teclas(m!) & va)) { moverX(w, m!, j.dir); falta = 0; a.rx = 0; } else a.rx = falta ? a.rx + ASPIRA.vel : 0;
  for (; a.rx >= 1; a.rx--) if (!falta || !moverX(w, m!, -j.dir)) { a.rx = 0; break; } else falta--;
  let sube = j.y + j.h - m!.y - m!.h;
  a.ry = sube ? a.ry + ASPIRA.vel : 0;
  for (; a.ry >= 1; a.ry--) if (!sube || !moverY(w, m!, Math.sign(sube))) { a.ry = 0; break; } else sube -= Math.sign(sube);
  if (falta && a.rx && libre(w, m!, -j.dir, 0)) correrDibujo(w, m!, -j.dir * a.rx, 0);
}

export const aspira = (w: Mundo, j: Jugador): boolean => w.aspirados.some((a) => a.j === j && !!a.m);
export const enElAire = (w: Mundo, m: unknown): boolean => w.sostenidos.has(m as Presa);

export function aspirar(w: Mundo): void {
  if (!w.reglas.aspira) return;
  const antes = w.aspirados;
  w.aspirados = w.presentes().filter((j) => w.teclas(j) & ACCION).map((j) => {
    const a = antes.find((q) => q.j === j) ?? { j, m: null, rx: 0, ry: 0 }, { m } = a;
    // Lo que ya tiene no lo suelta aunque suba o baje: solo si se aleja, queda arriba o abajo, o algo se mete en el medio.
    const sigue = m && (m.tipo === 'jugador' ? w.presentes().includes(m) : w.bloques.includes(m)) && solapeX(j, m) <= 0
      && hueco(j, m, j.dir) >= 0 && hueco(j, m, j.dir) <= w.reglas.aspira! * T && Math.abs(j.y + j.h - m.y - m.h) <= ASPIRA.suelta;
    return sigue ? a : { j, m: presa(w, j) ?? null, rx: 0, ry: 0 };
  });
  w.sostenidos = sostienen(w);
  for (const a of w.aspirados) if (a.m && w.sostenidos.has(a.m)) {
    traer(w, a);
    a.m.vy = 0; a.m.restoY = 0;
    if (a.m.tipo === 'jugador') Object.assign(a.m, { salto: 0, envion: 0, inercia: 0, piso: !libre(w, a.m, 0, 1) });
    else Object.assign(a.m, { envion: 0, cae: false });
  }
}
/** Hasta dónde llega el aire de cada uno, para dibujarlo. */
export const soplos = (w: Mundo): { de: number; largo: number; trae: boolean }[] => w.aspirados.map(({ j, m }) => ({ de: j.id, largo: m ? Math.max(0, hueco(j, m, j.dir)) : w.reglas.aspira! * T, trae: !!m }));
