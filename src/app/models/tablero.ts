import { Imagen } from './imagen';

export interface Tablero {
    id: string;
    nombre: string;
    descripcion: string;
    imagenes: Imagen[];
}