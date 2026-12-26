// La balanza: dos platos enlazados que se pisan y las vigas, que se inclinan todas juntas para el lado que pesa más.
import { BALANZA, T } from '../constantes';
import { cx, cy, peso } from '../geometria';
import { correrDibujo } from './dibujo';
import { moverY, pila, subir } from './movimiento';
import type { Mundo } from '../mundo';
import type { Bola } from '../tipos';

export function balancear(w: Mundo): void {
  const platos = w.plataformas.filter((p) => p.plato);
  if (!platos.length) return;
  // Apilado también pesa; en el aire, no.
  const carga = platos.reduce((t, p) => t + p.plato! * pila(w, p).reduce((s, m) => s + (m.tipo === 'jugador' || m.tipo === 'bloque' ? peso(m) : 0), 0), 0);
  const { tope, reparte, tarda } = BALANZA, va = Math.max(-tope, Math.min(tope, reparte * carga / w.jugadores.length));
  w.inclina += Math.max(-tope / tarda, Math.min(tope / tarda, va - w.inclina));
  for (const p of platos) {
    const y = p.desde + Math.round(p.plato! * w.inclina / tope * T);
    if (p.y > y) subir(w, p); else if (p.y < y) moverY(w, p, 1);
    // El píxel que todavía no completó se ve igual: si no, va a los saltos.
    const falta = p.desde + p.plato! * w.inclina / tope * T - p.y;
    if (falta && Math.abs(falta) < 1) correrDibujo(w, p, 0, falta);
  }
}

/** La bolita apoyada rueda para el lado que baja. Se corrige afuera de la viga, sin choques por píxel: están inclinadas. */
export function rodarEnVigas(w: Mundo, b: Bola): void {
  const a = w.inclina * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), lejos = BALANZA.grosor / 2 + b.w / 2;
  for (const g of w.vigas) {
    const dx = cx(b) + b.rx - cx(g), dy = cy(b) + b.ry - cy(g), u = dx * c + dy * s, v = dy * c - dx * s;
    if (Math.abs(u) > g.w / 2 || Math.abs(v) >= lejos) continue;
    const lado = v < 0 ? -1 : 1, falta = lado * lejos - v;
    // Lo que se corre, y sin la velocidad con la que entraba.
    poner(b, cx(b) + b.rx - falta * s, cy(b) + b.ry + falta * c);
    const larga = (b.vx * c + b.vy * s) * (lado < 0 ? BALANZA.rueda : 1);
    const entra = (b.vy * c - b.vx * s) * lado, sale = entra < 0 ? -entra * BALANZA.rebota : entra;
    b.vx = larga * c - sale * lado * s; b.vy = larga * s + sale * lado * c;
  }
}

function poner(b: Bola, x: number, y: number): void {
  const x0 = x - b.w / 2, y0 = y - b.h / 2;
  b.x = Math.floor(x0); b.y = Math.floor(y0); b.rx = x0 - b.x; b.ry = y0 - b.y;
}
