// Devolver con la cabeza las pelotas de la regla `fronton`: dónde baja cada una, quién va y con qué parte de la cabeza le pega.
import { hacia, pasar } from './andar';
import { Reparto } from './clasicos/comun';
import { FRONTON, T } from '../sim/constantes';
import { cx, toca } from '../sim/geometria';
import { paredEn, solido } from '../sim/sistemas/choques';
import { DER, IZQ, SALTAR } from '../sim/teclas';
import type { Jugador, Mundo } from '../sim/mundo';
import type { Caja, Pelota } from '../sim/tipos';

const ALTO = 14, LEJOS = 900, APUNTES = [-9, -8, -7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9];
interface Vuelo { x: number; y: number; /** Lo que lleva avanzado del píxel que sigue. */ rx: number; ry: number; pasos: number; /** Pasos hasta el primer ladrillo que rompe; `LEJOS` si ninguno. */ rompe: number; /** Lo mismo, con los que cierran el camino. */ abre: number }
interface Plan { clave: string; sube: boolean; vuelo: Vuelo; corrida: number; de: number }
const planes = new WeakMap<Mundo, Map<Pelota, Plan>>();
/** Cuántas devoluciones van desde el último ladrillo roto. */
const vanas = new WeakMap<Mundo, { ladrillos: number; van: number }>();

/** Con la regla `camino`: las casillas con ladrillo o pared, y las columnas de ladrillos que cierran el paso. */
interface Paso { ladrillos: number; tapa: (f: number, c: number) => boolean; cierran: Set<Caja>; /** Las columnas a las que se llega desde cada casilla. */ desde: Map<string, Set<number>>; /** Hasta qué columna se llega. */ lejos: number }
const pasos = new WeakMap<Mundo, Paso>();
function paso(m: Mundo): Paso {
  let v = pasos.get(m);
  if (v?.ladrillos === m.ladrillos.length) return v;
  const hay = new Set(m.ladrillos.map((l) => `${Math.floor(l.y / T)},${Math.floor(l.x / T)}`));
  const tapa = (f: number, c: number) => hay.has(`${f},${c}`) || solido(m, f, c);
  pasos.set(m, v = { ladrillos: m.ladrillos.length, tapa, cierran: new Set(), desde: new Map(), lejos: 0 });
  const lejos = Math.max(0, ...vivosDe(m).map((q) => Math.max(...alcanza(m, q))));
  v.lejos = lejos;
  // Las que quedaron colgando justo antes de la pared la tapan: por abajo se pasa, pero la pelota no llega.
  const techa = (l: Caja, c: number) => c <= lejos && c >= lejos - 1 && !tapa(Math.floor(l.y / T) + 1, c);
  // Las que quedaron de dos de alto no dejan volver a buscar las pelotas que esperan.
  const espera = m.pelotas.some(quieta), cierra = (l: Caja) => { const c = Math.floor(l.x / T); return l.y >= m.alto - T * 5 && (c === lejos + 1 || techa(l, c)) || espera && c <= lejos && l.y === m.alto - T * 3; };
  v.cierran = new Set(m.ladrillos.filter(cierra));
  return v;
}
const vivosDe = (m: Mundo) => m.presentes().filter((q) => !q.dentro);
/** Las columnas a las que llega caminando, subiendo escalones de a uno y saltando huecos de una o dos. */
function alcanza(m: Mundo, j: Jugador): Set<number> {
  const { tapa, desde: hechas } = paso(m), cae = (f: number, c: number) => { while (f < 60 && !tapa(f + 1, c)) f++; return f; };
  const c0 = Math.floor(cx(j) / T), f0 = cae(Math.floor((j.y + 4) / T), c0), hecha = hechas.get(`${f0},${c0}`);
  if (hecha) return hecha;
  const van = [[f0, c0]], vistas = new Set([`${f0},${c0}`]);
  for (const [f, c] of van) for (const s of [-1, 1]) {
    const n = !tapa(f, c + s) ? cae(f, c + s) : !tapa(f - 1, c) && !tapa(f - 1, c + s) ? f - 1 : -1;
    // Y de un salto, por arriba de una o dos columnas.
    const vuela = (k: number) => (Array.from({ length: k + 1 }, (_, i) => tapa(f - 1, c + i * s)).some(Boolean) ? -1 : cae(f - 1, c + k * s));
    for (const [g, d] of [[n, c + s], [vuela(2), c + 2 * s], [vuela(3), c + 3 * s]]) if (g >= 0 && !vistas.has(`${g},${d}`)) { vistas.add(`${g},${d}`); van.push([g, d]); }
  }
  const columnas = new Set(van.map(([, c]) => c));
  hechas.set(`${f0},${c0}`, columnas);
  return columnas;
}
/** Va hasta ahí. Entre ladrillos, si al bajar quedaría contra uno de dos de alto, salta el hueco. */
export function andar(m: Mundo, j: Jugador, x: number): number {
  const t = pasar(m, j, x), s = t & DER ? 1 : t & IZQ ? -1 : 0;
  if (!s || !j.piso || !m.reglas.fronton!.camino) return t;
  const { tapa } = paso(m), f = Math.floor((j.y + j.h - 2) / T), borde = s > 0 ? j.x : j.x + j.w, c = Math.floor(borde / T);
  // Recién cuando no pisa nada más que el borde.
  const filo = s > 0 ? (c + 1) * T - j.x : borde - c * T;
  const hueco = (k: number) => !tapa(f, c + k * s) && !tapa(f + 1, c + k * s), pared = (k: number) => tapa(f, c + k * s) && !tapa(f - 1, c + k * s);
  return filo <= 5 && hueco(1) && (pared(2) || (hueco(2) && pared(3))) ? t | SALTAR : t;
}
/** ¿Llega a pie hasta ahí? */
export const llegaA = (m: Mundo, j: Jugador, x: number): boolean => alcanza(m, j).has(Math.floor(x / T));
/** Dónde se para quien está en esa columna: sobre los ladrillos que quedan en el piso, si los hay. */
function piso(m: Mundo, x: number): number {
  if (!m.reglas.fronton!.camino) return m.alto - T;
  const { tapa } = paso(m), c = Math.floor(x / T);
  let f = Math.floor(m.alto / T) - 1;
  while (f > 1 && tapa(f - 1, c)) f--;
  return f * T;
}

/** Las casillas que ocupa algún ladrillo, para no revisarlos todos en cada píxel de cada vuelo. */
const grillas = new WeakMap<Mundo, { ladrillos: number; hay: Set<number> }>();
const clave = (x: number, y: number) => Math.floor(y / T) * 1000 + Math.floor(x / T);
function casillas(m: Mundo): Set<number> {
  const v = grillas.get(m);
  if (v?.ladrillos === m.ladrillos.length) return v.hay;
  const hay = new Set<number>();
  for (const l of m.ladrillos) for (let y = l.y; y < l.y + l.h; y += T) for (let x = l.x; x < l.x + l.w; x += T) { hay.add(clave(x, y)); hay.add(clave(l.x + l.w - 1, y)); hay.add(clave(x, l.y + l.h - 1)); hay.add(clave(l.x + l.w - 1, l.y + l.h - 1)); }
  grillas.set(m, { ladrillos: m.ladrillos.length, hay });
  return hay;
}
const cerca = (hay: Set<number>, q: Caja) => hay.has(clave(q.x, q.y)) || hay.has(clave(q.x + q.w, q.y)) || hay.has(clave(q.x, q.y + q.h)) || hay.has(clave(q.x + q.w, q.y + q.h));
/** Sigue el vuelo hasta la altura de la cabeza de quien está parado en el piso. */
function seguir(m: Mundo, x: number, y: number, vx: number, vy: number, rx = 0, ry = 0): Vuelo {
  const c: Caja = { x, y, w: 10, h: 10 }, cierran = m.reglas.fronton!.camino ? paso(m).cierran : null;
  let quedan = m.ladrillos, rompe = LEJOS, abre = LEJOS;
  const hay = casillas(m);
  const pega = (dx: number, dy: number, n: number): boolean => {
    // Ahí todo ocupa casillas enteras: solo puede chocar al entrar en una nueva.
    if (cierran && (dx > 0 ? c.x + c.w : dx < 0 ? c.x : dy > 0 ? c.y + c.h : c.y) % T) return false;
    const q = { ...c, x: c.x + dx, y: c.y + dy }, dan = cerca(hay, q) ? quedan.filter((l) => toca(q, l)) : [];
    if (!dan.length) return paredEn(m, q);
    const roce = (l: Caja) => (dx ? Math.min(q.y + q.h, l.y + l.h) - Math.max(q.y, l.y) : Math.min(q.x + q.w, l.x + l.w) - Math.max(q.x, l.x));
    const uno = dan.sort((a, b) => roce(b) - roce(a))[0];
    quedan = quedan.filter((l) => l !== uno);
    rompe = Math.min(rompe, n);
    if (cierran?.has(uno)) abre = Math.min(abre, n);
    return true;
  };
  for (let n = 1; n < LEJOS; n++) {
    rx += vx; ry += vy;
    while (Math.abs(rx) >= 1) { const s = Math.sign(rx); rx -= s; if (pega(s, 0, n)) { vx *= -1; rx = 0; } else c.x += s; }
    while (Math.abs(ry) >= 1) { const s = Math.sign(ry); ry -= s; if (pega(0, s, n)) { vy *= -1; ry = 0; } else c.y += s; }
    if (vy > 0 && c.y + c.h > piso(m, c.x + 5) - ALTO) return { x: c.x + 5, y: c.y, rx, ry, pasos: n, rompe, abre };
  }
  return { x: c.x + 5, y: c.y, rx: 0, ry: 0, pasos: LEJOS, rompe, abre };
}

/** Cada cuántos píxeles se mira un lugar, y desde cuántos golpes se da por perdido. */
const TRAMO = 8, NUNCA = 12;
/** Cuántos golpes faltan para abrir camino si la pelota baja en cada tramo del piso. Sigue los vuelos a los saltos, por casillas: son muchos, y para elegir el lugar alcanza. */
const golpes = new WeakMap<Mundo, { ladrillos: number; faltan: number[] }>();
function faltan(m: Mundo): number[] {
  const hecho = golpes.get(m);
  if (hecho?.ladrillos === m.ladrillos.length) return hecho.faltan;
  const { tapa, cierran, lejos } = paso(m), an = Math.ceil(m.ancho / T), al = Math.ceil(m.alto / T);
  // 0, libre; 1, tapada; 2, cierra el camino.
  const casilla = Array.from({ length: an * al }, (_, i) => Number(tapa(Math.floor(i / an), i % an)));
  for (const l of cierran) casilla[Math.floor(l.y / T) * an + Math.floor(l.x / T)] = 2;
  const en = (x: number, y: number) => casilla[Math.floor(y / T) * an + Math.floor(x / T)] ?? 1;
  const choca = (x: number, y: number) => Math.max(en(x - 5, y - 5), en(x + 5, y - 5), en(x - 5, y + 5), en(x + 5, y + 5));
  const baja = Array.from({ length: an }, (_, c) => piso(m, c * T + 8) - ALTO - 5), PASO = 4, rapidez = m.reglas.fronton!.vel * T / 60 * m.veloz;
  /** El tramo donde baja; -1 si no se llega a buscarla, y -2 si abre. */
  const cae = (x: number, dx: number, dy: number): number => {
    const x0 = x;
    let y = baja[Math.floor(x / T)];
    for (let n = 1; n < 150; n++) {
      const a = choca(x + dx, y);
      if (a === 2) return -2;
      if (a) dx *= -1; else x += dx;
      const b = choca(x, y + dy);
      if (b === 2) return -2;
      if (b) dy *= -1; else y += dy;
      if (dy > 0 && y >= baja[Math.floor(x / T)]) return x > lejos * T + 12 || Math.abs(x - x0) > n * PASO / rapidez * 0.8 ? -1 : Math.floor(x / TRAMO);
    }
    return -1;
  };
  const tramos = Math.ceil((lejos * T + T) / TRAMO), v: number[] = Array(Math.ceil(m.ancho / TRAMO)).fill(NUNCA), van: number[][] = [];
  for (let k = 2; k < tramos; k++) {
    van[k] = APUNTES.map((d) => { const g = d / FRONTON.borde * FRONTON.angulo; return cae(k * TRAMO + 4, PASO * Math.sin(g), -PASO * Math.cos(g)); });
    if (van[k].includes(-2)) v[k] = 1;
  }
  for (let cambia = true; cambia;) {
    cambia = false;
    for (let k = 2; k < tramos; k++) for (const a of van[k]) if (a >= 0 && v[a] + 1 < v[k]) { v[k] = v[a] + 1; cambia = true; }
  }
  golpes.set(m, { ladrillos: m.ladrillos.length, faltan: v });
  return v;
}
/** Los golpes que ya se probaron sin romper nada: lugar y corrida. Repetirlos daría siempre lo mismo. */
const probados = new WeakMap<Mundo, Map<string, number>>();
const golpe = (x: number, lejos: number) => `${Math.floor(x / TRAMO)},${lejos}`;
/** Cuánto correrse del medio de la pelota para que vuelva hacia un ladrillo y baje cerca. Tras varias devoluciones sin romper nada, prueba otro ángulo: si no, el mismo rebote se repite para siempre. */
function apuntar(m: Mundo, vuelo: Vuelo, enVano: number): number {
  const camino = !!m.reglas.fronton!.camino, exacto = camino && vuelo.pasos < LEJOS, x = vuelo.x, y = exacto ? vuelo.y : piso(m, x) - ALTO - 10;
  const v = m.reglas.fronton!.vel * T / 60 * m.veloz;
  const frente = camino ? paso(m).lejos * T + 12 : 0, quedan = camino ? faltan(m) : [], hechos = probados.get(m);
  const tira = (lejos: number, x: number, y: number, rx: number, ry: number) => {
    const angulo = Math.sign(lejos) * Math.max(FRONTON.minimo, Math.abs(lejos) / FRONTON.borde * FRONTON.angulo);
    return seguir(m, x - 5, y, v * Math.sin(angulo), -v * Math.cos(angulo), rx, ry);
  };
  const perdida = (f: Vuelo, x: number) => f.x > frente || Math.abs(f.x - x) > f.pasos * 0.8;
  const vuelos = APUNTES.map((lejos) => ({ lejos, f: tira(lejos, x, y, exacto ? vuelo.rx : 0, exacto ? vuelo.ry : 0) }));
  // Si ninguno abre, se mira también el golpe que sigue, con el vuelo exacto.
  const directo = vuelos.some(({ f }) => f.abre < LEJOS && !perdida(f, x));
  const despues = (f: Vuelo) => (directo || f.pasos >= LEJOS || perdida(f, x) ? LEJOS : Math.min(...APUNTES.map((l) => { const g = tira(l, f.x, f.y, f.rx, f.ry); return perdida(g, f.x) ? LEJOS : g.abre; })));
  const notas = vuelos.map(({ lejos, f }) => {
    if (!camino) return { lejos, nota: f.rompe * 2 + Math.abs(f.x - x) * 0.5 + Math.abs(lejos) };
    // Que abra o que baje donde falten menos golpes; nunca del otro lado ni donde no se llega a tiempo.
    const sigue = f.abre < LEJOS ? LEJOS : despues(f), van = hechos?.get(golpe(x, lejos)) ?? 0;
    return { lejos, nota: (f.abre < LEJOS ? f.abre * 2 : sigue < LEJOS ? (f.pasos + sigue) * 2 : 600 + 300 * (quedan[Math.floor(f.x / TRAMO)] ?? NUNCA) + f.pasos * 2) + Math.abs(lejos) + van * 500 + (perdida(f, x) ? 6000 : 0) };
  }).sort((a, b) => a.nota - b.nota);
  return notas[camino || enVano < 6 ? 0 : enVano % 5].lejos;
}

/** Cuántas van juntas por el aire para abrir camino, y siempre una menos que los que juegan: con más, unos revientan las de otros. */
const A_LA_VEZ = 2;
/** Lo más que se separan mientras uno vuelve a buscar una pelota, para que entren todos en la pantalla. */
const JUNTOS = 21 * T;
const quieta = (p: Pelota) => !p.vx && !p.vy;
/** Desde cuándo juegan las personas: los bots no largan solos. */
const arranco = new WeakMap<Mundo, number>();

/** Las teclas de quien juega a devolverlas. */
export function cabecear(m: Mundo, j: Jugador, r: Reparto): number {
  const t = saltar(m, j, r);
  // En el aire, no rozar de costado las que esperan: con el cuerpo revientan.
  if (!m.reglas.fronton!.camino || (j.piso && !(t & SALTAR))) return t;
  const roza = (s: number) => m.pelotas.some((p) => quieta(p) && p.y + p.h > j.y - 2 && p.y < j.y + j.h + 4 && (s > 0 ? p.x >= j.x + 6 && p.x < j.x + j.w + 5 : p.x + p.w <= j.x + 6 && p.x + p.w > j.x - 5));
  return t & ~((roza(1) ? DER : 0) | (roza(-1) ? IZQ : 0));
}
function saltar(m: Mundo, j: Jugador, r: Reparto): number {
  const t = devolver(m, j, r);
  // Quien quedó parado sobre otro sin tener que subir no lo deja moverse: se baja.
  if (!t && m.reglas.fronton!.camino && larga.get(m) !== j.id && j.piso && vivosDe(m).some((q) => q !== j && Math.abs(q.y - j.y - j.h) < 2 && Math.abs(q.x - j.x) < j.w)) return andar(m, j, j.x + (m.pelotas.some((p) => quieta(p) && p.x > j.x) ? 20 : -20));
  // Que un salto para pasar a otro no largue las que esperan arriba.
  const va = m.jugadores.find((q) => q.id === larga.get(m)), x = meta.get(m);
  if (!t && m.reglas.fronton!.camino && va && va !== j && x !== undefined && Math.abs(va.x - x) < 24 && Math.abs(j.x - x) < 14) return andar(m, j, j.x + (j.x < x ? -20 : 20));
  if (!m.reglas.fronton!.camino || !(t & SALTAR) || !j.piso || va === j && (x === undefined || Math.abs(j.x - x) < 14)) return t;
  // Desde un pozo, contra el ladrillo de al lado, se sube igual si no hay ninguna justo arriba.
  const s = t & DER ? 1 : t & IZQ ? -1 : 0, pozo = !!s && piso(m, cx(j) + s * 14) < j.y + j.h - 2;
  return m.pelotas.some((p) => quieta(p) && Math.abs(cx(p) - cx(j)) < (pozo ? 12 : 32) && j.y - p.y - p.h < 25) ? t & ~SALTAR : t;
}
/** Quién está largando una. */
const larga = new WeakMap<Mundo, number>();
/** Desde dónde la larga: los demás le dejan el lugar. */
const meta = new WeakMap<Mundo, number>();
/** Cuándo hubo una en el aire por última vez, y cuántos pasos se le deja la suya a una persona. */
const volaba = new WeakMap<Mundo, number>(), PACIENCIA = 480;
function devolver(m: Mundo, j: Jugador, r: Reparto): number {
  if (!planes.has(m)) planes.set(m, new Map());
  const hay = planes.get(m)!, vivos = m.presentes().filter((q) => !q.dentro), vuelan = m.pelotas.filter((p) => !quieta(p));
  let vana = vanas.get(m);
  if (vana?.ladrillos !== m.ladrillos.length) { vanas.set(m, vana = { ladrillos: m.ladrillos.length, van: 0 }); probados.set(m, new Map()); }
  for (const p of vuelan) {
    // Mientras alguien la lleva en el salto no vuela sola: se cuenta de nuevo al soltarla.
    const llevada = m.reglas.fronton!.constante && m.jugadores.some((q) => q.id === p.de && q.vy < 0 && Math.abs(cx(q) - cx(p)) < 14 && q.y - p.y - p.h < 3 && q.y + q.h > p.y);
    const como = `${p.vx},${p.vy},${m.ladrillos.length}${llevada ? 'a' : ''}`, antes = hay.get(p);
    if (antes?.clave === como) { antes.vuelo.pasos--; continue; }
    if (p.vy < 0 && antes?.sube === false) {
      vana!.van++;
      const hechos = probados.get(m)!, g = golpe(antes.vuelo.x, antes.corrida);
      hechos.set(g, (hechos.get(g) ?? 0) + 1);
    }
    const camino = !!m.reglas.fronton!.camino, vuelo = camino ? seguir(m, p.x, p.y, p.vx, p.vy, p.rx, p.ry) : seguir(m, p.x, p.y, p.vx, p.vy);
    hay.set(p, { clave: como, vuelo, corrida: apuntar(m, vuelo, vana!.van), sube: p.vy < 0, de: antes?.de ?? 0 });
  }
  // La que baja primero elige a quien la tiene más cerca. A una persona se le deja si ya va para ahí.
  if (vuelan.length || !volaba.has(m)) volaba.set(m, m.tick);
  const libres = [...vivos], mias = new Map<Jugador, Pelota>();
  for (const p of [...vuelan].sort((a, b) => hay.get(a)!.vuelo.pasos - hay.get(b)!.vuelo.pasos)) {
    const plan = hay.get(p)!, x = plan.vuelo.x, d = (q: Jugador) => Math.abs(cx(q) - x) - (plan.de === q.id ? 16 : 0);
    const va = (q: Jugador) => r.son(q) || Math.abs(cx(q) - x) < 14 || (q.s !== 0 && Math.sign(x - cx(q)) === q.s && Math.abs(cx(q) - x) < plan.vuelo.pasos);
    const [q] = libres.filter(va).sort((a, b) => d(a) - d(b));
    if (!q) continue;
    plan.de = q.id;
    libres.splice(libres.indexOf(q), 1);
    mias.set(q, p);
  }
  const mia = mias.get(j);
  if (mia) {
    const { vuelo, corrida } = hay.get(mia)!, x = vuelo.x - corrida - j.w / 2;
    // Un píxel de más ya tuerce el tiro.
    return Math.abs(j.x - x) < 1 ? 0 : m.reglas.fronton!.camino && j.piso && Math.abs(j.x - x) < 6 ? hacia(j, x, 0.5) || andar(m, j, x) : andar(m, j, x);
  }
  if (m.reglas.fronton!.camino) {
    // El cuerpo la revienta: quien no la va a buscar se corre.
    const encima = vuelan.find((p) => Math.abs(hay.get(p)!.vuelo.x - cx(j)) < 16 && hay.get(p)!.vuelo.pasos < 40);
    if (encima) return andar(m, j, j.x + (cx(j) < hay.get(encima)!.vuelo.x ? -20 : 20));
  }
  // Con una en el aire, el que quedó muy atrás se acerca: si no, el borde de la cámara frena a quien la va a buscar.
  if (m.reglas.fronton!.camino && vuelan.length && Math.max(...vuelan.map((p) => hay.get(p)!.vuelo.x), paso(m).lejos * T - T) - cx(j) > JUNTOS && llegaA(m, j, cx(j) + T)) return andar(m, j, j.x + 20);
  if (larga.get(m) === j.id) larga.delete(m);
  return largar(m, j, r, libres, vuelan.length, Math.min(...vuelan.map((p) => hay.get(p)!.vuelo.pasos)));
}

/** Larga otra de las que esperan, si no hay demasiadas en el aire ni una por caer. */
function largar(m: Mundo, j: Jugador, r: Reparto, libres: Jugador[], van: number, cae: number): number {
  let esperan = m.pelotas.filter(quieta);
  if (!esperan.length || van >= (m.reglas.fronton!.camino ? Math.min(A_LA_VEZ, m.presentes().length - 1) : m.presentes().length) || (van && cae < 60)) return 0;
  if (r.sala && !m.pelotas.some((p) => p.toques) && m.pelotas.length === (m.reglas.fronton!.camino ? 8 : 4)) {
    if (!arranco.has(m)) arranco.set(m, m.tick);
    if (m.tick - arranco.get(m)! < r.espera * 4) return 0;
  }
  const camino = !!m.reglas.fronton!.camino, mios = libres.filter((q) => r.son(q) && (!camino || esperan.some((p) => llegaA(m, q, cx(p))))), alta = (p: Pelota) => camino && desde(m, p) < 0;
  // Desde el piso no se llega: primero las que tienen ladrillos abajo y, si no quedan, uno sube a la cabeza de otro.
  if (esperan.every(alta)) return !van && camino && !vivosDe(m).some((q) => esperan.some((p) => llegaA(m, q, cx(p)))) ? volver(m, j, r, esperan) : trepar(m, j, r, esperan);
  if (camino && !van && !vivosDe(m).some((q) => esperan.some((p) => llegaA(m, q, cx(p))))) return volver(m, j, r, esperan);
  esperan = esperan.filter((p) => !alta(p));
  // La que ya tiene una persona al lado es de ella: el bot busca otra y, si no hay, le deja el lugar.
  if (camino && r.sala && m.tick - (volaba.get(m) ?? m.tick) < PACIENCIA) {
    const suya = (p: Pelota) => vivosDe(m).find((q) => !r.son(q) && Math.abs(q.x - desde(m, p)) < 24), otras = esperan.filter((p) => !suya(p));
    const cerca = esperan.find((p) => suya(p) && Math.abs(j.x - desde(m, p)) < 24);
    if (!otras.length) return cerca ? andar(m, j, j.x + (j.x < suya(cerca)!.x ? -20 : 20)) : 0;
    esperan = otras;
  }
  // Siendo dos, las de atrás van primero: después, sin ladrillos abajo, harían falta los dos para alcanzarlas. Salvo que haya una justo arriba.
  const atras = camino && m.presentes().length === 2;
  const par = mios.flatMap((q) => esperan.map((p) => ({ q, p, d: Math.abs(cx(q) - cx(p)) + (atras && Math.abs(cx(q) - cx(p)) > 10 ? p.x : 0) }))).sort((a, b) => a.d - b.d)[0];
  if (par?.q !== j) {
    // El borde de la cámara no deja volver a buscarla con alguien muy adelante: el que está lejos se acerca.
    const lejos = camino && par ? cx(j) - cx(par.p) : 0;
    return Math.abs(lejos) > JUNTOS && llegaA(m, j, cx(j) - Math.sign(lejos) * T) ? andar(m, j, j.x - Math.sign(lejos) * 20) : 0;
  }
  larga.set(m, j.id);
  const x = camino ? desde(m, par.p) : cx(par.p) - j.w / 2 + (cx(par.p) < m.ancho / 2 ? -3 : 3);
  meta.set(m, x);
  // Contra el borde de un ladrillo más alto: hay que subirse.
  if (camino && j.piso && Math.abs(j.x - x) > 1 && Math.abs(j.x - x) < 8 && Math.min(piso(m, x + 1), piso(m, x + 10)) < j.y + j.h - 2) return (j.x < x ? DER : IZQ) | (m.tick % 2 ? SALTAR : 0);
  return camino && j.piso && Math.abs(j.x - x) < 8 && hacia(j, x, 1) || Math.abs(j.x - x) > 2 ? (camino && Math.abs(j.x - x) < 8 && hacia(j, x, 1)) || andar(m, j, x) : j.piso ? (m.tick % 2 ? SALTAR : 0) : SALTAR;
}

/** Desde dónde se le llega de un salto, aunque sea parado en la punta de un ladrillo de al lado y sin tocar otra; -1 si de ningún lado. */
function desde(m: Mundo, p: Pelota): number {
  const llega = (x: number) => x >= T && Math.min(piso(m, x + 1), piso(m, x + 10)) - ALTO - p.y - p.h <= 24 && !m.pelotas.some((o) => o !== p && quieta(o) && o.x < x + 13 && x - 1 < o.x + o.w);
  for (const d of [-3, 3, -5, 5, -1, 1, -7, 7, -8, 8]) if (llega(p.x - 1 + d)) return p.x - 1 + d;
  return -1;
}
/** El bot hace de escalón y sube la persona; entre iguales, el de número más bajo. Todos lo ven igual, sin hablarse. */
function dupla(r: Reparto, gente: Jugador[]): Jugador[] {
  const esBot = (q: Jugador) => (r.sala ? r.son(q) : !r.son(q));
  // El que ya está parado sobre otro es el que sube.
  const arriba = (q: Jugador) => gente.some((o) => o !== q && Math.abs(o.y - q.y - q.h) < 2 && Math.abs(o.x - q.x) < 12);
  return gente.sort((a, b) => Number(arriba(a)) - Number(arriba(b)) || Number(esBot(b)) - Number(esBot(a)) || a.id - b.id);
}
/** Uno se para abajo de la pelota y otro le salta desde la cabeza. */
function trepar(m: Mundo, j: Jugador, r: Reparto, esperan: Pelota[]): number {
  const p = esperan.sort((a, b) => b.x - a.x)[0], x = cx(p) - j.w / 2;
  const llegan = vivosDe(m).filter((q) => llegaA(m, q, cx(p))), [base, sube] = dupla(r, llegan);
  // Uno solo no alcanza: los que quedaron del otro lado de una pared la pasan ayudándose.
  if (llegan.length === 1) return j === base ? 0 : volver(m, j, r, esperan);
  return sube ? escalon(m, j, base, sube, x, (q) => (Math.abs(q.x - x - 3) > 2 ? pasar(m, q, x + 3) : q.piso ? (m.tick % 2 ? SALTAR : 0) : SALTAR)) : 0;
}
/** Quedaron todos del otro lado de una pared de dos ladrillos: uno hace de escalón y otro la pasa. */
function volver(m: Mundo, j: Jugador, r: Reparto, esperan: Pelota[]): number {
  const cual = esperan.sort((a, b) => b.x - a.x)[0], izq = cx(cual) < cx(j), hasta = (q: Jugador) => (izq ? Math.min(...alcanza(m, q)) : Math.max(...alcanza(m, q)));
  const lejos = hasta(j), [base, sube] = dupla(r, vivosDe(m).filter((q) => hasta(q) === lejos)), x = izq ? lejos * T : lejos * T + T - j.w;
  return sube ? escalon(m, j, base, sube, x, (q) => (izq ? IZQ : DER) | (q.piso && m.tick % 2 ? 0 : SALTAR)) : 0;
}
/** `base` se para en `x`; `sube` se le trepa a la cabeza y ahí hace `arriba`. */
function escalon(m: Mundo, j: Jugador, base: Jugador, sube: Jugador, x: number, arriba: (j: Jugador) => number): number {
  if (j === base) return Math.abs(j.x - x) > 1.5 ? andar(m, j, x) : 0;
  if (j !== sube) return 0;
  // Lejos, el borde de la cámara no dejaría acomodarse al de abajo.
  if (Math.abs(base.x - x) > 4) return Math.abs(j.x - x) > 5 * T ? andar(m, j, x) : 0;
  larga.set(m, j.id); meta.delete(m);
  const lado = cx(j) < cx(base) ? -1 : 1, encima = j.y + j.h <= base.y + 1;
  if (encima && Math.abs(j.x - base.x) < 9) return arriba(j);
  if (j.piso) return Math.abs(j.x - base.x - lado * 18) > 4 && Math.abs(j.x - base.x) < 14 || Math.abs(j.x - base.x) > 24 ? andar(m, j, base.x + lado * 18) : m.tick % 2 ? SALTAR : 0;
  return encima ? andar(m, j, base.x) | SALTAR : SALTAR;
}
