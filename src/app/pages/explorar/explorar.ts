import { Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { Imagen } from '../../models/imagen';
import { TablerosService } from '../../services/tableros';
import { WikimediaService } from '../../services/wikimedia';

type EstadoBusqueda = 'inicial' | 'cargando' | 'listo' | 'error';

interface Mensaje {
  tipo: 'exito' | 'aviso' | 'error';
  texto: string;
}

@Component({
  selector: 'app-explorar',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './explorar.html',
  styleUrl: './explorar.css',
})
export class Explorar {
  private readonly wikimedia = inject(WikimediaService);
  protected readonly tablerosService = inject(TablerosService);

  protected readonly busqueda = new FormControl('', { nonNullable: true });
  protected readonly estado = signal<EstadoBusqueda>('inicial');
  protected readonly resultados = signal<Imagen[]>([]);
  protected readonly terminoBuscado = signal('');
  protected readonly mensaje = signal<Mensaje | null>(null);

  protected readonly imagenArrastrada = signal<number | null>(null);
  protected readonly tableroResaltado = signal<string | null>(null);

  private peticion?: Subscription;

  protected buscar(evento: Event): void {
    evento.preventDefault();
    const texto = this.busqueda.value.trim();
    if (!texto) {
      this.busqueda.setValue('');
      this.mensaje.set({ tipo: 'aviso', texto: 'Escribe un término de búsqueda.' });
      return;
    }

    this.peticion?.unsubscribe();
    this.mensaje.set(null);
    this.terminoBuscado.set(texto);
    this.estado.set('cargando');

    this.peticion = this.wikimedia.buscar(texto).subscribe({
      next: (imagenes) => {
        this.resultados.set(imagenes);
        this.estado.set('listo');
      },
      error: () => {
        this.resultados.set([]);
        this.estado.set('error');
      },
    });
  }

  protected alEmpezarArrastre(evento: DragEvent, imagen: Imagen): void {
    if (!evento.dataTransfer) {
      return;
    }
    evento.dataTransfer.setData('text/plain', String(imagen.id));
    evento.dataTransfer.effectAllowed = 'copy';
    this.imagenArrastrada.set(imagen.id);
    this.mensaje.set(null);
  }

  protected alTerminarArrastre(): void {
    this.imagenArrastrada.set(null);
    this.tableroResaltado.set(null);
  }

  protected alEntrarEnTablero(evento: DragEvent, tableroId: string): void {
    evento.preventDefault();
    if (evento.dataTransfer) {
      evento.dataTransfer.dropEffect = 'copy';
    }
    this.tableroResaltado.set(tableroId);
  }

  protected alSalirDeTablero(evento: DragEvent, tableroId: string): void {
    const tablero = evento.currentTarget as HTMLElement;
    const destino = evento.relatedTarget as Node | null;
    if (destino && tablero.contains(destino)) {
      return;
    }
    if (this.tableroResaltado() === tableroId) {
      this.tableroResaltado.set(null);
    }
  }

  protected alSoltarEnTablero(evento: DragEvent, tableroId: string): void {
    evento.preventDefault();
    this.tableroResaltado.set(null);

    const idTexto = evento.dataTransfer?.getData('text/plain') ?? '';
    const imagen = this.resultados().find((img) => String(img.id) === idTexto);
    if (!imagen) {
      this.mensaje.set({
        tipo: 'error',
        texto: 'Solo puedes soltar imágenes de los resultados de búsqueda.',
      });
      return;
    }

    this.guardarEn(tableroId, imagen);
  }

  protected guardarEn(tableroId: string, imagen: Imagen): void {
    const resultado = this.tablerosService.guardarImagen(tableroId, imagen);
    const nombre = this.tablerosService.obtener(tableroId)?.nombre ?? '';

    switch (resultado) {
      case 'guardada':
        this.mensaje.set({ tipo: 'exito', texto: `Imagen guardada en "${nombre}".` });
        break;
      case 'duplicada':
        this.mensaje.set({
          tipo: 'aviso',
          texto: `Esa imagen ya está en "${nombre}". No se guardó otra copia.`,
        });
        break;
      case 'tablero-inexistente':
        this.mensaje.set({ tipo: 'error', texto: 'Ese tablero ya no existe.' });
        break;
    }
  }
}
