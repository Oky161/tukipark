// Personas simuladas del mundo 10 de "Clásicos".
import { DelMundo, sabe } from './comun';
import { DER, IZQ, Jugador, Mundo, SALTAR, T } from '../../game/src/sim/mundo';
import { Persona, sinPausa } from '../personas';

/** En 10-1, donde cada distracción cae a las púas y obliga a empezar de nuevo. */
const entreCubos = (m: Mundo, j: Jugador) => m.cubos.some((c) => c.cae) && j.x > 79 * T && j.x < 86 * T;
/** Piensa lento: juega un rato y mira otro. */
const duda = (id: string): Persona => (m, j, i, bots) => (m.tick % 300 < 100 && !m.abierto && j.piso && !entreCubos(m, j) ? 0 : sabe(id)(m, j, i, bots));
/** Salta con la figura que no es una de cada tantas: se vienen todos abajo. */
const seApura = (id: string): Persona => (m, j, i, bots) => sabe(id)(m, j, i, bots) | (m.tanda.corre && m.tick % 1500 < 20 ? SALTAR : 0);
/** Se para en la punta del primer ascensor, aunque ya haya alguien, y no se mueve de ahí: el que estaba tiene que irse a otro. */
const eligeElPrimero = (id: string): Persona => (m, j, i, bots) => {
  const a = [...m.ascensores].sort((p, q) => p.x - q.x)[0], c = a.cartel!, x = a.x + 1;
  if (j.x < 45 * T || m.tanda.piso >= c.pisos.length) return sabe(id)(m, j, i, bots);
  if (j.y + j.h <= a.y && Math.abs(j.x - x) <= 2) return j.piso && m.tanda.corre && !m.tanda.cae && c.listos <= m.tanda.piso && c.figura === 1 && (c.t - 1) % 26 < 12 ? SALTAR : 0;
  return (j.x < x ? DER : IZQ) | (j.piso && j.y + j.h > a.y && m.tick % 3 ? SALTAR : 0);
};
/** Cada tanto camina para el lado equivocado, hasta que está la lámpara. */
const distraida = (id: string): Persona => (m, j, i, bots) =>
  (m.farol.de < 0 && m.tick % 600 < 60 ? (m.tick % 1200 < 60 ? IZQ : DER) : sabe(id)(m, j, i, bots));
/** Cada tanto salta porque sí. */
const salta = (id: string): Persona => (m, j, i, bots) => sabe(id)(m, j, i, bots) | (m.farol.de < 0 && m.tick % 200 === 0 ? SALTAR : 0);

/** Entre los cubos no suelta todo. */
const cruzaAtenta = (p: Persona): Persona => (m, j, i, bots) => {
  if (entreCubos(m, j)) sinPausa.set(j, m.tick);
  return p(m, j, i, bots);
};

const de = (id: string, otra: Record<string, Persona>) => ({ 'sabe jugar': sabe(id), 'piensa lento': duda(id), ...otra });

export const MUNDO_10: DelMundo = {
  deciden: {
    'clasico-10-1': de('clasico-10-1', { 'salta de más': salta('clasico-10-1') }),
    'clasico-10-2': de('clasico-10-2', { 'se apura': seApura('clasico-10-2'), 'elige el primero': eligeElPrimero('clasico-10-2') }),
    'clasico-10-3': de('clasico-10-3', { 'se distrae': distraida('clasico-10-3') }),
    'clasico-10-4': de('clasico-10-4', { 'se distrae': distraida('clasico-10-4') }),
  },
  esperan: ['clasico-10-2', 'clasico-10-4'],
  cuidan: { 'clasico-10-1': cruzaAtenta },
};
