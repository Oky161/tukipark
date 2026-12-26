// Las personas simuladas del "Mundo 12" de "Clásicos".
import { BAJAR, DER, SALTAR, T } from '../../game/src/sim/mundo';
import { montar, pasar } from '../../game/src/bots/andar';
import { Persona, sinPausa } from '../personas';
import { con, DelMundo, encima, pies, sabe } from './comun';

/** A 7 casillas por segundo, soltar todo un segundo es chocar: en 12-3 nadie se distrae. */
const alerta = (p: Persona): Persona => (m, j, i, bots) => { sinPausa.set(j, m.tick); return p(m, j, i, bots); };
/** Los bordes de 12-4 con púas abajo. */
const BORDES = [17, 33, 70, 72, 74].map((c) => c * T);
/** En 12-4 se distrae en cualquier lado menos en pleno salto, al borde de las púas, entre los gomosos o al lado del botón prohibido: ahí soltar todo reinicia. */
const atenta = (p: Persona): Persona => (m, j, i, bots) => {
  if (!j.piso || (j.x > 59 * T && j.x < 70 * T) || BORDES.some((x) => j.x > x - 20 && j.x < x + 4) || m.prohibidos.some((b) => Math.abs(b.x - j.x) < 30)) sinPausa.set(j, m.tick);
  return p(m, j, i, bots);
};
/** En 12-2, del resorte en adelante: en el aire, o apilados contra el viento, soltar todo es caerse. */
const aferrada = (p: Persona): Persona => (m, j, i, bots) => {
  if (j.x > m.resortes[0].x - 14 && !m.puentes[0].firme) sinPausa.set(j, m.tick);
  return p(m, j, i, bots);
};
const CUIDAN: Record<string, (p: Persona) => Persona> = { 'clasico-12-2': aferrada, 'clasico-12-3': alerta, 'clasico-12-4': atenta };
const tapado = sabe('clasico-12-1'), ventoso = sabe('clasico-12-2'), nave = sabe('clasico-12-3'), paseo = sabe('clasico-12-4');
const cuidadas = (id: string, formas: Record<string, Persona>) => Object.fromEntries(Object.entries(formas).map(([como, p]) => [como, CUIDAN[id](p)]));

const deciden: DelMundo['deciden'] = {
  'clasico-12-1': {
    'toma los papeles enseguida': tapado,
    'los toma tarde': con('clasico-12-1', 1),
  },
  'clasico-12-2': cuidadas('clasico-12-2', {
    'toma los papeles enseguida': ventoso,
    'los toma tarde': con('clasico-12-2', 1),
    // Sube al ascensor y, si no quedó solo arriba, deja que la lámpara la agarre otro.
    'deja la lámpara': (m, j, i, bots) => { const b = ventoso(m, j, i, bots), a = m.ascensores[0]; return m.farol.de < 0 && j.piso && a.y === a.tope && m.jugadores.some((q) => q !== j && q.y <= j.y) ? b & ~SALTAR : b; },
  }),
  'clasico-12-3': cuidadas('clasico-12-3', {
    'sigue la fila': nave,
    // Se mueve un poco de más en los huecos, sin pasarse.
    'se mueve de más': (m, j, i, bots) => { const b = nave(m, j, i, bots); return b || m.tick % 90 > 12 ? b : m.tick % 180 > 90 ? SALTAR : BAJAR; },
    // No va por la lámpara: que la busquen los bots.
    'deja la lámpara': (m, j, i, bots) => { const b = nave(m, j, i, bots); return m.farol.de < 0 && j.x > 90 * T && j.x < 96 * T && j.y < m.cuna.y + 24 ? b & ~SALTAR | BAJAR : b; },
  }),
  'clasico-12-4': cuidadas('clasico-12-4', {
    'toma los papeles enseguida': paseo,
    'los toma tarde': con('clasico-12-4', 1),
    // Se para en el borde del pozo hasta que alguien le salta de la cabeza.
    'hace de escalón': (m, j, i, bots) => (pies(j) === 8 * T && j.x > 30 * T && j.x < 34 * T && !m.botones[0].activo ? pasar(m, j, 32 * T + 6) : paseo(m, j, i, bots)),
    // Quiere cruzar primero: se sube al que se pare en el borde.
    'cruza primero': (m, j, i, bots) => {
      if (m.botones[0].activo || j.x < 29 * T || j.x > 33 * T || !j.piso) return paseo(m, j, i, bots);
      const pie = m.jugadores.find((q) => q !== j && !q.muerto && q.piso && pies(q) === 8 * T && q.x > 32 * T);
      return pie && !encima(j, pie) ? montar(m, j, pie) : pie ? paseo(m, j, i, bots) : pies(j) === 8 * T ? pasar(m, j, 31 * T - 6) : paseo(m, j, i, bots);
    },
    // Cuando sube, sigue de largo: no agarra la lámpara a propósito y no espera a nadie.
    'corre adelante': (m, j, i, bots) => (j.piso && m.tick % 200 < 12 && j.x > 47 * T && j.x < 68 * T ? DER : paseo(m, j, i, bots)),
  }),
};
export const MUNDO_12: DelMundo = { deciden, esperan: [], cuidan: CUIDAN };
