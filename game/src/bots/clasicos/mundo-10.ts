// Mundo 10 de "Clásicos": cubos que se caen, ascensores con cartel y dos niveles a oscuras.
import type { Jugador, Mundo } from '../../sim/mundo';
import { T } from '../../sim/constantes';
import { DER, IZQ, SALTAR } from '../../sim/teclas';
import { hacia, montar, pasar, pulso } from '../andar';
import { alFinal, encimaDe, encimaDeAlguien, enFilaDer, escalera, Hace, pies, Reparto, salta, sobre, toma, vivos } from './comun';

/** Camina hasta `x` saltando también los cubos sueltos, que no están en el mapa. */
function camina(m: Mundo, j: Jugador, x: number): number {
  const k = pasar(m, j, x), s = k & DER ? 1 : k & IZQ ? -1 : 0;
  if (!s || !j.piso) return k;
  const borde = s > 0 ? j.x + j.w : j.x - 4;
  return m.cubos.some((c) => borde < c.x + T && c.x < borde + 4 && c.y < pies(j) - 1 && j.y < c.y + T) ? k | pulso(m, SALTAR) : k;
}

/** Uno espera quieto en `x` y otro se le sube y salta hacia `s`. Los demás esperan donde están. */
function deAUno(m: Mundo, j: Jugador, r: Reparto, x: number, s: 1 | -1, gente: Jugador[], espera = 0): number {
  const firmes = gente.filter((q) => !encimaDeAlguien(m, q)), d = (q: Jugador) => Math.abs(q.x - x);
  // El que ya está en el lugar hace de escalón, sea quien sea.
  const puesta = gente.filter((q) => q.piso && d(q) < 5 && !vivos(m).some((o) => o !== q && q.y + q.h === o.y && q.x < o.x + o.w && o.x < q.x + q.w)).sort((a, b) => d(a) - d(b) || a.id - b.id)[0];
  const abajo = puesta?.id ?? toma(m, r, 'escalon', firmes.filter(r.son).sort((a, b) => d(a) - d(b) || a.id - b.id).slice(0, 1));
  if (abajo === j.id) return Math.abs(j.x - x) > 20 ? pasar(m, j, x) : hacia(j, x, 1);
  const base = gente.find((q) => q.id === abajo);
  if (!base) return 0;
  // Dos sobre el mismo escalón se traban: el de afuera se baja.
  if (j.piso && pies(j) === base.y && gente.some((q) => q !== j && q.piso && pies(q) === base.y && Math.abs(q.x - j.x) < 14 && d(q) < d(j))) return j.x > x ? DER : IZQ;
  if (encimaDe(j, base)) {
    if (j.piso) salta.add(j);
    return (s > 0 ? DER : IZQ) | (j.piso ? pulso(m, SALTAR) : 0);
  }
  if (j.piso) salta.delete(j);
  if (salta.has(j)) return s > 0 ? DER : IZQ;
  const sube = toma(m, { ...r, espera: 0 }, 'trepa', gente.filter((q) => q !== base && r.son(q)).sort((a, b) => d(a) - d(b) || a.id - b.id).slice(0, 1));
  if (sube !== j.id || d(base) >= 5 || !base.piso) return espera;
  // Pegado antes de saltar: más lejos pega la cabeza en el cubo.
  const lejos = Math.abs(j.x - base.x);
  return j.piso && lejos > 14 ? (lejos > 40 ? pasar(m, j, base.x + 16) : hacia(j, base.x, 1)) : montar(m, j, base);
}

/** De a uno por el resorte, que si no se frenan entre ellos: le toca al que está más cerca de `x`. */
function turno(m: Mundo, j: Jugador, x: number, ahi: (q: Jugador) => boolean): boolean {
  const d = (q: Jugador) => Math.abs(q.x - x);
  return !vivos(m).some((q) => q !== j && ahi(q) && (d(q) < d(j) || (d(q) === d(j) && q.id < j.id)));
}

// ---------- 10-2: los ascensores con cartel ----------
const ABAJO = 12 * T, PARED = 16 * T, FOSO = 23 * T, ALTO = 8 * T, CUBO = 40 * T, COLUMNA = 43 * T, SALA = 47 * T;
/** Para la derecha, saltando lo que haya adelante aunque no esté en el mapa. */
function sigue(m: Mundo, j: Jugador): number {
  const choca = (o: { x: number; y: number; w: number; h: number }) => j.x + j.w <= o.x && o.x < j.x + j.w + 4 && o.y < pies(j) && j.y < o.y + o.h;
  return pasar(m, j, j.x + 40) | (m.compuertas.some((c) => !c.abierta && choca(c)) ? pulso(m, SALTAR) : 0) | DER;
}
/** Los que salieron saltando desde la cabeza del otro: hasta que vuelven a pisar otra cosa. */
const despega = new WeakSet<Jugador>();
/** El foso no se cruza de un salto ni desde la cabeza del otro: saltan los dos, el de arriba le cae encima en el aire y vuelve a saltar. */
function enElAire(m: Mundo, j: Jugador, van: Jugador[]): number {
  const gente = van.filter((q) => q.x >= PARED - 2 && q.x < FOSO + 3 * T), otro = gente.find((q) => q !== j), BORDE = FOSO - 9;
  // Cruzó el otro: a esperar el puente, o a caer y volver a aparecer.
  if (!otro) return j.piso ? hacia(j, FOSO - 40) : 0;
  const arriba = pies(j) < pies(otro) ? j : otro, base = arriba === j ? otro : j, montado = arriba.piso && encimaDe(arriba, base);
  if (montado) despega.add(arriba); else if (arriba.piso) despega.delete(arriba);
  if (despega.has(arriba) && (!base.piso || !arriba.piso)) {
    if (base === j) return DER | (!base.piso && base.vy < 0 || base.piso && j.x >= FOSO - 3 ? SALTAR : 0);
    if (montado) return DER | (base.vy > -0.2 && !base.piso ? SALTAR : 0);
    return DER | (j.vy < 0 && (pies(j) > base.y - 18 || !base.piso && base.vy > -0.2) ? SALTAR : 0);
  }
  if (montado) return base === j ? hacia(j, BORDE, 1) : Math.abs(base.x - BORDE) <= 2 && Math.abs(j.x - base.x) < 8 ? DER | pulso(m, SALTAR) : Math.abs(j.x - base.x) > 4 ? hacia(j, base.x, 2) : 0;
  // Hace de apoyo el que ya está en el borde, o el que va adelante: así lo ven igual los dos.
  const abajo = gente.filter((q) => q.piso && !encimaDeAlguien(m, q)).sort((a, b) => b.x - a.x || a.id - b.id)[0]?.id;
  if (abajo === j.id) return hacia(j, BORDE, 1);
  if (!j.piso) return hacia(j, otro.x, 1);
  return abajo === otro.id && Math.abs(otro.x - BORDE) < 5 ? montar(m, j, otro) : 0;
}
function carteles(m: Mundo, j: Jugador, r: Reparto): number {
  const y = pies(j), van = vivos(m), [paso, repisa, puerta] = ['paso', 'repisa', 'puerta'].map((c) => m.botones.find((b) => b.canal === c)!.activo);
  // Quien pasó primero abre la puerta antes de seguir.
  if (j.x > COLUMNA && !puerta) return hacia(j, COLUMNA + 2 * T + 2);
  if (j.x >= SALA - 8) return enTanda(m, j, r);
  if (j.x > COLUMNA - 4) return DER;
  // La pared: arriba de todos sube uno, y les saca los escalones.
  if (j.x < PARED - 2 && y > 6 * T) {
    const cima = m.nivel.mapa.findIndex((f) => f[17] === '#') * T, escalones = m.compuertas.filter((c) => c.canal === 'paso'), borde = Math.min(...escalones.map((c) => c.x));
    if (paso) return escalones.some((c) => c.abierta) ? (j.x > borde - 110 ? IZQ : 0) : sigue(m, j);
    if (van.some((q) => q.x >= PARED - 2)) return j.x > borde - 16 && y === ABAJO ? pasar(m, j, borde - 30) : 0;
    const alto = (ABAJO - cima) / T;
    return escalera(m, j, r, PARED - 28 - 7 * (alto - 2), ABAJO, 1, alto, van);
  }
  if (!paso) return DER;
  // El foso: cruza uno, apoyándose en el aire, y achica el salto del otro.
  if (j.x < FOSO + 3 * T - 10) {
    if (!repisa) return enElAire(m, j, van);
    if (!j.piso) return DER;
    return DER | (j.x >= FOSO - 3 ? SALTAR : 0);
  }
  if (!repisa) return DER;
  // El resorte: uno se para en el cubo y otro cae arriba suyo, y de ahí pasa la columna.
  if (puerta) return j.piso && y < ABAJO ? DER : sigue(m, j);
  const base = van.find((q) => q.piso && pies(q) === ALTO && sobre(q, { x: CUBO, w: T }) && q !== j);
  if (base && j.piso && y === base.y) { salta.add(j); return DER | (j.x >= base.x + 8 ? pulso(m, SALTAR) : 0); }
  if (j.piso) salta.delete(j); else if (salta.has(j)) return DER;
  if (van.some((q) => q !== j && salta.has(q))) return 0;
  if (j.piso && y === ALTO) return hacia(j, CUBO + 2, 0);
  const libres = van.filter((q) => q !== base && q.x >= FOSO + 3 * T - 10 && !salta.has(q));
  if (toma(m, r, base ? 'jinete' : 'base', libres.sort((a, b) => b.x - a.x)) !== j.id) return j.x > 37 * T ? IZQ : enFilaDer(m, j, 36 * T);
  const altura = base ? base.y : ALTO;
  if (j.x > CUBO - 2 * T && y > altura) return hacia(j, CUBO + T + 1);
  return j.piso ? sigue(m, j) : hacia(j, base ? base.x : CUBO + 2);
}
/** Cada uno en su ascensor, justo abajo de la caja, y a golpearla con la flecha: la cabeza llega unos ocho pasos después de saltar. Si una persona sube al de un bot, se lo queda ella. */
function enTanda(m: Mundo, j: Jugador, r: Reparto): number {
  const lifts = [...m.ascensores].sort((a, b) => a.x - b.x), van = vivos(m), fin = m.tanda.piso >= lifts[0].cartel!.pisos.length, y = pies(j);
  const en = (q: Jugador) => lifts.find((a) => q.x + q.w / 2 >= a.x && q.x + q.w / 2 < a.x + a.w && pies(q) <= a.y);
  const mio = en(j);
  if (fin) {
    // Arriba nadie se da vuelta: en un ascensor no hay lugar para cruzarse.
    if (m.farol.de >= 0) return j.piso && y < ABAJO - 2 * T && j.x < m.portal.x ? sigue(m, j) : alFinal(m, j);
    const busca = van.filter((q) => pies(q) < ABAJO - 4 * T).sort((a, b) => Math.abs(a.x - m.farol.x) - Math.abs(b.x - m.farol.x) || a.id - b.id)[0];
    return busca === j ? hacia(j, m.farol.x, 0) | (j.piso && Math.abs(j.x - m.farol.x) < 26 ? pulso(m, SALTAR) : 0) : 0;
  }
  const bot = (q: Jugador) => Number(!!r.sala && r.son(q));
  const primero = (a: typeof lifts[number]) => van.filter((q) => en(q) === a).sort((p, q) => bot(p) - bot(q) || Math.abs(p.x - a.x - 10) - Math.abs(q.x - a.x - 10) || p.id - q.id)[0];
  if (mio && primero(mio) === j) {
    const c = mio.cartel!, va = (c.t - 1) % 26;
    if (j.piso && Math.abs(j.x - mio.x - 10) > 3) return hacia(j, mio.x + 10);
    return j.piso && !m.tanda.cae && c.listos <= m.tanda.piso && c.figura === 1 && va > 0 && va < 12 ? SALTAR : 0;
  }
  const libres = lifts.filter((a) => !primero(a)), sueltos = van.filter((q) => { const a = en(q); return !a || primero(a) !== q; }).sort((a, b) => b.x - a.x || a.id - b.id);
  const meta = libres[libres.length - 1 - sueltos.indexOf(j)] ?? libres[0];
  return meta ? (Math.abs(j.x - meta.x - 10) < 6 && j.piso && y > meta.y ? SALTAR : pasar(m, j, meta.x + 10)) : 0;
}

// ---------- 10-3: la casa a oscuras ----------
const TUBO = 26 * T + 2;
function casa(m: Mundo, j: Jugador, r: Reparto): number {
  const y = pies(j), luz = m.farol.de >= 0, sale = m.botones[0].activo;
  // Adentro del portal.
  if (y <= 5 * T && j.x > 22 * T) return alFinal(m, j);
  // Abajo: hasta el conducto, sin saltar en el pasillo.
  if (y > 8 * T) {
    if (j.x < 13 * T) return camina(m, j, 14 * T);
    if (j.x < TUBO - 1) return DER;
    if (!j.piso || sale && y >= 12 * T) return hacia(j, TUBO);
    // El que está en el conducto salta y el de atrás se le mete abajo.
    const abajo = vivos(m).find((q) => q !== j && encimaDe(j, q));
    if (y < 12 * T && (!abajo || abajo.x >= TUBO - 1)) return hacia(j, TUBO) | pulso(m, SALTAR);
    return vivos(m).some((q) => q !== j && pies(q) === y && q.x > j.x - 16 && q.x < j.x) ? pulso(m, SALTAR) : 0;
  }
  if (!luz) return j.x < 15 * T && j.piso ? IZQ : camina(m, j, 2 * T);
  // El que trae la lámpara entra primero.
  if (!m.abierto && m.farol.de !== j.id) return !j.piso ? 0 : encimaDeAlguien(m, j) ? DER : y === 7 * T && j.x > 15 * T ? IZQ : 0;
  if (!j.piso && j.x > 19 * T) return DER;
  return camina(m, j, 20 * T + 2);
}

// ---------- 10-4: los cubos ----------
function cubos(m: Mundo, j: Jugador, r: Reparto): number {
  const y = pies(j), luz = m.farol.de >= 0, sale = m.botones[0].activo;
  if (y <= 3 * T && j.x > 18 * T) return !luz ? IZQ : m.abierto || m.farol.de === j.id || j.x > 22 * T ? alFinal(m, j) : camina(m, j, sale ? 23 * T : 20 * T);
  // La cueva y la sala de abajo: empujando se llega hasta el resorte.
  if (y > 8 * T && j.x >= 13 * T && j.piso && !turno(m, j, 17 * T + 2, (q) => pies(q) > 6 * T && q.x > 15.5 * T)) return y >= 13 * T && j.x < 16.5 * T ? pulso(m, SALTAR) : 0;
  if (y > 8 * T) return j.x < 16.5 * T ? DER | (j.piso && y >= 13 * T ? pulso(m, SALTAR) : 0) : hacia(j, 17 * T + 2);
  // Por los cubos.
  if (y <= 4 * T) {
    const c = m.cubos.find((q) => q.y === y && j.x + j.w > q.x && j.x < q.x + T);
    // Antes del borde si el que sigue está cerca, para no pasarlo de largo.
    const otro = c && m.cubos.filter((q) => q.x > c.x).sort((a, b) => a.x - b.x)[0];
    return DER | (c && (j.x + 3 > c.x + T || (otro && j.x >= otro.x - 2 * T)) ? SALTAR : 0);
  }
  if (!j.piso && y > 6 * T) return j.x > 16 * T ? hacia(j, 17 * T + 2) : 0;
  if (!j.piso && (!luz || j.x > 12.5 * T)) return IZQ;
  if (!luz) return camina(m, j, 2 * T);
  if (sale) {
    // El que quedó parado sobre el que está en el resorte lo tapa: se corre.
    if (j.piso && y <= 6 * T && vivos(m).some((q) => q !== j && pies(q) >= 6 * T && pies(q) < 8 * T + 1 && q.x + q.w > 11 * T && q.x < 12 * T && (pies(q) > 6 * T || pies(j) === q.y) && j.x + j.w > q.x && j.x < q.x + q.w)) return j.x < 11 * T + 2 ? IZQ : DER;
    return turno(m, j, 11 * T + 2, (q) => pies(q) > 3 * T && pies(q) <= 8 * T && q.x < 16 * T) ? camina(m, j, 11 * T + 2) : 0;
  }
  // Los que esperan se corren del borde, para que el del resorte tenga dónde caer.
  return deAUno(m, j, r, 4 * T + 2, 1, vivos(m).filter((q) => pies(q) <= 6 * T && pies(q) > 4 * T), j.x > 9 * T ? enFilaDer(m, j, 9 * T) : 0);
}

// ---------- 10-1: botones que abren camino, cubos blancos y la columna ----------
interface Losa { x: number; fin: number; y: number }
const PISO = 13 * T, POZO = 17 * T, OTRO = 24 * T, MESETA = 36 * T, HUECO = 47 * T, LLEGA = 63 * T, PUAS = 80 * T, CRUZA = 85 * T, MURO = 114 * T;
/** Las que hay en el mapa: tramos de columnas con el piso a la misma altura. Las púas no cuentan. */
const firmes = new WeakMap<Mundo['nivel'], Losa[]>();
function losas(m: Mundo): Losa[] {
  let fijas = firmes.get(m.nivel);
  if (!fijas) {
    const mapa = m.nivel.mapa; fijas = [];
    for (let c = 1; c * T < MURO + 14 * T; c++) {
      const f = mapa.findIndex((fila, i) => i > 8 && fila[c] === '#');
      if (f < 0 || mapa[f - 1][c] === '^') continue;
      const antes = fijas[fijas.length - 1];
      if (antes && antes.fin === c * T && antes.y === f * T) antes.fin += T; else fijas.push({ x: c * T, fin: (c + 1) * T, y: f * T });
    }
    firmes.set(m.nivel, fijas);
  }
  return [...fijas, ...m.compuertas.filter((c) => !c.abierta).map((c) => ({ x: c.x, fin: c.x + c.w, y: c.y })),
    ...m.puentes.filter((q) => q.firme).map((q) => ({ x: q.x, fin: q.x + q.w, y: q.y }))];
}
/** Dos que quieren cruzarse saltan a la vez y vuelven a caer igual: si no avanzan, salta uno solo por vez. */
const choca = new WeakMap<Jugador, { x: number; veces: number }>();
function sinChocar(m: Mundo, j: Jugador): number {
  const v = choca.get(j), salto = pulso(m, SALTAR);
  if (!v || Math.abs(v.x - j.x) > 6) choca.set(j, { x: j.x, veces: 0 });
  else if (salto) v.veces++;
  const turno = Math.floor(m.tick / 50);
  return (choca.get(j)!.veces > 3 && ((j.id - 1 >> turno % 3) + Math.floor(turno / 3)) % 2) ? 0 : salto;
}
/** La losa a la que va cada uno mientras está en el aire. */
const destino = new WeakMap<Jugador, Losa>();
/** Camina para el lado de `x`, de losa en losa: salta los huecos que da y, si no da, espera en el borde. */
function deLosa(m: Mundo, j: Jugador, x: number, blancos: Losa[] = []): number {
  const van = destino.get(j), y = pies(j);
  if (!j.piso) return van ? hacia(j, Math.max(van.x + 2, Math.min(van.fin - j.w - 2, van.fin - van.x > 2 * T ? (j.x < van.x ? van.x + 6 : j.x > van.fin ? van.fin - 18 : j.x) : (van.x + van.fin - j.w) / 2)), 0) | (j.vy < 0 ? SALTAR : 0) : hacia(j, x);
  destino.delete(j);
  if (Math.abs(j.x - x) <= 2) return 0;
  const s = j.x < x ? 1 : -1, tecla = s > 0 ? DER : IZQ, todas = [...losas(m), ...blancos];
  const tapa = vivos(m).some((q) => q !== j && (s > 0 ? q.x - j.x - j.w >= 0 && q.x - j.x - j.w < 5 : j.x - q.x - q.w >= 0 && j.x - q.x - q.w < 5) && q.y < y && j.y < pies(q));
  // Parado sobre alguien, se baja para adelante.
  const mia = todas.filter((l) => l.y === y && j.x + j.w > l.x && j.x < l.fin).sort((a, b) => (b.fin - a.fin) * s)[0];
  // Encima de otro, contra una pared baja: salta a ella.
  if (!mia && todas.some((l) => l.y < y && y - l.y <= T + 4 && (s > 0 ? l.x - j.x - j.w >= 0 && l.x - j.x - j.w <= 3 : j.x - l.fin >= 0 && j.x - l.fin <= 3))) return tecla | pulso(m, SALTAR);
  if (!mia) return tecla | (encimaDeAlguien(m, j) && !tapa ? 0 : pulso(m, SALTAR));
  // Un escalón suelto parado sobre la misma losa.
  const escalon = todas.find((l) => l.y < y && y - l.y <= T && (s > 0 ? l.x - j.x - j.w >= 0 && l.x - j.x - j.w <= 3 : j.x - l.fin >= 0 && j.x - l.fin <= 3));
  if (escalon) { const salto = pulso(m, SALTAR); if (salto) destino.set(j, escalon); return tecla | salto; }
  const filo = s > 0 ? mia.fin : mia.x, lejos = (l: Losa) => (s > 0 ? l.x - filo : filo - l.fin);
  const sigue = todas.filter((l) => l !== mia && lejos(l) >= 0 && lejos(l) <= 2 * T && y - l.y <= T).sort((a, b) => lejos(a) - lejos(b) || a.y - b.y)[0];
  const falta = s > 0 ? filo - j.x - j.w : j.x - filo;
  if ((x - filo) * s < -j.w || falta > 6 && !blancos.includes(mia)) return tecla | (tapa ? sinChocar(m, j) : 0);
  // De un escalón apoyado en el piso se baja caminando.
  if (!sigue && todas.some((l) => l.y > y && l.y - y <= T && l.x < filo - 2 && l.fin > filo + 2)) return tecla;
  if (!sigue) return falta > 2 ? tecla : 0;
  if (!lejos(sigue) && sigue.y >= y) return tecla | (tapa ? sinChocar(m, j) : 0);
  // En los huecos, de a uno por losa chica.
  if (lejos(sigue) && sigue.fin - sigue.x < 2 * T && vivos(m).some((q) => q !== j && (sobre(q, { x: sigue.x, w: sigue.fin - sigue.x }) && pies(q) <= sigue.y + 4 || destino.get(q) === sigue))) return 0;
  const borde = lejos(sigue) ? (s > 0 ? j.x >= filo - 5 : j.x + j.w <= filo + 5) : falta <= 3;
  // De un cubo se salta antes de que se caiga: del primero de dos, enseguida, sin tocar el de al lado.
  if (!borde && !(blancos.includes(mia) && (blancos.length === 2 || falta <= (sigue.y >= y ? 2 : -4)))) return tecla;
  destino.set(j, sigue);
  return tecla | SALTAR;
}
/** Por dónde cruza uno: la capa de más arriba que siga entera, los dos de los costados o, si no están, el del medio. */
function blancos(m: Mundo): Losa[] {
  const hay = m.cubos.filter((c) => c.cae && !c.t).sort((a, b) => a.y - b.y), medio = 82 * T, l = (c: { x: number; y: number }) => ({ x: c.x, fin: c.x + T, y: c.y });
  for (const c of hay) {
    const par = hay.filter((q) => q.y === c.y && q.x !== medio);
    if (par.length === 2) return par.map(l);
    if (c.x === medio) return [l(c)];
  }
  return [];
}
const ruta = new WeakMap<Jugador, Losa[]>();
/** Un botón es de uno solo: si ya lo pisa alguien, es de ese, sea o no de este reparto. */
function deUno(m: Mundo, r: Reparto, que: string, fila: Jugador[], b: { x: number; w: number }): number | null {
  const en = fila.filter((q) => q.piso && sobre(q, b) && !encimaDeAlguien(m, q)).sort((p, q) => q.h - p.h || p.id - q.id)[0];
  if (en && !r.son(en)) return en.id;
  return toma(m, r, que, en ? [en] : fila);
}
function manos(m: Mundo, j: Jugador, r: Reparto): number {
  const van = vivos(m), x = j.x, boton = (c: string) => m.botones.filter((b) => b.canal === c).sort((a, b) => a.x - b.x), a = (b: { x: number }) => b.x + 10;
  const [izq, der] = boton('cubo');
  // Uno aprieta de este lado hasta que otro apriete del otro.
  if (x < OTRO - T) {
    // Quien cae vuelve a los pilares: si no quedó nadie más atrás, lo aprieta uno de esos.
    const aca = van.filter((q) => q.x < OTRO - T), atras = aca.filter((q) => q.x < POZO - 5 * T), quien = deUno(m, r, 'izq', (atras.length ? atras : aca).sort((p, q) => Math.abs(p.x - izq.x) - Math.abs(q.x - izq.x) || p.id - q.id), izq);
    if (!der.activo && quien === j.id) return deLosa(m, j, a(izq));
    const hay = izq.activo || der.activo;
    if (!hay && x < 10 * T) return x > izq.x - 30 ? 0 : deLosa(m, j, Math.min(izq.x - 14, x + 14));
    return deLosa(m, j, OTRO + 4 * T);
  }
  if (van.some((q) => q.x < OTRO - T) && x < HUECO - 4) {
    // Si del otro lado queda uno solo, es suyo sin esperar: no puede irse.
    const zona = van.filter((q) => q.x >= OTRO - T && q.x < HUECO - 4).sort((p, q) => Math.abs(p.x - der.x) - Math.abs(q.x - der.x) || p.id - q.id);
    if (zona.length === 1 || deUno(m, r, 'der', zona, der) === j.id) return deLosa(m, j, a(der));
  }
  // La meseta: uno le va sacando los apoyos al que cruza, y el que cruza tiende el puente.
  const largo = m.botones.find((b) => b.canal === 'largo')!;
  if (x < HUECO - 4 && !largo.activo) {
    const pasa = van.filter((q) => q.x > HUECO - 4).sort((p, q) => q.x - p.x)[0], sube = van.filter((q) => q.x >= MESETA - 2 * T && q.x < HUECO - 4).sort((p, q) => q.x - p.x || p.id - q.id);
    const cruza = pasa ? null : toma(m, r, 'cruza', sube.slice(0, 1));
    if (cruza === j.id) return deLosa(m, j, LLEGA + 2 * T);
    if (toma(m, { ...r, espera: r.espera / 2 }, 'pisa', sube.filter((q) => q.id !== cruza && (pasa || cruza !== null || q !== sube[0])).reverse()) === j.id) {
      const i = !pasa || pasa.x < 54 * T - 6 || !pasa.piso && pasa.x < 54 * T ? 0 : pasa.x < 59 * T - 6 ? 1 : 2;
      return deLosa(m, j, (41 + 2 * i) * T - 6);
    }
    return x < 37 * T - 13 * van.filter((q) => q !== j && q.x > x && q.x < 38 * T && q.x > MESETA - 4 * T).length ? deLosa(m, j, 37 * T) : 0;
  }
  if (x < LLEGA && !largo.activo) return deLosa(m, j, LLEGA + 2 * T);
  // El puente dura mientras uno lo pise: se queda ahí hasta que crucen.
  if (x >= LLEGA && van.some((q) => q !== j && q.x < LLEGA)) return deLosa(m, j, a(largo));
  // La lámpara de pasada, y los cubos blancos de a uno.
  if (x < PUAS) {
    const luz = m.farol.de < 0 && Math.abs(x - m.farol.x) < 10;
    if (luz && j.piso) return pulso(m, SALTAR);
    // Con alguien muy atrás la cámara frena en el aire al que cruza: se lo espera.
    const borde = PUAS - 14, lejos = van.some((q) => q.x < LLEGA), cruzan = van.some((q) => q !== j && q.x < CRUZA + 2 * T && (q.x >= PUAS - 2 || q.x > PUAS - 2 * T && !q.piso));
    const primero = !van.some((q) => q !== j && q.x < PUAS && (q.x > x || (q.x === x && q.id < j.id)));
    // Encima de otro ninguno de los dos puede salir.
    if (j.piso && x > borde - 2 * T && pies(j) < 10 * T && encimaDeAlguien(m, j)) return IZQ;
    if (!primero || cruzan || lejos || m.farol.de < 0) return x > borde - 14 * (1 + van.filter((q) => q !== j && q.x > x && q.x < PUAS).length) ? 0 : deLosa(m, j, x + 20);
    if (j.piso) ruta.set(j, blancos(m));
    const va = ruta.get(j) ?? blancos(m);
    // Sin cubos no se pasa: a las púas, y se empieza de nuevo.
    return va.length ? deLosa(m, j, CRUZA + 2 * T, va) : DER | (j.vy < 0 || j.piso && x >= borde ? SALTAR : 0);
  }
  if (x < CRUZA) return deLosa(m, j, CRUZA + 2 * T, ruta.get(j) ?? blancos(m));
  // Los botones de tamaño se pasan de un salto: solo los pisa a propósito el que se achica.
  const k = columna(m, j, r), s = k & DER ? 1 : k & IZQ ? -1 : 0;
  if (!s || x > MURO) return k;
  if (!j.piso) return k | (j.vy < 0 && enMedida.has(j) ? SALTAR : 0);
  enMedida.delete(j);
  if (!m.medidas.some((b) => (s > 0 ? b.x - x - j.w : x - b.x - T) >= -T && (s > 0 ? b.x - x - j.w : x - b.x - T) <= 4 && b.x > PUAS) || achica.has(j) || devuelta.has(j) && s < 0 && x < menosDe(m) + 3 * T) return k;
  enMedida.add(j);
  return k | SALTAR;
}
const menosDe = (m: Mundo) => Math.min(...m.medidas.filter((b) => b.x > PUAS).map((b) => b.x));
const enMedida = new WeakSet<Jugador>(), achica = new WeakSet<Jugador>(), devuelta = new WeakSet<Jugador>();
/** El final: uno sostiene el escalón y otro la columna, y pasan los demás. A los dos últimos les baja encima: solo llegan achicándose. */
function columna(m: Mundo, j: Jugador, r: Reparto): number {
  const van = vivos(m), adentro = (q: Jugador) => q.x >= MURO + T, [menos, mas] = [...m.medidas].sort((p, q) => p.x - q.x);
  const [escalon, dentro] = m.botones.filter((b) => b.canal === 'escalon').sort((p, q) => p.x - q.x), sube = m.botones.find((b) => b.canal === 'columna')!, pared = m.plataformas[0];
  const afuera = van.filter((q) => !adentro(q)), cerca = afuera.filter((q) => q.x > CRUZA), por = (b: { x: number }) => (p: Jugador, q: Jugador) => Math.abs(p.x - b.x) - Math.abs(q.x - b.x) || p.id - q.id;
  // Si alguien ya está parado en el botón, es de ese.
  const ya = (fila: Jugador[], b: { x: number; w: number }) => { const en = fila.filter((q) => q.piso && sobre(q, b)); return (en.length ? en : [...fila]).sort(por(b)); };
  if (adentro(j)) {
    // Mientras falte alguno, el que está más cerca del botón se queda en él, sin repartirse nada: los demás entran al portal.
    const ellos = van.filter((q) => adentro(q) && (q.id !== m.farol.de || van.filter(adentro).length === 1)), sostiene = ya(ellos, dentro)[0];
    if (afuera.length && sostiene === j) return hacia(j, dentro.x + 10, 2);
    // Los demás le pasan por encima y siguen, que en la entrada tapan a los que vienen.
    if (afuera.length && sostiene && j.x < dentro.x + 3 * T) return DER | (j.piso ? (sostiene.x >= j.x && sostiene.x - j.x - j.w < 6 ? pulso(m, SALTAR) : 0) : j.vy < 0 ? SALTAR : 0);
    return alFinal(m, j);
  }
  // Quien se quedó de más en el botón que agranda no pasa por ningún lado: primero vuelve a su tamaño.
  if (j.h > 20) devuelta.add(j); else if (j.h <= 14) devuelta.delete(j);
  if (devuelta.has(j)) return Math.abs(j.x + j.w / 2 - menos.x - T / 2) < 6 && j.piso ? 0 : deLosa(m, j, Math.round(menos.x + T / 2 - j.w / 2));
  const quien = dentro.activo || van.some(adentro) ? null : deUno(m, r, 'escalon', ya(cerca, escalon), escalon);
  if (quien === j.id) return deLosa(m, j, escalon.x + 10);
  const resto = afuera.filter((q) => q.id !== quien), otro = resto.length > 1 ? deUno(m, r, 'columna', ya(cerca.filter((q) => q.id !== quien), sube), sube) : null;
  if (otro === j.id) return deLosa(m, j, sube.x + 10);
  if (resto.length > 1) {
    // De a uno, que en el escalón se frenan entre ellos, y dejando libre el lugar del que sostiene la columna.
    const delante = resto.filter((q) => q.id !== otro && (q.x > j.x || q.x === j.x && q.id < j.id)).length, fila = 111 * T - 14 * delante, lugar = fila < sube.x + 26 ? fila - 28 : fila;
    if (!delante && (dentro.activo || escalon.activo) && pared.y <= pared.hasta) return deLosa(m, j, MURO + 2 * T);
    return j.x > lugar + 2 ? (j.x > lugar + 8 ? deLosa(m, j, lugar) : 0) : deLosa(m, j, lugar);
  }
  // El último va chico: el botón que agranda, de un salto.
  if (j.h > CHICO) {
    if (Math.abs(j.x - menos.x) < 40) achica.add(j);
    return j.x > menos.x + 12 || j.x < menos.x - 4 ? deLosa(m, j, menos.x + 2) : 0;
  }
  achica.delete(j);
  if (j.x < mas.x + T) return j.piso && j.x + j.w > mas.x - 6 ? DER | SALTAR : DER | (!j.piso && j.vy < 0 ? SALTAR : 0);
  // Espera sobre el botón, bien al borde, a que suba entera; si se pasó, vuelve.
  if (j.x < sube.x + 2 * T && pared.y > -30) return deLosa(m, j, sube.x + 2 * T - 9);
  if (j.x < MURO - 2 && pared.y > -8) return deLosa(m, j, sube.x + 2 * T - 9);
  return !escalon.activo && !dentro.activo ? 0 : deLosa(m, j, MURO + 2 * T);
}
const CHICO = 7;

export const MUNDO_10: Record<string, Hace> = { 'clasico-10-1': manos, 'clasico-10-2': carteles, 'clasico-10-3': casa, 'clasico-10-4': cubos };
