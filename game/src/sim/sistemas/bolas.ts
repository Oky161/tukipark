// Lo que sale de un lanzapelotas: tiros derechos que se saltan, pelotas que caen y se cabecean, o de a una sobre las vigas de una balanza. Y el jarrón que rompen.
import { BOLA, CAIDA_MAX, PELOTA } from '../constantes';
import { cx, cy, toca } from '../geometria';
import { DER, IZQ } from '../teclas';
import { rodarEnVigas } from './balanza';
import { afuera, paredEn } from './choques';
import type { Mundo } from '../mundo';
import type { Bola, Caja, Lanza } from '../tipos';

export function moverBolas(w: Mundo): void {
  w.estallidos = w.estallidos.filter((e) => ++e.t < BOLA.estalla);
  for (const l of w.lanzas) lanzar(w, l);
  w.bolas = w.bolas.filter((b) => mover(w, b));
}

/** Se pierde reventando ahí. `piso`: contra el suelo. */
export function estallar(w: Mundo, c: Caja, piso: boolean): void {
  w.estallidos.push({ id: w.estallaron++, x: cx(c), y: piso ? c.y + c.h : cy(c), piso, t: 0 });
}

/** De costado tira cada tanto, hasta que se rompe el jarrón. Hacia abajo, o en arco, hay una sola a la vez: la próxima sale cuando esa se perdió. */
function lanzar(w: Mundo, l: Lanza): void {
  const abajo = !l.dir;
  if ((abajo || l.arco) && w.bolas.length) return;
  if (abajo ? w.dianas.every((d) => d.activo) : !w.jarron?.golpes) return;
  if (--l.espera > 0) return;
  l.espera = l.cada;
  const lado = BOLA.lado, x = abajo ? cx(l) - lado / 2 : l.dir > 0 ? l.x + l.w : l.x - lado;
  w.bolas.push({
    id: w.salidas++, x, y: abajo ? l.y + l.h : cy(l) - lado / 2, w: lado, h: lado,
    vx: l.dir * l.vel, vy: 0, cae: abajo || l.arco, vigas: abajo, rx: 0, ry: 0, espera: 0, toques: 0,
  });
}

/** Un paso. `false` si ya no está: reventó, rompió algo o apretó la diana. */
function mover(w: Mundo, b: Bola): boolean {
  if (b.espera) b.espera--;
  if (b.cae) b.vy = Math.min(b.vy + PELOTA.cae, CAIDA_MAX);
  if (!b.vigas) {
    const j = w.presentes().find((q) => toca(q, b));
    // La que va derecha revienta contra el primero que no la salte.
    if (j && !b.cae) { estallar(w, b, false); return false; }
    if (j && !b.espera) {
      const e = w.teclas(j), s = (e & DER ? 1 : 0) - (e & IZQ ? 1 : 0);
      if (cy(b) < j.y + BOLA.cabeza) {
        // El envión lo da el salto: quien no está subiendo apenas la levanta.
        const k = Math.max(0, Math.min(1, -j.vy / BOLA.impulso)), sube = BOLA.parado + (PELOTA.cabeza - BOLA.parado) * k;
        b.vy = -sube; b.vx = (s * PELOTA.guia + (cx(b) - cx(j)) * 0.053) * sube / PELOTA.cabeza; b.espera = 18; b.toques++;
      }
      // Con el cuerpo no se la levanta: rebota de costado y sigue cayendo.
      else b.vx = (Math.sign(cx(b) - cx(j)) || 1) * BOLA.cuerpo;
    }
  }
  b.rx += b.vx; b.ry += b.vy;
  for (; Math.abs(b.rx) >= 1; b.rx -= Math.sign(b.rx)) {
    const s = Math.sign(b.rx);
    if (paredEn(w, { ...caja(b), x: b.x + s })) {
      if (!b.cae) { estallar(w, b, false); return false; }
      b.vx *= -0.7; b.rx = 0; break;
    }
    b.x += s;
    if (golpear(w, b)) return false;
  }
  for (; Math.abs(b.ry) >= 1; b.ry -= Math.sign(b.ry)) {
    const s = Math.sign(b.ry);
    if (paredEn(w, { ...caja(b), y: b.y + s })) {
      if (s > 0) { estallar(w, b, true); return false; }
      b.vy *= -0.55; b.ry = 0; break;
    }
    b.y += s;
    if (golpear(w, b)) return false;
  }
  if (b.vigas) rodarEnVigas(w, b);
  return !afuera(w, b, 1);
}

const caja = ({ x, y, w, h }: Caja): Caja => ({ x, y, w, h });

/** ¿Le pegó a un jarrón o a una diana? Al romperse, el jarrón deja la lámpara donde estaba. */
function golpear(w: Mundo, b: Bola): boolean {
  if (w.jarron?.golpes && toca(w.jarron, b)) { w.jarron.golpes--; estallar(w, b, false); return true; }
  const d = w.dianas.find((q) => !q.activo && toca(q, b));
  if (d) d.activo = --d.faltan <= 0;
  return !!d;
}
