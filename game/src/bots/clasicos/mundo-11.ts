// "Clásicos", mundo 11: la solución de cada nivel. En 11-1 y 11-3 se guardan unos a otros a tiros; en 11-2 y 11-4 se aspiran.
import { CAIDA_MAX, GRAVEDAD } from '../../sim/constantes';
import { cadena as adentro, guardado } from '../../sim/sistemas/pistola';
import { ACCION, DER, IZQ, SALTAR } from '../../sim/teclas';
import { hacia, montar, pasar, pulso } from '../andar';
import { T } from '../equipo';
import { alFinal, cerca, encimaDe, enFila, hace, Hace, pies, Reparto, salta, sobre, vivos } from './comun';
import type { Jugador, Mundo } from '../../sim/mundo';

/** Los que están afuera: ni guardados, ni en el portal. */
const libres = (m: Mundo) => vivos(m).filter((q) => !q.en);
const lados = { [-1]: IZQ, 1: DER };
const orden = (a: Jugador, b: Jugador) => a.x - b.x || a.id - b.id;

// ---------- Papeles de a dos ----------
/** Quién se hizo cargo de cada papel, y si fue un bot de la sala. Lo ven todos, como se ve en la pantalla. */
const cargos = new WeakMap<Mundo, Map<string, { id: number; sala: boolean }>>();
/** Acá los papeles van de a dos: el que no lo toma hace la otra mitad, así que siempre hay que saber de quién es.
 * Mientras no lo tome nadie, se cuenta con el primero de `fila` del otro grupo. Los bots no saben qué decidió una persona: si pasa un rato, lo toman igual.
 * `visto`: a quién se lo ve ya haciéndolo. A una persona así la esperan `veces` más. */
function toma(m: Mundo, r: Reparto, que: string, fila: Jugador[], espera = r.espera, visto?: (q: Jugador) => boolean, veces = 5): number | null {
  const de = cargos.get(m) ?? new Map<string, { id: number; sala: boolean }>(), va = de.get(que), suyos = fila.filter(r.son);
  cargos.set(m, de);
  if (va && fila.some((q) => q.id === va.id) && (va.sala || !r.sala)) return va.id;
  const hacen = r.sala && visto ? fila.find((q) => !r.son(q) && visto(q)) : undefined, otro = hacen ?? fila.find((q) => !r.son(q));
  if (hacen) espera = veces * r.espera;
  if (!suyos.length || (!hace(m, r, que, espera) && otro)) return otro?.id ?? null;
  de.set(que, { id: suyos[0].id, sala: !!r.sala });
  return suyos[0].id;
}
/** Le toca a quien quedó en la punta: si es de este reparto va enseguida, y si no, el que sigue espera. */
const punta = (m: Mundo, r: Reparto, que: string, fila: Jugador[], visto?: (q: Jugador) => boolean) => toma(m, r, que, fila, r.son(fila[0]) ? 0 : r.espera, visto);

// ---------- La pistola ----------
/** ¿Está en su lugar? Ya mirando para `s` alcanza con estar cerca: darse vuelta corre un píxel, y no tiene que volver por eso. */
const listo = (j: Jugador, x: number, s: 1 | -1) => Math.abs(j.x - x) <= (j.dir === s ? 9 : 2);
/** Mira hacia `s` y dispara, de a un tiro. */
const tirar = (m: Mundo, j: Jugador, s: 1 | -1): number => (j.dir !== s ? lados[s] : m.disparos.some((d) => d.de === j.id) ? 0 : pulso(m, ACCION));
/** Salta y dispara cuando los pies están a la altura `y`, o hasta cuatro píxeles más abajo. */
const tirarSaltando = (m: Mundo, j: Jugador, s: 1 | -1, y: number): number => {
  if (j.dir !== s) return lados[s];
  if (m.disparos.some((d) => d.de === j.id)) return 0;
  if (j.piso) return pulso(m, SALTAR);
  // El tiro sale después de moverse: cuenta dónde va a estar.
  const luego = pies(j) + j.vy;
  return Math.min(pies(j), luego) >= y && Math.max(pies(j), luego) <= y + 4 ? ACCION : j.vy < 0 ? SALTAR : 0;
};
/** Los guardados se cuentan como uno: entre todos los de `van`, lleva a que queden `quedan` afuera, y si son dos, que uno esté vacío.
 * `suelta`: hacia dónde tira quien suelta a alguien, para que aparezca en un lugar firme. `null` si ya están así. */
function ordenar(m: Mundo, j: Jugador, r: Reparto, van: Jugador[], quedan: 1 | 2, suelta: 1 | -1): number | null {
  const largo = (q: Jugador) => adentro(m, q).length, vacios = van.filter((q) => !guardado(m, q));
  if (van.length === quedan && (quedan === 1 || vacios.length)) return null;
  if (van.length > quedan && vacios.length) {
    // Tira uno vacío al que más lleva: así no queda nadie sin poder guardar. Y tira el que lo tiene al lado, para no darle a otro.
    const blanco = [...van].sort((a, b) => largo(b) - largo(a) || a.id - b.id)[0];
    const quien = toma(m, r, 'guarda', vacios.filter((q) => q !== blanco && !van.some((o) => o !== q && o !== blanco && (o.x - q.x) * (o.x - blanco.x) < 0)).sort((a, b) => b.id - a.id));
    if (quien !== j.id) return 0;
    // Parado encima, el tiro le pasa por arriba: baja primero.
    if (pies(j) <= blanco.y + 4 && Math.abs(j.x - blanco.x) < 14) return IZQ;
    // Muy pegados no tiene adónde darse vuelta: se separa un poco.
    return j.piso ? tirar(m, j, blanco.x >= j.x ? 1 : -1) : 0;
  }
  const quien = toma(m, r, 'suelta', van.filter((q) => guardado(m, q)).sort((a, b) => largo(a) - largo(b) || a.id - b.id));
  return quien === j.id && j.piso ? tirar(m, j, suelta) : 0;
}
/** ¿Le pega si tira ahora? `q` viene cayendo hacia él. */
function daEnElAire(j: Jugador, q: Jugador): boolean {
  const s = q.x > j.x ? 1 : -1, lejos = s > 0 ? q.x - j.x - j.w : j.x - q.x - q.w;
  let y = q.y, vy = q.vy;
  for (let k = 0; k < Math.round(lejos / 3); k++) { vy = Math.min(vy + GRAVEDAD, CAIDA_MAX); y += vy; }
  return y + 1 < j.y + 9 && j.y + 5 < y + q.h - 1;
}

/** Al portal. Quien lleva guardado al de la lámpara va primero: vale como si la trajera.
 * Un bot de la sala suelta antes a las personas que lleva, pasando `x`, con la pared del fondo ya a la vista: si no, ganarían sin tocar nada. */
const fin = (m: Mundo, j: Jugador, r: Reparto, x: number): number => (r.sala && adentro(m, j).some((q) => !r.son(q)) ? (j.x < x ? DER : j.piso ? tirar(m, j, 1) : 0)
  : !m.abierto && adentro(m, j).some((q) => q.id === m.farol.de) ? pasar(m, j, m.portal.x + 2) : alFinal(m, j));

/** 11-1: por el hueco pasa el tiro y no el cuerpo. Van todos guardados menos uno, y al último lo trae quien ya pasó. */
const HUECO = 17 * T, FLOTA = 22 * T, POZO = 28 * T, LEJOS = 31 * T, PISO1 = 13 * T;
const hueco: Hace = (m, j, r) => {
  const van = libres(m), izq = van.filter((q) => q.x < HUECO), medio = van.filter((q) => q.x > HUECO && q.x < LEJOS - 11), del = van.filter((q) => q.x >= LEJOS - 11);
  if (j.x < HUECO) {
    const k = ordenar(m, j, r, izq, 1, -1);
    if (k !== null) return k;
    if (!guardado(m, j)) return medio.length ? (Math.abs(j.x - HUECO + 40) > 6 ? pasar(m, j, HUECO - 40) : pulso(m, SALTAR)) : 0;
    return j.piso && !listo(j, HUECO - 40, 1) ? hacia(j, HUECO - 40) : tirarSaltando(m, j, 1, PISO1 - 15);
  }
  if (j.x >= LEJOS - 11) {
    if (!medio.length) return fin(m, j, r, LEJOS + 64);
    // El que cruzó trae al que quedó, que lleva a los demás.
    if (guardado(m, j) || toma(m, r, 'cruzo', del.filter((q) => !guardado(m, q))) !== j.id) return fin(m, j, r, LEJOS + 64);
    return j.piso && listo(j, LEJOS + 20, -1) ? tirar(m, j, -1) : hacia(j, LEJOS + 20);
  }
  if (izq.length) {
    if (medio.every((q) => guardado(m, q))) return ordenar(m, j, r, medio, 2, -1) ?? 0;
    const trae = toma(m, r, 'trae', medio.filter((q) => !guardado(m, q)).sort(orden));
    if (trae !== j.id) return 0;
    return j.piso && !listo(j, HUECO + 56, -1) ? pasar(m, j, HUECO + 56) : tirarSaltando(m, j, -1, PISO1 - 15);
  }
  if (del.length) return cerca(j, POZO - 8, 5) ? 0 : pasar(m, j, POZO - 8);
  const k = ordenar(m, j, r, medio, 2, -1);
  if (k !== null) return k;
  const sube = toma(m, r, 'sube', medio.filter((q) => !guardado(m, q)).sort((a, b) => Number(b.id === m.farol.de) - Number(a.id === m.farol.de) || a.id - b.id)), abajo = medio.find((q) => q.id !== sube)!;
  if (sube === null || !abajo) return 0;
  // Primero la lámpara, desde la cabeza del otro; después el pozo, igual.
  const x = m.farol.de < 0 ? FLOTA - 16 : POZO - 5;
  if (sube !== j.id) return cerca(j, x, 1) ? 0 : Math.abs(j.x - x) > 14 ? pasar(m, j, x) : hacia(j, x);
  if (salta.has(j)) { if (!j.piso) return DER | (j.vy < 0 ? SALTAR : 0); salta.delete(j); }
  // Si quedó adelante, sale de abajo del cubo: ahí el otro no puede saltarlo.
  if (m.farol.de >= 0 && j.piso && pies(j) >= PISO1 && j.x > abajo.x && j.x < x - 43) return DER;
  if (encimaDe(j, abajo) && j.piso) {
    if (!cerca(abajo, x, 2)) return 0;
    if (j.x < abajo.x + (m.farol.de < 0 ? 0 : 6)) return DER;
    salta.add(j);
    return DER | SALTAR;
  }
  // Quedó sobre el cubo.
  if (j.piso && pies(j) < PISO1 - 16) return m.farol.de < 0 ? hacia(j, m.farol.x) | pulso(m, SALTAR) : DER;
  return cerca(abajo, x, 2) && abajo.piso ? montar(m, j, abajo) : j.x > x - 30 && j.x < x + 16 ? pasar(m, j, x - 30) : 0;
};

/** 11-3: cruza los cubos uno solo, con todos guardados. */
const REPISA = 13 * T, COLUMNA = 27 * T, PUAS = 31 * T, BAJO = 36 * T, SALA = 43 * T;
const cubos: Hace = (m, j, r) => {
  const van = libres(m), atras = van.filter((q) => q.x < COLUMNA - 11), arriba = van.filter((q) => q.x >= COLUMNA - 11 && q.x < BAJO - 11), abajo = van.filter((q) => q.x >= BAJO - 11);
  if (j.x < COLUMNA - 11) {
    const k = atras.every((q) => pies(q) > 11 * T + 8) || atras.every((q) => pies(q) === 11 * T) ? ordenar(m, j, r, atras, 1, -1) : null;
    if (k !== null) return k;
    const caja = m.bloques[0];
    if (pies(j) > 11 * T + 8 && caja.x < REPISA - T - 1) return j.x > caja.x ? pasar(m, j, caja.x - 20) : DER;
    if (pies(j) > 11 * T && j.x < REPISA) return DER | (j.piso ? (encimaDe(j, caja as unknown as Jugador) ? pulso(m, SALTAR) : j.x + j.w >= caja.x - 3 ? pulso(m, SALTAR) : 0) : j.vy < 0 ? SALTAR : 0);
    return DER | (j.piso ? (j.x >= 21 * T - 14 ? pulso(m, SALTAR) : 0) : j.vy < 0 ? SALTAR : 0);
  }
  if (j.x < BAJO - 11) {
    if (!j.piso) return j.x > PUAS - 8 || pies(j) > 8 * T ? DER | (j.vy < 0 ? SALTAR : 0) : DER;
    if (guardado(m, j)) return cerca(j, PUAS - 24, 4) ? tirar(m, j, 1) : hacia(j, PUAS - 24, 3);
    // Vacío: se tira cuando abajo hay uno vacío esperándolo en el borde.
    const espera = abajo.find((q) => !guardado(m, q) && q.piso && Math.abs(q.x - BAJO - 2) < 5 && q.dir < 0);
    return espera && m.farol.de >= 0 ? DER | (j.x > PUAS - 5 ? SALTAR : 0) : cerca(j, PUAS - 24, 4) ? 0 : hacia(j, PUAS - 24, 3);
  }
  if (!arriba.length) return fin(m, j, r, SALA + 40);
  const vacios = abajo.filter((q) => !guardado(m, q)), ataja = toma(m, r, 'ataja', vacios, r.espera, (q) => q.x < SALA);
  if (ataja === j.id) {
    const cae = arriba.find((q) => !q.piso && q.x > PUAS);
    if (j.x > BAJO + 30 && !cae) return pasar(m, j, BAJO + 2);
    if (j.x !== BAJO + 2 && !cae) return hacia(j, BAJO + 2, 1) || (j.dir > 0 ? IZQ : 0);
    return j.dir > 0 ? IZQ : cae && daEnElAire(j, cae) ? pulso(m, ACCION) : 0;
  }
  if (!vacios.length) {
    // Para soltar a quien lleva pasa a la otra sala: ahí el tiro choca con la pared y no sobre las púas.
    if (toma(m, r, 'suelta', abajo) !== j.id) return 0;
    return j.x < SALA + 30 || (j.piso && !listo(j, SALA + 40, -1)) ? hacia(j, SALA + 40) : tirarSaltando(m, j, -1, 13 * T - 22);
  }
  return j.x < SALA + 14 ? hacia(j, SALA + 40) : 0;
};

// ---------- La aspiradora ----------
/** Mira hacia `s` y aspira. */
const chupar = (j: Jugador, s: 1 | -1): number => (j.dir !== s ? lados[s] : ACCION);
/** De quién es el turno de traer: del último que pasó. Los demás siguen, y así no se traban en un pasillo. */
const turno = (m: Mundo, r: Reparto, que: string, fila: Jugador[], x: number) => (fila[0] ? punta(m, r, `${que}${fila[0].id}`, fila, (q) => trae(q, x)) : null);
/** ¿Está en `x`, mirando atrás? */
const trae = (q: Jugador, x: number): boolean => q.dir < 0 && listo(q, x, -1);
/** El que trae se para en `x`, en el borde, mira atrás y aspira. Con el otro ya pegado retrocede sin soltarlo, hasta que tenga piso abajo. */
const traer = (m: Mundo, j: Jugador, x: number): number => (j.dir < 0 && m.aspirados.some((a) => a.j === j && a.m && j.x - a.m.x - a.m.w <= 1 && pies(j) === a.m.y + a.m.h) ? ACCION | (j.x < x + 20 ? DER : 0) : !listo(j, x, -1) ? (Math.abs(j.x - x) > 8 ? pasar(m, j, x) : hacia(j, x)) : chupar(j, -1));

/** 11-2: los traen de a uno por arriba de las púas, después el escalón y el pozo del pasillo. */
const PUAS2 = [5 * T, 8 * T], ESCALON = 16 * T, BOCA = 26 * T, SIGUE = 27 * T, ALTO2 = 11 * T;
const aire: Hace = (m, j, r) => {
  const van = vivos(m).sort(orden), repisa = van.filter((q) => q.x < PUAS2[1] - 11), piso = van.filter((q) => q.x >= PUAS2[1] - 11 && pies(q) > ALTO2 && q.x < ESCALON), alto = van.filter((q) => pies(q) <= ALTO2 && q.x > ESCALON - 12 && q.x < SIGUE - 11), pasaron = van.filter((q) => q.x >= SIGUE - 11);
  // Cayó en la cabeza de quien trae: sigue, que ahí no lo pueden aspirar.
  if (j.x > PUAS2[1] - T && repisa.includes(j) && piso.some((q) => encimaDe(j, q))) return DER;
  if (repisa.includes(j)) return j.x >= PUAS2[0] - 4 ? 0 : hacia(j, PUAS2[0] - 3 - 13 * repisa.filter((q) => q.x > j.x).length, 1);
  if (piso.includes(j)) {
    if (repisa.length && turno(m, r, 'puas', piso, PUAS2[1] - 2) === j.id) return traer(m, j, PUAS2[1] - 2);
    if (repisa.length) return pasar(m, j, PUAS2[1] + 40 + 14 * (piso.filter((q) => q.x < j.x).length - 1));
    if (alto.length || pasaron.length) {
      // De a uno al pie del escalón: salta y lo suben.
      const primero = piso[piso.length - 1];
      return primero === j ? (j.x < ESCALON - 13 ? DER : pulso(m, SALTAR)) : enFila(m, j, ESCALON - 34);
    }
    // El de más adelante, sin contar a quien ya está sobre otro.
    const base = [...piso].reverse().find((q) => !piso.some((o) => o !== q && encimaDe(q, o))) ?? piso[piso.length - 1], sube = toma(m, r, 'escalon', piso.filter((q) => q !== base).reverse());
    if (j === base) return j.x < ESCALON - 12 ? DER : 0;
    if (sube !== j.id) {
      // Si le tapa el camino al que sube, pasa para atrás.
      const quien = piso.find((q) => q.id === sube);
      return quien && quien.piso && j.x > quien.x && j.x < quien.x + 30 ? pasar(m, j, quien.x - 20) : j.x > ESCALON - 60 && j.piso ? IZQ : 0;
    }
    if (encimaDe(j, base)) return DER | pulso(m, SALTAR);
    return !j.piso && pies(j) < base.y ? DER | (j.vy < 0 ? SALTAR : 0) : base.x >= ESCALON - 13 ? montar(m, j, base) : 0;
  }
  if (alto.includes(j)) {
    if ((piso.length || repisa.length) && turno(m, r, 'alza', alto, ESCALON + 8) === j.id) return traer(m, j, ESCALON + 8);
    if (piso.length || repisa.length) return hacia(j, ESCALON + 44 + 13 * (alto.filter((q) => q.x < j.x).length - 1), 3);
    const primero = alto[alto.length - 1], segundo = alto[alto.length - 2];
    if (j === primero) return j.x < BOCA - 3 - (pasaron.length ? 0 : 10) ? DER : 0;
    // El primero en pasar va por delante de quien lo sostiene.
    if (!pasaron.length && j === segundo) return primero.x < BOCA - 14 || j.x < primero.x - 40 ? enFila(m, j, primero.x - 14) : j.dir < 0 ? DER : ACCION | (m.sostenidos.has(primero) ? DER : 0);
    return j.x < primero.x - 14 * (alto.length - 1 - alto.indexOf(j)) - 2 ? DER : 0;
  }
  if (alto.length || piso.length || repisa.length) return turno(m, r, 'pozo', pasaron, SIGUE + 8) === j.id ? traer(m, j, SIGUE + 8) : hacia(j, SIGUE + 44 + 13 * (pasaron.filter((q) => q.x < j.x).length - 1), 3);
  return alFinal(m, j);
};

/** 11-4: uno lleva la caja por el aire y otro aprieta desde abajo. Después sube, y viajan todos. */
const SALIENTE = 26, FILO = 4 * T, REPISA4 = 10 * T, FINAL = 34 * T, REPISA_FIN = 13 * T, BOTON = 12 * T + 2;
const paquete: Hace = (m, j, r) => {
  const nave = m.plataformas[0], caja = m.bloques[0], rojo = m.botones.find((b) => b.canal === 'va')!, hoyo = m.botones.find((b) => b.canal === 'hoyo')!.activo;
  const van = vivos(m), enNave = (q: Jugador) => pies(q) <= nave.y && sobre(q, nave), corre = !!rojo.espera || !!rojo.queda, quieta = nave.x === nave.desde;
  const arriba = van.filter((q) => pies(q) <= REPISA4 && q.x > FILO - 12), abajo = van.filter((q) => !arriba.includes(q));
  const luz = van.find((q) => q.id === m.farol.de);
  if (j.x > FINAL - 11) return alFinal(m, j);
  const lleva = hoyo ? null : toma(m, r, 'paquete', [...arriba].sort((a, b) => b.x - a.x));
  if (abajo.includes(j)) {
    if (!hoyo && abajo.length > 1) {
      // La primera vuelta: uno hace de escalón y es el que se queda.
      const base = toma(m, r, 'base', abajo, r.espera, (q) => q.x < 3 * T && pies(q) <= 12 * T, Infinity), escalon = abajo.find((q) => q.id === base);
      if (j.id === base) return cerca(j, SALIENTE, 1) ? 0 : hacia(j, SALIENTE) | (j.x > 2 * T && pies(j) > 12 * T ? pulso(m, SALTAR) : 0);
      if (!escalon || !cerca(escalon, SALIENTE, 1)) return j.x < 84 ? DER : 0;
      const sube = toma(m, r, 'trepa', abajo.filter((q) => q !== escalon).sort(orden));
      if (sube !== j.id) return j.x < 84 ? DER : 0;
      if (salta.has(j)) { if (!j.piso) return DER | (j.vy < 0 ? SALTAR : 0); salta.delete(j); }
      if (encimaDe(j, escalon)) { if (j.x < SALIENTE + 8) return DER; salta.add(j); return DER | SALTAR; }
      if (pies(j) > 12 * T) return j.x > 4 * T ? pasar(m, j, 3 * T) : IZQ | (j.x < 4 * T ? pulso(m, SALTAR) : 0);
      return hacia(j, pies(j) <= escalon.y ? SALIENTE + 4 : SALIENTE + 12) | (j.piso ? pulso(m, SALTAR) : j.vy < 0 ? SALTAR : 0);
    }
    const aprieta = toma(m, r, 'aprieta', abajo) === j.id;
    if (!hoyo) {
      const listos = van.find((q) => q.id === lleva);
      if (corre) return 0;
      return listos && enNave(listos) && m.aspirados.some((a) => a.j === listos && a.m === caja) ? pasar(m, j, BOTON) : cerca(j, BOTON - 18, 2) ? 0 : pasar(m, j, BOTON - 18);
    }
    // Se abrió el piso: la lámpara, el botón cuando vuelve la plataforma, y arriba.
    if (m.farol.de < 0) return aprieta ? hacia(j, m.farol.x) | (j.piso && Math.abs(j.x - m.farol.x) > 14 ? pulso(m, SALTAR) : 0) : 0;
    if (!rojo.espera) return quieta && !rojo.queda && aprieta ? pasar(m, j, BOTON) : pies(j) > 13 * T ? pasar(m, j, BOTON - 18) : cerca(j, BOTON - 18, 2) ? 0 : pasar(m, j, BOTON - 18);
    if (m.sostenidos.has(j)) return 0;
    if (pies(j) > 12 * T || j.x > 2 * T + 6) return IZQ | (j.x < 3 * T + 3 || !j.piso ? pulso(m, SALTAR) : ir4(m, j));
    return pulso(m, SALTAR);
  }
  if (nave.x !== nave.desde || (enNave(j) && rojo.queda)) {
    if (lleva === j.id && m.aspirados.some((a) => a.j === j && a.m === caja)) return caja.x >= 22 * T + 7 && caja.x < 23 * T ? 0 : ACCION;
    if (enNave(j)) return nave.x === nave.hasta && van.every((q) => enNave(q) || q.x > FINAL - 11) ? DER | (j.x > FINAL - 34 ? pulso(m, SALTAR) : 0) : 0;
    return esperar4(j, arriba);
  }
  if (!hoyo) {
    if (lleva !== j.id || abajo.length !== 1) return esperar4(j, arriba);
    if (j.piso && j.x < 10 * T - 12) return pasar(m, j, 10 * T);
    if (!enNave(j) || !j.piso) return DER | (j.piso ? (j.x > 10 * T ? pulso(m, SALTAR) : 0) : j.vy < 0 ? SALTAR : 0);
    return caja.x + caja.w > nave.x + 1 && caja.y >= REPISA4 - T && j.x < caja.x + caja.w ? DER : j.x > nave.x - 2 ? IZQ : chupar(j, -1);
  }
  // El segundo viaje. El último sube con ayuda del que quedó más atrás.
  const ayuda = toma(m, r, 'ayuda', arriba.filter((q) => q !== luz).sort(orden), r.espera, (q) => trae(q, FILO + 4));
  // Si queda alguien abajo, bajan todos de la plataforma para la izquierda: si no, el que ayuda no puede pasar.
  if (abajo.length && j.x > REPISA_FIN - 14) return IZQ | (j.x < nave.x + 4 || !j.piso ? pulso(m, SALTAR) : 0);
  // Baja el de más atrás: los otros le taparían el paso.
  if (!rojo.espera && !abajo.length) return punta(m, r, 'baja', [...arriba].sort(orden)) === j.id ? pasar(m, j, T) : esperar4(j, arriba);
  if (abajo.length && ayuda === j.id) return traer(m, j, FILO + 4);
  // Nadie se sube hasta que terminaron de ayudar: arriba de la plataforma no podría volver.
  if ((!rojo.espera || abajo.length) && !enNave(j)) return esperar4(j, arriba);
  // Adelante los que ya están; los que no entran, encima.
  const fila = [...arriba].sort((a, b) => b.x - a.x || a.id - b.id), i = fila.indexOf(j), caben = nave.w > 3 * T ? 5 : 3, x = nave.x + nave.w - 9 - 13 * (i % caben);
  return !enNave(j) && j.x < nave.x ? DER | (j.piso ? (j.x + j.w > nave.x - T - 6 ? pulso(m, SALTAR) : 0) : j.vy < 0 ? SALTAR : 0) : i < caben ? hacia(j, x, 2) : hacia(j, x, 4);
};
/** Camina para la izquierda y sale del hoyo de a un escalón. */
const ir4 = (m: Mundo, j: Jugador): number => (pies(j) > 13 * T ? pulso(m, SALTAR) : 0);
/** Los que no tienen nada que hacer esperan en la repisa, en fila y lejos de la caja. */
const esperar4 = (j: Jugador, arriba: Jugador[]): number => hacia(j, FILO + 20 + 13 * arriba.filter((q) => q.x < j.x || (q.x === j.x && q.id < j.id)).length, 2);

/** Por nivel, 'clasico-11-1' a 'clasico-11-4'. */
export const MUNDO_11: Record<string, Hace> = { 'clasico-11-1': hueco, 'clasico-11-2': aire, 'clasico-11-3': cubos, 'clasico-11-4': paquete };
