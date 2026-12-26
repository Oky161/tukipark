// Mundo 9 de "Clásicos": saltar pelotas para que lleguen al jarrón, inclinar vigas con el peso, romper paredes con la cabeza y llevar una pelota por el aire.
import type { Jugador, Mundo } from '../../sim/mundo';
import { PELOTA, T } from '../../sim/constantes';
import { cx, cy } from '../../sim/geometria';
import { DER, IZQ, SALTAR } from '../../sim/teclas';
import type { Bola } from '../../sim/tipos';
import { andar, cabecear, llegaA } from '../cabeceo';
import { hacia, pasar, pulso } from '../andar';
import { alFinal, encimaDe, Hace, pies, Reparto, toma, va, vivos } from './comun';

/** Con la lámpara a la vista, uno sin nadie arriba va a buscarla y los demás esperan donde están. */
function buscar(m: Mundo, j: Jugador, r: Reparto): number {
  const luz = m.jugadores.find((q) => q.id === m.farol.de);
  // Lejos del portal se quedan quietos y la lámpara les pasa por arriba: si se corren todos a la vez, se traban.
  if (!m.abierto && luz && luz !== j && j.x < m.portal.x - 3 * T) return encimaDe(j, luz) ? IZQ : 0;
  if (m.abierto || luz) return alFinal(m, j);
  const libres = vivos(m).filter((q) => !vivos(m).some((o) => o !== q && encimaDe(o, q)));
  const d = (q: Jugador) => Math.abs(cx(q) - m.farol.x - 5);
  return toma(m, r, 'luz', libres.sort((a, b) => d(a) - d(b))) === j.id ? pasar(m, j, m.farol.x - 1) : 0;
}

// ---------- 9-1: el cañón y la ola de saltos ----------
/** Justo para que pase por debajo en lo más alto del salto. */
const viene = (m: Mundo, j: Jugador) => m.bolas.some((b) => {
  const falta = (cx(j) - cx(b)) / b.vx;
  return falta > 0 && falta < 19 && cy(b) > j.y - 4 && cy(b) < pies(j) + 4;
});
function saltarlas(m: Mundo, j: Jugador, r: Reparto): number {
  // En el aire cae donde estaba: correrse alarga lo que tarda en pasar.
  const pronto = m.bolas.some((b) => { const falta = (cx(j) - cx(b)) / b.vx; return falta > -10 && falta < 30; });
  if (j.piso && viene(m, j)) return SALTAR;
  if (pronto) return j.piso ? 0 : SALTAR;
  if (!m.jarron?.golpes) return buscar(m, j, r);
  // Separados, para que nadie quede debajo de otro.
  const lugar = [...vivos(m)].sort((a, b) => a.x - b.x || a.id - b.id).indexOf(j);
  const x = 5 * T + lugar * Math.min(26, 13 * T / m.jugadores.length);
  return va(m, j, x, 5);
}

// ---------- 9-2: la balanza ----------
interface Lados { de: Map<number, -1 | 1>; subio: boolean }
const lados = new WeakMap<Mundo, Lados>();
/** De qué plato es cada uno: las personas, del que tienen más cerca; los bots emparejan. */
function repartir(m: Mundo, r: Reparto): Lados {
  const v = lados.get(m) ?? { de: new Map(), subio: false }, medio = m.ancho / 2;
  lados.set(m, v);
  const gente = vivos(m), va = (s: number) => gente.filter((q) => v.de.get(q.id) === s).length;
  for (const q of gente) if (!r.son(q) && Math.abs(cx(q) - medio) > 5 * T) { v.de.set(q.id, cx(q) < medio ? -1 : 1); v.subio = true; }
  const nuevos = gente.filter((q) => !v.de.has(q.id)).sort((a, b) => a.x - b.x || a.id - b.id);
  nuevos.forEach((q, i) => v.de.set(q.id, i < nuevos.length / 2 ? -1 : 1));
  for (const s of [-1, 1] as const) if (va(s) > va(-s as -1 | 1) + 1) { const q = gente.find((o) => v.de.get(o.id) === s && r.son(o)); if (q) v.de.set(q.id, -s as -1 | 1); }
  return v;
}
/** Hacia dónde conviene inclinar: que llegue despacio a cada punta y con envión a la última. */
function conviene(m: Mundo): -1 | 0 | 1 {
  const b = m.bolas[0], n = m.vigas.length;
  if (!b || !n) return 0;
  // La viga donde está, o la que sigue si va cayendo.
  const k = m.vigas.findIndex((g) => cy(b) < g.y + g.h / 2 + Math.tan(m.inclina * Math.PI / 180) * (cx(b) - cx(g)) && cx(b) > g.x - 6 && cx(b) < g.x + g.w + 6);
  if (k < 0) return 0;
  const g = m.vigas[k], s = k % 2 ? -1 : 1, falta = s > 0 ? g.x + g.w - cx(b) : cx(b) - g.x;
  // Lo que va a ganar mientras la gente reacciona.
  const v = (b.vx + Math.sin(m.inclina * Math.PI / 180) * PELOTA.cae * 30) * s, quiere = k === n - 1 ? 2 : 0.24 + falta * 0.006;
  return v < quiere - 0.08 ? s : v > quiere + 0.08 ? (-s as -1 | 1) : 0;
}
function balanza(m: Mundo, j: Jugador, r: Reparto): number {
  if (m.dianas.every((d) => d.activo)) return buscar(m, j, r);
  const v = repartir(m, r), s = v.de.get(j.id)!, gente = vivos(m), deLado = (l: number) => gente.filter((q) => v.de.get(q.id) === l);
  // Los bots de la sala no arrancan sin alguien subido.
  const empieza = !r.sala || v.subio, son = deLado(s), par = Math.min(son.length, deLado(-s).length);
  const i = son.sort((a, b) => (cx(a) - cx(b)) * -s || a.id - b.id).indexOf(j), medio = m.ancho / 2;
  const x = (lejos: number) => medio + s * lejos - j.w / 2;
  // El que sobra espera en el medio.
  if (!empieza || i >= par && son.length > par) return camina(m, j, x(3 * T));
  const quiero = conviene(m), sube = quiero === 0 || quiero === s;
  const p = m.plataformas.find((q) => q.plato === s)!;
  return camina(m, j, sube ? Math.max(T, Math.min(m.ancho - T - j.w, x((s > 0 ? p.x - medio : medio - p.x - p.w) + 8 + (par - 1 - i) * 12.5))) : x(medio - 5 * T - 8 - i * 13));
}
/** Camina subiendo de un salto los escalones y el plato. */
function camina(m: Mundo, j: Jugador, x: number): number {
  const t = hacia(j, x, 2);
  if (!t) return 0;
  const s = t === DER ? 1 : -1, frente = { x: s > 0 ? j.x + j.w : j.x - 6, y: j.y, w: 6, h: j.h };
  const choca = (c: { x: number; y: number; w: number; h: number }) => frente.x < c.x + c.w && c.x < frente.x + frente.w && frente.y < c.y + c.h && c.y < pies(j) - 1;
  const celda = m.nivel.mapa[Math.floor((pies(j) - 2) / T)]?.[Math.floor((s > 0 ? j.x + j.w + 4 : j.x - 5) / T)];
  return t | (!j.piso ? SALTAR : celda === '#' || m.plataformas.some(choca) || vivos(m).some((q) => q !== j && choca(q)) ? pulso(m, SALTAR) : 0);
}

// ---------- 9-4: llevarla por el aire ----------
interface Baja { x: number; pasos: number }
/** Dónde y en cuánto llega a la altura `y`, contando lo que rebota en las paredes. */
function cae(m: Mundo, b: Bola, y: number): Baja {
  let { x, vx, vy } = b, alto = b.y, pasos = 0;
  for (; pasos < 200 && !(vy > 0 && alto + b.h >= y); pasos++) {
    vy += PELOTA.cae; x += vx; alto += vy;
    if (x < T || x + b.w > m.ancho - T) { vx *= -0.7; x += vx * 2; }
  }
  return { x: x + b.w / 2, pasos };
}
const suya = new WeakMap<Bola, number>();
/** Se le pega subiendo: a qué altura sobre la cabeza, cuántos pasos antes se salta y cuánto se avanza en ese rato, arrancando de parado. */
const ALTURA = 12, ANTES = 5, CORRE = 3.7;
function llevarla(m: Mundo, j: Jugador, r: Reparto): number {
  if (!m.jarron?.golpes) return buscar(m, j, r);
  const cabeza = m.alto - T - j.h - ALTURA, meta = cx(m.jarron), gente = vivos(m), libres = [...gente];
  const bajan = m.bolas.map((b) => ({ b, ...cae(m, b, cabeza) })).sort((a, b) => a.pasos - b.pasos);
  for (const p of bajan) {
    // Va sola al jarrón: se la deja.
    if (Math.abs(p.x - meta) < 10) continue;
    const lejos = (q: Jugador) => Math.abs(cx(q) - p.x) - (suya.get(p.b) === q.id ? 20 : 0);
    // A una persona se le deja si está ahí o ya va.
    const [q] = libres.filter((o) => r.son(o) || Math.abs(cx(o) - p.x) < 14 || (o.s !== 0 && Math.sign(p.x - cx(o)) === o.s && Math.abs(cx(o) - p.x) < p.pasos)).sort((a, b) => lejos(a) - lejos(b));
    if (!q) continue;
    suya.set(p.b, q.id);
    libres.splice(libres.indexOf(q), 1);
    if (q !== j) continue;
    // Cuánto tarda en volver a bajar, y con qué velocidad tiene que salir para caer en el jarrón o lo más cerca posible.
    const vuelo = 2 * PELOTA.cabeza / PELOTA.cae, justo = (meta - p.x) / vuelo;
    // Vuela más rápido de lo que se camina: solo se la manda lejos si va al jarrón o si otro bot llega a la siguiente.
    const proxima = p.x + Math.sign(justo) * 1.35 * vuelo;
    const lleno = Math.abs(justo) <= 1.35 || gente.some((o) => o !== j && !r.son(o) && Math.abs(cx(o) - proxima) < p.pasos + vuelo * 0.85), tope = lleno ? 1.35 : 0.85;
    const sale = Math.max(-tope, Math.min(tope, justo));
    const s = sale < -0.4 ? -1 : sale > 0.4 ? 1 : 0, corrida = Math.max(-7, Math.min(7, (sale - s * PELOTA.guia) / 0.053));
    const x = p.x - corrida - j.w / 2 - s * CORRE, lado = s > 0 ? DER : s < 0 ? IZQ : 0;
    if (p.pasos <= ANTES || !j.piso) return Math.abs(cx(j) - p.x) < 16 ? SALTAR | lado : pasar(m, j, x);
    return Math.abs(j.x - x) < 1 ? 0 : Math.abs(j.x - x) < 16 ? hacia(j, x, 0.5) : pasar(m, j, x);
  }
  // A quien no le toca ninguna se corre de donde bajan y del jarrón, repartido en el camino.
  const cerca = bajan.find((p) => Math.abs(p.x - cx(j)) < 22 && p.pasos < 60);
  if (cerca) { const s = cx(j) < 3 * T ? 1 : cx(j) > m.ancho - 3 * T ? -1 : Math.sign(cx(j) - cerca.x) || 1; return s > 0 ? DER : IZQ; }
  const k = [...gente].sort((a, b) => a.x - b.x || a.id - b.id).indexOf(j), n = gente.length;
  const x = n === 1 ? 15 * T : 5 * T + k * (12 * T) / (n - 1);
  return Math.abs(j.x - x) < 8 || bajan.some((p) => p.pasos < 60 && (p.x - cx(j)) * (p.x - x) < 0) ? 0 : pasar(m, j, x);
}

// ---------- 9-3: abrir camino ----------
const paredes: Hace = (m, j, r) => {
  const sigue = (x: number) => llegaA(m, j, x);
  // Parado sobre los ladrillos que cuelgan contra la pared del portal: baja para atrás.
  if ((m.abierto || m.farol.de >= 0) && pies(j) <= 5 * T && j.x > m.portal.x - 5 * T) return IZQ;
  if (m.abierto || m.farol.de >= 0) return !sigue(cx(m.portal)) ? cabecear(m, j, r) : j.x < m.portal.x - 5 * T && (m.abierto || m.farol.de === j.id) ? andar(m, j, m.portal.x) : alFinal(m, j);
  const van = vivos(m).filter((q) => llegaA(m, q, m.farol.x + 5));
  const d = (q: Jugador) => Math.abs(cx(q) - m.farol.x - 5);
  if (van.length && toma(m, r, 'luz', van.sort((a, b) => d(a) - d(b))) === j.id) return andar(m, j, m.farol.x - 1);
  return cabecear(m, j, r);
};

export const MUNDO_9: Record<string, Hace> = { 'clasico-9-1': saltarlas, 'clasico-9-2': balanza, 'clasico-9-3': paredes, 'clasico-9-4': llevarla };
