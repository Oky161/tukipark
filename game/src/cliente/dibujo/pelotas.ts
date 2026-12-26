// Pelotas y lo que hacen: dianas, ladrillos, casillas pintadas. También el bloque que rompe el casco.
import { jefeDe, T } from '../../sim/mundo';
import type { Cuadro } from './cuadro';
import { dientes } from './jefe';
import { flotando } from './marcas';
import { ladrilloDe, pintarGrieta, pintarJarron, pintarLadrillo, pintarLanza, pintarManchada, pintarViga } from './piezas/pelotas';

/** Suelo del color de quien lo pintó. */
export function pintadas({ f, im, nivel, color }: Cuadro): void {
  const columnas = nivel.mapa[0].length;
  for (const q of f.pintadas) {
    const tono = color(q.de);
    im.pieza(`manchada-${tono}`, T, T, () => pintarManchada(tono), (q.c % columnas) * T, Math.floor(q.c / columnas) * T);
  }
}

export function dianas(c: Cuadro): void {
  for (const d of c.f.dianas) {
    // Siempre redonda: del lado más corto, en el medio.
    const lado = Math.min(d.w, d.h);
    c.im.figura('diana', d.x + (d.w - lado) / 2, d.y + (d.h - lado) / 2).setScale(lado / 10).setAlpha(d.activo ? 0.35 : 1);
    if (d.faltan > 1) flotando(c, d.x + d.w / 2, d.y - 4, d.faltan);
  }
}

export function rompibles({ f, im, nivel }: Cuadro): void {
  for (const l of f.ladrillos) {
    const { color = 'rojo', apura = false } = ladrilloDe(nivel, l.x, l.y);
    im.pieza(`ladrillo-${l.golpes}-${color}${apura ? '-apura' : ''}`, T, T, () => pintarLadrillo(l.golpes, color, apura), l.x, l.y);
  }
  if (f.jefe && jefeDe(nivel)?.aspecto === 'tragon') { dientes(im, f.jefe, f.grietas); return; }
  for (const q of f.grietas) im.pieza('grieta', T, T, () => pintarGrieta, q.x, q.y);
}

export function pelotas({ a, f, mezcla, im, nivel, color }: Cuadro): void {
  f.pelotas.forEach((q, i) => {
    // Al perderse una con `fronton`, las que siguen cambian de lugar en la lista: ese cuadro va sin mezclar.
    const p = (nivel.reglas?.fronton && a.pelotas.length !== f.pelotas.length ? q : a.pelotas[i]) ?? q, x = mezcla(p.x, q.x), y = mezcla(p.y, q.y);
    // En el duelo de territorio lleva el color de quien la tocó.
    const clave = q.de && nivel.reglas?.duelo === 'territorio' ? `pelota${color(q.de)}` : 'pelota';
    im.figura(clave, x + 5, y + 5).setOrigin(0.5).setAngle(Math.round(x / 6) * 30);
  });
}

/** Las vigas de la balanza, todas con la misma inclinación. */
export function vigas({ a, f, mezcla, im }: Cuadro): void {
  if (!f.balanza) return;
  const giro = mezcla(a.balanza?.inclina ?? f.balanza.inclina, f.balanza.inclina);
  for (const q of f.balanza.vigas) im.pieza('viga', q.w, q.h, () => pintarViga, q.x + q.w / 2, q.y + q.h / 2).setOrigin(0.5).setAngle(giro);
}

/** Los lanzapelotas, lo que tiran y el jarrón. */
export function lanzadas({ a, f, mezcla, im }: Cuadro): void {
  for (const q of f.bolas ?? []) {
    const p = a.bolas?.find((o) => o.id === q.id) ?? q, x = mezcla(p.x, q.x);
    im.figura('pelota', x + 5, mezcla(p.y, q.y) + 5).setOrigin(0.5).setAngle(Math.round(x / 6) * 30);
  }
  for (const q of f.lanzas ?? []) im.pieza(`lanza-${!q.dir}`, T, T, () => pintarLanza(!q.dir), q.x, q.y, q.dir < 0);
  const j = f.jarron;
  if (j?.golpes) im.pieza(`jarron-${j.entero - j.golpes}`, j.w, j.h, () => pintarJarron(j.entero - j.golpes), j.x, j.y);
}
