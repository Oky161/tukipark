// Paredes rojas que se mueven: cada una arranca al entrar en el cuadro, corre lo suyo para arriba o para abajo y ahí queda.
import { ANCHO_VISTA } from '../constantes';
import type { Mundo } from '../mundo';

export function moverRojas(w: Mundo): void {
  for (const r of w.rojas) if (r.va && r.va.falta && w.encuadre + ANCHO_VISTA >= r.x) {
    const d = Math.sign(r.va.falta) * Math.min(Math.abs(r.va.falta), r.va.vel);
    r.y += d;
    r.va.falta -= d;
  }
}
