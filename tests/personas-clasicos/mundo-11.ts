// Las personas simuladas del "Mundo 11" de "Clásicos".
import { DER, Jugador, Mundo, SALTAR } from '../../game/src/sim/mundo';
import { Persona, sinPausa } from '../personas';
import { con, DelMundo, sabe } from './comun';

const lejos = (m: Mundo, j: Jugador, d: number) => !m.espinas.some((q) => q.x < j.x + j.w + d && q.x + q.w > j.x - d);
/** Con púas cerca, o sosteniendo a alguien, soltar todo un segundo reinicia: se distrae solo parada, lejos de ellas y sin nadie en el aire. */
const tranquila = (m: Mundo, j: Jugador) => j.piso && lejos(m, j, 20) && !m.aspirados.some((a) => a.j === j && a.m);
const atenta = (p: Persona): Persona => (m, j, i, bots) => {
  if (!tranquila(m, j)) sinPausa.set(j, m.tick);
  return p(m, j, i, bots);
};
/** Se frena un rato cada tanto. */
const duda = (id: string): Persona => (m, j, i, bots) => (m.tick % 260 < 50 && tranquila(m, j) ? 0 : sabe(id)(m, j, i, bots));
const CUIDAN: Record<string, (p: Persona) => Persona> = { 'clasico-11-2': atenta, 'clasico-11-3': atenta, 'clasico-11-4': atenta };
const formas = (id: string): Record<string, Persona> => {
  const cuida = CUIDAN[id] ?? ((p: Persona) => p), juega = sabe(id);
  return Object.fromEntries(Object.entries<Persona>({
    'toma los papeles enseguida': juega,
    'los toma tarde': con(id, 1),
    'piensa lento': duda(id),
    // Salta cada tanto mientras espera parada.
    'inquieta': (m, j, i, bots) => { const b = juega(m, j, i, bots); return !b && j.piso && m.tick % 150 < 10 && lejos(m, j, 50) ? SALTAR : b; },
    // Camina un poco para adelante mientras espera.
    'se adelanta': (m, j, i, bots) => { const b = juega(m, j, i, bots); return !b && j.piso && m.tick % 200 < 8 && lejos(m, j, 50) ? DER : b; },
  }).map(([como, p]) => [como, cuida(p)]));
};
export const MUNDO_11: DelMundo = {
  deciden: Object.fromEntries([1, 2, 3, 4].map((n) => [`clasico-11-${n}`, formas(`clasico-11-${n}`)])), esperan: [], cuidan: CUIDAN,
};
