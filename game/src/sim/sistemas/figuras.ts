// Ascensores con cartel: arriba de cada uno va una caja que cambia de figura. Suben de a un piso, golpeándola con la cabeza cuando muestra la flecha. Con otra figura se caen todos.
import { T } from '../constantes';
import { toca } from '../geometria';
import { enJuego, libre } from './choques';
import { moverY, subir } from './movimiento';
import type { Mundo } from '../mundo';
import type { Ascensor, Caja, Cartel, Jugador, NombreFigura } from '../tipos';

/** El número de cada figura en la foto; 0 es la raya. */
export const FIGURAS: Record<NombreFigura, number> = { flecha: 1, triangulo: 2, cruz: 3 };
const FLECHA = FIGURAS.flecha;
/** Pasos que dura cada figura. */
export const DURA_FIGURA = 26;
/** Pasos de más que vale la flecha después de cambiar: es lo que tarda en llegar el salto de quien juega lejos. */
const DE_GRACIA = 6;
/** Pasos que puede faltar alguien antes de que se caigan. */
const SIN_NADIE = 30;
/** Pasos que dura el saltito de la caja golpeada. */
export const PUM = 10;

type ConCartel = Ascensor & { cartel: Cartel };
const altura = (a: ConCartel, piso: number) => Math.round(a.base + (a.tope - a.base) * piso / a.cartel.pisos.length);
/** ¿Está arriba del ascensor, parado o saltando? */
const esta = (a: Ascensor, j: Jugador) => enJuego(j) && j.x + j.w / 2 >= a.x && j.x + j.w / 2 < a.x + a.w && j.y + j.h <= a.y && a.y - j.y - j.h < 4 * T;
/** Cuelga dos casillas arriba del piso: se llega saltando. */
export const cajaDe = (a: Caja): Caja => ({ x: a.x + a.w / 2 - 9, y: a.y - 50, w: 18, h: 18 });

/** Quien salta contra una caja la golpea. */
export function golpearCartel(w: Mundo, j: Jugador): void {
  const a = w.ascensores.find((q) => q.cartel && toca({ x: j.x, y: j.y - 1, w: j.w, h: j.h }, cajaDe(q)));
  if (a) Object.assign(a.cartel!, { golpe: true, pum: PUM });
}

function mostrar(w: Mundo, c: Cartel, piso: number): void {
  const pasan = c.pisos[piso], turno = Math.floor(c.t / DURA_FIGURA);
  if (c.t++ % DURA_FIGURA) return;
  c.antes = c.figura;
  if (pasan !== 'azar') { c.figura = FIGURAS[pasan[turno % pasan.length]]; return; }
  // Al azar, pero nunca dos veces seguidas la misma: no se notaría el cambio.
  const otras = [1, 2, 3].filter((q) => q !== c.figura);
  c.figura = otras[Math.floor(w.sorteo() * otras.length)];
}

export function pasarFiguras(w: Mundo): void {
  const todos = w.ascensores.filter((a): a is ConCartel => !!a.cartel);
  if (!todos.length) return;
  const { tanda } = w;
  for (const a of todos) {
    a.hay = w.jugadores.filter((j) => esta(a, j)).length;
    a.cartel.solo = a.hay ? 0 : a.cartel.solo + 1;
    if (a.cartel.pum) a.cartel.pum--;
  }
  if (tanda.piso < todos[0].cartel.pisos.length) {
    // Si alguien se baja a mitad de camino, vuelven a empezar.
    if (todos.some((a) => a.cartel.solo > SIN_NADIE) && todos.some((a) => a.y < a.base)) tanda.cae = true;
    if (tanda.cae) caer(w, todos); else jugar(w, todos);
  } else {
    // Arriba y sin lámpara: si se bajaron todos, vuelven para poder intentarlo de nuevo.
    if (w.farol.de < 0 && todos.every((a) => a.cartel.solo > SIN_NADIE)) tanda.cae = true;
    if (tanda.cae) caer(w, todos);
  }
  for (const a of todos) a.cartel.golpe = false;
}

function jugar(w: Mundo, todos: ConCartel[]): void {
  const { tanda } = w;
  for (const a of todos) {
    const c = a.cartel;
    if (c.listos > tanda.piso) {
      if (a.y > altura(a, c.listos)) subir(w, a); else c.figura = 0;
      continue;
    }
    if (c.golpe) {
      if (c.figura !== FLECHA && !(c.antes === FLECHA && (c.t - 1) % DURA_FIGURA <= DE_GRACIA)) { tanda.cae = true; return; }
      Object.assign(c, { figura: FLECHA, listos: c.listos + 1 });
      continue;
    }
    mostrar(w, c, tanda.piso);
  }
  if (!todos.every((a) => a.cartel.listos > tanda.piso && a.y === altura(a, a.cartel.listos))) return;
  tanda.piso++;
  if (tanda.piso < todos[0].cartel.pisos.length) for (const a of todos) Object.assign(a.cartel, { antes: 0, t: 0 });
}

/** Hasta abajo, y con el cartel que tenían: así se ve quién falló. */
function caer(w: Mundo, todos: ConCartel[]): void {
  for (const a of todos) for (let i = 0; i < 2 && a.y < a.base && libre(w, a, 0, 1); i++) moverY(w, a, 1);
  if (!todos.every((a) => a.y === a.base)) return;
  Object.assign(w.tanda, { piso: 0, cae: false });
  for (const a of todos) Object.assign(a.cartel, { figura: 0, antes: 0, t: 0, listos: 0 });
}
