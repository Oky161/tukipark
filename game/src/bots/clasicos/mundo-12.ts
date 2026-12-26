// "Clásicos", mundo 12: la solución de cada nivel.
import type { Jugador, Mundo } from '../../sim/mundo';
import { ANCHO_VISTA } from '../../sim/constantes';
import { toca } from '../../sim/geometria';
import { cazar, hacia, montar, pasar, pulso } from '../andar';
import { BAJAR, DER, IZQ, SALTAR, T } from '../equipo';
import { alFinal, andar, encimaDe, enFila, Hace, pies, quieto, toma, vivos } from './comun';
import { LUGAR, tramosDe } from './mundo-4';

// ---------- 12-3: las naves, a toda velocidad ----------
/** Lo libre de rojo en cada columna, de arriba abajo. En este nivel cada pared tiene una sola abertura. */
const aberturas = new WeakMap<Mundo, [number, number][]>();
function aberturasDe(m: Mundo): [number, number][] {
  let van = aberturas.get(m);
  if (!van) {
    van = Array.from({ length: Math.ceil(m.ancho / T) }, (_, c) => {
      const libres = m.nivel.mapa.map((f, y) => (f[c] === '+' ? -1 : y)).filter((y) => y >= 0);
      return [libres[0] * T, (libres[libres.length - 1] + 1) * T] as [number, number];
    });
    aberturas.set(m, van);
  }
  return van;
}
/** Dónde vuela en la pantalla: donde está, separado del de adelante y del de atrás. A esta velocidad no hay tiempo de cruzarse, así que nadie cambia de orden. */
function sitio(m: Mundo, j: Jugador): number {
  const fila = vivos(m).sort((p, q) => p.x - q.x || p.id - q.id), k = fila.indexOf(j), cam = m.camara();
  const atras = k ? j.x - fila[k - 1].x : 999, adelante = k < fila.length - 1 ? fila[k + 1].x - j.x : 999;
  const x = atras < LUGAR - 2 && adelante > atras + 1 ? j.x + 8 : adelante < LUGAR - 2 && atras > adelante + 1 ? j.x - 8 : j.x;
  return cam + Math.max(LUGAR, Math.min(ANCHO_VISTA - 60, x - cam));
}
/** "A toda nave": cada uno conserva su lugar en la pantalla y, apenas sale de un túnel, ya va a la altura del que sigue. */
const nave: Hace = (m, j, r) => {
  const tuneles = tramosDe(m), van = vivos(m), cam = m.camara(), quietoTodo = cam >= m.ancho - ANCHO_VISTA, huecos = aberturasDe(m), puerta = m.portal, luz = van.find((q) => q.id === m.farol.de);
  const col = (x: number) => huecos[Math.max(0, Math.min(huecos.length - 1, Math.floor(x / T)))];
  /** ¿Entra a esa altura entre dos x? */
  const entra = (x0: number, x1: number, y: number) => { for (let x = x0; x < x1 + T; x += T) { const [a, b] = col(Math.min(x, x1)); if (y < a + 1 || y + j.h > b - 1) return false; } return true; };
  /** El medio de lo que tienen en común la abertura de ahora y las que siguen, hasta la primera que ya no coincide. */
  const altura = (libre: number) => {
    // Desde la salida ya se acomoda para el primer túnel.
    let a = 0, b = m.alto, angosto = false;
    const hasta = j.x < tuneles[0][0] ? tuneles[0][0] + T : j.x + 15 * T;
    for (let x = j.x - 2; x < hasta; x += T / 2) {
      const [p, q] = col(x);
      if (Math.min(b, q) - Math.max(a, p) < j.h + 6) break;
      a = Math.max(a, p); b = Math.min(b, q); angosto ||= p > 0;
    }
    return angosto ? (a + b - j.h) / 2 : libre;
  };
  const vuela = (x: number, y: number, margen = 3) => {
    const sy = Math.abs(y - j.y) <= 1.5 ? 0 : Math.sign(y - j.y), dy = sy && entra(j.x - 2, j.x + j.w + 2, j.y + sy * 2) ? sy : 0;
    let dx = Math.abs(x - j.x) <= margen ? 0 : Math.sign(x - j.x);
    // En diagonal sube y baja más despacio: primero la altura.
    if (Math.abs(y - j.y) > 8 && !quietoTodo) dx = Math.min(0, dx) && x < j.x - 30 ? -1 : 0;
    if (!entra(j.x, j.x + j.w + (dx > 0 ? 8 : 5), j.y)) dx = -1;
    if (dx < 0 && !entra(j.x - 4, j.x + j.w, j.y)) dx = 0;
    return (dx > 0 ? DER : dx < 0 ? IZQ : 0) | (dy > 0 ? BAJAR : dy < 0 ? SALTAR : 0);
  };
  const ultimo = tuneles[tuneles.length - 1][1];
  // La lámpara la busca el último que todavía llega: así los de adelante, y la persona, la pueden tomar antes.
  if (m.farol.de < 0 && m.cuna.x > cam) {
    const antes = Math.max(...tuneles.map(([, b]) => b).filter((b) => b < m.cuna.x)), llegan = van.filter((q) => q.x > antes - 2 && q.x < m.cuna.x + 10).sort((p, q) => p.x - q.x || p.id - q.id);
    if (llegan.includes(j) && toma(m, { ...r, espera: 0 }, 'lampara', llegan) === j.id) return vuela(j.x, m.cuna.y);
  }
  if (j.x < ultimo) return quietoTodo ? vuela(j.x + 60, altura(j.y)) : vuela(sitio(m, j), altura(j.y));
  if (m.abierto) return toca({ ...j, y: j.y - 2 }, { ...puerta, y: puerta.y + 2 }) && toca(j, puerta) ? pulso(m, SALTAR) : vuela(puerta.x + 2, puerta.y + 9, 1);
  if (j === luz) return vuela(puerta.x + 2, puerta.y + 9, 1);
  // Esperan alrededor de la puerta, sin taparla.
  const k = van.filter((q) => q !== luz).indexOf(j);
  return vuela(puerta.x + 2 - 34 + (k % 4) * 22, puerta.y + (k < 4 ? -30 : 40));
};

// ---------- 12-4: el último paseo ----------
const BORDE = 33 * T, BAJO = 37 * T, RESORTE = 44 * T, ALTO = 46 * T, FIN = 76 * T, PISO = 11 * T, ESCALON = 8 * T, NO = 82 * T;
/** Los saltos con púas abajo: desde qué x se sale y dónde se cae. */
const SALTOS: [number, number][] = [[17 * T - 4, 19 * T + 3], [70 * T - 4, 71 * T + 2], [72 * T - 5, 73 * T + 2], [74 * T - 4, FIN + 3]];
/** Los que esperan la lámpara, a los costados de la puerta y sin taparla. */
const PUESTOS = [50, 36, 22, -18, -32, -46, -60];
const puestos = new WeakMap<Mundo, Map<number, number>>();
/** Dónde va a caer quien está en el aire. */
const cae = new WeakMap<Jugador, number>();
/** Corre por la cabeza del otro y salta apenas la deja atrás, que es de donde más lejos llega: desde qué x. */
const corren = new WeakMap<Jugador, number>();
const paseo: Hace = (m, j, r) => {
  const van = vivos(m), u = m.puentes[0], puerta = m.portal.x + 2, luz = van.find((q) => q.id === m.farol.de);
  const alto = (tecla: number) => tecla | (!j.piso && j.vy < 0 ? SALTAR : 0);
  if (j.piso) cae.delete(j); else if (cae.has(j)) return alto(hacia(j, cae.get(j)!));
  if (corren.has(j)) {
    if (j.x < corren.get(j)!) return DER;
    corren.delete(j); cae.set(j, BAJO + 6);
    return DER | SALTAR;
  }
  /** Sale solo con el lugar de caída libre: en el aire se chocarían. */
  const saltar = (de: number, a: number) => {
    if (j.x < de) { const cerca = van.some((q) => q !== j && q.x > j.x && q.x - j.x < 18 && Math.abs(q.y - j.y) < 12); return cerca ? 0 : DER; }
    if (van.some((q) => q !== j && (cae.get(q) === a || (q.x > de + 12 && q.x < a + 16 && pies(q) <= pies(j) + 4)))) return 0;
    cae.set(j, a);
    return DER | SALTAR;
  };
  if (j.x < SALTOS[0][1] - 12) return saltar(...SALTOS[0]);
  if (j.x < BAJO - 10 && pies(j) <= PISO) {
    // Ya bajó a la tabla.
    if (j.x >= BORDE - 2 && pies(j) > ESCALON) return DER;
    if (pies(j) > ESCALON || j.x < 30 * T) return pasar(m, j, 31 * T);
    // Con la tabla puesta se baja caminando.
    if (u.largo >= u.w) return DER;
    if (van.some((q) => q.x > BAJO - 10)) return 0;
    const enPie = (q: Jugador) => q.piso && pies(q) === ESCALON && Math.abs(q.x - BORDE + 3) < 7, pie = van.find((q) => enPie(q) && quieto(m, q) > 10);
    const cola = van.filter((q) => q.x > 24 * T && q.x < BAJO).sort((p, q) => q.x - p.x || p.id - q.id);
    if (cola.length < van.length && !cola.some((q) => q !== j)) return andar(m, j, BORDE - 20, 3);
    const arriba = pie && van.find((q) => q !== pie && q.piso && encimaDe(q, pie));
    if (arriba === j) { corren.set(j, pie!.x + 15); return DER; }
    if (pie === j) return hacia(j, BORDE - 3);
    if (!pie) return toma(m, r, 'pie', cola) === j.id ? hacia(j, BORDE - 3) : enFila(m, j, BORDE - 40);
    return !arriba && toma(m, r, 'arriba', cola.filter((q) => q !== pie)) === j.id ? montar(m, j, pie) : enFila(m, j, BORDE - 40);
  }
  if (j.x < ALTO - 8 && (pies(j) > ESCALON || !j.piso)) {
    // Ya lo tiró el resorte.
    if (!j.piso && pies(j) < PISO - 20 && j.x > RESORTE - 14) return hacia(j, ALTO + 8);
    const libre = !van.some((q) => q !== j && q.x > RESORTE - 10 && q.x < ALTO + 24) && !m.bichos.some((b) => b.x < ALTO + 5 * T);
    const primero = [...van].filter((q) => q.x >= BAJO - 10 && q.x < ALTO - 8).sort((p, q) => q.x - p.x || p.id - q.id)[0] === j;
    return primero && (libre || !m.botones[0].activo && j.x < RESORTE - 16) ? DER : enFila(m, j, RESORTE - 20);
  }
  if (j.x < FIN - 8 && pies(j) <= ESCALON + 2) {
    // Nadie la agarró al subir: uno vuelve al resorte.
    if (m.farol.de < 0 && j.x < 70 * T && van.every((q) => q.x > ALTO - 8) && toma(m, r, 'lampara', [...van].sort((p, q) => p.x - q.x || p.id - q.id)) === j.id) return IZQ;
    if (m.bichos.length) {
      const sigue = [...van].filter((q) => q.x >= ALTO - 8 && q.x < 70 * T).sort((p, q) => q.x - p.x || p.id - q.id);
      return toma(m, { ...r, espera: r.espera / 3 }, 'bichos', sigue) === j.id ? cazar(m, j) : andar(m, j, ALTO + 40, 60);
    }
    return saltar(...SALTOS.slice(1).find(([, a]) => j.x < a - 6)!);
  }
  // El botón prohibido: se salta de a uno, y a quien se quedó parado adelante se lo pasa desde su cabeza.
  if (j.x < NO + 14) {
    if (!j.piso) return DER;
    const cae1 = NO + 22, ocupado = van.some((q) => q !== j && q.x > NO - 6 && q.x < cae1 + 16 && quieto(m, q) < 60);
    if (pies(j) < ESCALON) { if (j.x < NO - 40) return DER; if (ocupado) return 0; cae.set(j, cae1); return DER | SALTAR; }
    const tapa = van.find((q) => q !== j && q.x > j.x && q.x - j.x < 18 && q.x < NO && pies(q) > pies(j) - 20);
    if (tapa) return quieto(m, tapa) > 90 ? montar(m, j, tapa) : 0;
    if (j.x < NO - 14) return DER;
    if (ocupado) return 0;
    cae.set(j, cae1);
    return DER | SALTAR;
  }
  if (m.abierto || j === luz) return alFinal(m, j);
  const p = puestos.get(m) ?? new Map<number, number>();
  puestos.set(m, p);
  if (!p.has(j.id)) p.set(j.id, PUESTOS.find((q) => ![...p.values()].includes(q)) ?? -74);
  return pasar(m, j, puerta + p.get(j.id)!);
};

/** Por nivel, 'clasico-12-1' a 'clasico-12-4'. */
export const MUNDO_12: Record<string, Hace> = { 'clasico-12-3': nave, 'clasico-12-4': paseo };
