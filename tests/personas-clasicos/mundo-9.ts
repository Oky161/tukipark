// Personas simuladas del mundo 9 de "Clásicos".
import { DelMundo, sabe } from './comun';
import { DER, IZQ, SALTAR } from '../../game/src/sim/mundo';
import type { Persona } from '../personas';

/** Piensa lento: juega un rato y mira otro. */
const duda = (id: string): Persona => (m, j, i, bots) => (m.tick % 300 < 100 && !m.abierto ? 0 : sabe(id)(m, j, i, bots));
/** Se olvida de saltar una de cada tres pelotas: le revienta encima. */
const seCome = (id: string): Persona => (m, j, i, bots) => {
  const t = sabe(id)(m, j, i, bots);
  return m.jarron?.golpes && Math.floor(m.tick / 180) % 3 === 0 ? t & ~SALTAR : t;
};
/** Cada tanto camina para el lado equivocado, hasta que está la lámpara. */
const distraida = (id: string): Persona => (m, j, i, bots) =>
  (m.farol.de < 0 && m.tick % 600 < 60 ? (m.tick % 1200 < 60 ? IZQ : DER) : sabe(id)(m, j, i, bots));
/** Cada tanto salta porque sí. */
const salta = (id: string): Persona => (m, j, i, bots) => sabe(id)(m, j, i, bots) | (m.farol.de < 0 && m.tick % 200 === 0 ? SALTAR : 0);

const de = (id: string, otra: Record<string, Persona>) => ({ 'sabe jugar': sabe(id), 'piensa lento': duda(id), ...otra });

export const MUNDO_9: DelMundo = {
  deciden: {
    'clasico-9-1': de('clasico-9-1', { 'se come alguna': seCome('clasico-9-1') }),
    'clasico-9-2': de('clasico-9-2', { 'se va del plato': distraida('clasico-9-2') }),
    'clasico-9-3': de('clasico-9-3', { 'salta de más': salta('clasico-9-3') }),
    'clasico-9-4': de('clasico-9-4', { 'se distrae': distraida('clasico-9-4') }),
  },
  // En 9-1 hay que dejar pasar la pelota quieto o saltando, y en 9-3 la primera la larga la persona.
  esperan: ['clasico-9-1', 'clasico-9-3'],
};
