// "Clásicos", mundo 10: lo que se le pide a sus niveles.
import { MUNDO_10 } from '../../personas-clasicos/mundo-10';
import { deciden } from './comun';

// En 10-1 los cubos no vuelven: el que gasta uno de más obliga a empezar de nuevo.
deciden(MUNDO_10, (id) => ({ bots: [1, 4], intentos: id === 'clasico-10-1' ? 4 : 2, segundos: id === 'clasico-10-1' ? 400 : 180 }));
