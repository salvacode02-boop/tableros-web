import { Injectable, computed, signal } from '@angular/core';
import { Imagen } from '../models/imagen';
import { Tablero } from '../models/tablero';

const CLAVE_STORAGE = 'tableros-inspiracion';

export type ResultadoGuardado = 'guardada' | 'duplicada' | 'tablero-inexistente';

@Injectable({ providedIn: 'root' })
export class TablerosService {
  private readonly listaTableros = signal<Tablero[]>(this.cargar());

  readonly tableros = this.listaTableros.asReadonly();

  readonly hayTableros = computed(() => this.tableros().length > 0);

  obtener(id: string): Tablero | undefined {
    return this.tableros().find((tablero) => tablero.id === id);
  }

  crear(nombre: string, descripcion: string): Tablero {
    const nuevo: Tablero = {
      id: crypto.randomUUID(),
      nombre: nombre.trim(),
      descripcion: descripcion.trim(),
      imagenes: [],
    };
    this.actualizar([...this.tableros(), nuevo]);
    return nuevo;
  }

  guardarImagen(tableroId: string, imagen: Imagen): ResultadoGuardado {
    const tablero = this.obtener(tableroId);
    if (!tablero) {
      return 'tablero-inexistente';
    }

    const yaExiste = tablero.imagenes.some((img) => img.id === imagen.id);
    if (yaExiste) {
      return 'duplicada';
    }

    this.actualizar(
      this.tableros().map((t) =>
        t.id === tableroId ? { ...t, imagenes: [...t.imagenes, { ...imagen }] } : t,
      ),
    );
    return 'guardada';
  }

  quitarImagen(tableroId: string, imagenId: number): void {
    this.actualizar(
      this.tableros().map((t) =>
        t.id === tableroId
          ? { ...t, imagenes: t.imagenes.filter((img) => img.id !== imagenId) }
          : t,
      ),
    );
  }

  private actualizar(nuevaLista: Tablero[]): void {
    this.listaTableros.set(nuevaLista);
    localStorage.setItem(CLAVE_STORAGE, JSON.stringify(nuevaLista));
  }

  private cargar(): Tablero[] {
    const texto = localStorage.getItem(CLAVE_STORAGE);
    if (!texto) {
      return [];
    }
    try {
      const datos = JSON.parse(texto);
      return Array.isArray(datos) ? datos : [];
    } catch {
      return [];
    }
  }
}
