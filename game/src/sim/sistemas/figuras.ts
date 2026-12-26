// Ascensores con cartel: suben de a un piso, saltando cuando el cartel propio muestra la flecha. Con otra figura se caen todos.
import { T } from '../constantes';
import { solapeX } from '../geometria';
import { enJuego, libre } from './choques';
import { moverY, subir } from './movimiento';
import type { Mundo } from '../mundo';
import type { Ascensor, Cartel, Jugador, NombreFigura } from '../tipos';

/** El número de cada figura en la foto; 0 es la raya. */
export const FIGURAS: Record<NombreFigura, number> = { flecha: 1, triangulo: 2, cruz: 3 };
const FLECHA = FIGURAS.flecha;
/** Pasos que dura cada figura. */
export const DURA_FIGURA = 26;
/** Pasos de más que vale la flecha después de cambiar: es lo que tarda en llegar el salto de quien juega lejos. */
const DE_GRACIA = 6;
/** Pasos con la raya puesta una vez que están todos, para prepararse. */
const PAUSA = 45;
/** Pasos que puede faltar alguien antes de que se caigan. */
const SIN_NADIE = 30;

type ConCartel = Ascensor & { cartel: Cartel };
const altura = (a: ConCartel, piso: number) => Math.round(a.base + (a.tope - a.base) * piso / a.cartel.pisos.length);
/** ¿Está arriba del ascensor, parado o saltando? */
const esta = (a: Ascensor, j: Jugador) => enJuego(j) && j.x + j.w / 2 >= a.x && j.x + j.w / 2 < a.x + a.w && j.y + j.h <= a.y && a.y - j.y - j.h < 4 * T;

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
  const { tanda } = w, pisos = todos[0].cartel.pisos.length;
  for (const a of todos) {
    a.hay = w.jugadores.filter((j) => esta(a, j)).length;
    a.cartel.solo = a.hay ? 0 : a.cartel.solo + 1;
  }
  if (tanda.piso < pisos) {
    if (!tanda.cae && todos.some((a) => a.cartel.solo > SIN_NADIE) && todos.some((a) => a.y < a.base)) tanda.cae = true;
    if (tanda.cae) caer(w, todos);
    else if (!tanda.corre) {
      // Se largan todos juntos, cuando están los que faltaban.
      tanda.espera = todos.every((a) => a.hay) ? tanda.espera + 1 : 0;
      if (tanda.espera >= PAUSA) Object.assign(tanda, { corre: true, espera: 0 });
    } else jugar(w, todos);
  }
  for (const a of todos) a.cartel.sobre = w.jugadores.filter((j) => enJuego(j) && j.y + j.h === a.y && solapeX(j, a) > 0).map((j) => j.id);
}

function jugar(w: Mundo, todos: ConCartel[]): void {
  const { tanda } = w;
  for (const a of todos) {
    const c = a.cartel;
    if (c.listos > tanda.piso) {
      if (a.y > altura(a, c.listos)) subir(w, a);
      else c.figura = 0;
      continue;
    }
    // El salto se nota recién en el paso siguiente: vale la figura que estaba a la vista.
    if (c.figura && w.jugadores.some((j) => c.sobre.includes(j.id) && !j.piso && j.vy < 0)) {
      if (c.figura !== FLECHA && !(c.antes === FLECHA && (c.t - 1) % DURA_FIGURA <= DE_GRACIA)) { tanda.cae = true; return; }
      Object.assign(c, { figura: FLECHA, listos: c.listos + 1 });
      continue;
    }
    // Sin nadie arriba, el del suelo vuelve a esperar.
    if (c.solo > SIN_NADIE) { reiniciar(w, todos); return; }
    mostrar(w, c, tanda.piso);
  }
  if (!todos.every((a) => a.cartel.listos > tanda.piso && a.y === altura(a, a.cartel.listos))) return;
  Object.assign(tanda, { piso: tanda.piso + 1, corre: false });
  for (const a of todos) Object.assign(a.cartel, { figura: 0, antes: 0, t: 0 });
}

/** Hasta abajo, y con el cartel que tenían: así se ve quién falló. */
function caer(w: Mundo, todos: ConCartel[]): void {
  for (const a of todos) for (let i = 0; i < 2 && a.y < a.base && libre(w, a, 0, 1); i++) moverY(w, a, 1);
  if (todos.every((a) => a.y === a.base)) reiniciar(w, todos);
}
function reiniciar(w: Mundo, todos: ConCartel[]): void {
  Object.assign(w.tanda, { piso: 0, corre: false, cae: false, espera: 0 });
  for (const a of todos) Object.assign(a.cartel, { figura: 0, antes: 0, t: 0, listos: 0 });
}
