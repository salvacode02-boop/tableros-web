import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Imagen } from '../models/imagen';

/**
 * Forma de la respuesta de la API de Wikimedia (solo los campos que usamos).
 * Todo lo marcado con "?" puede NO venir: por ejemplo, si no hay coincidencias
 * la respuesta es solo {"batchcomplete": true}, sin "query".
 */
interface RespuestaWikimedia {
  query?: {
    pages?: PaginaWikimedia[];
  };
}

/** Un resultado (una "página" de archivo) dentro de query.pages. */
interface PaginaWikimedia {
  pageid: number;
  title: string;
  imageinfo?: {
    thumburl?: string;
    descriptionurl?: string;
  }[];
}

/**
 * Servicio que busca imágenes en Wikimedia Commons.
 * providedIn: 'root' → Angular crea UNA sola instancia para toda la app.
 */
@Injectable({ providedIn: 'root' })
export class WikimediaService {
  /** HttpClient es el servicio de Angular para hacer peticiones HTTP. */
  private readonly http = inject(HttpClient);

  /** Dirección de la API de Wikimedia Commons. */
  private readonly urlApi = 'https://commons.wikimedia.org/w/api.php';

  /**
   * Busca imágenes que coincidan con el texto.
   * Devuelve un Observable: la petición se envía cuando alguien hace subscribe().
   */
  buscar(texto: string): Observable<Imagen[]> {
    const params = new HttpParams()
      // --- Base ---
      .set('action', 'query') // queremos consultar (leer) datos
      .set('format', 'json') // la respuesta debe venir en JSON
      .set('formatversion', '2') // formato moderno: "pages" llega como arreglo
      .set('origin', '*') // permite llamar a la API desde otro dominio (CORS)
      // --- Búsqueda ---
      .set('generator', 'search') // los resultados salen de una búsqueda de texto
      .set('gsrnamespace', '6') // 6 = espacio de "archivos" (File:), no artículos
      .set('gsrlimit', '12') // máximo 12 resultados
      // --- Término ---
      .set('gsrsearch', `${texto.trim()} filetype:bitmap`) // texto + solo imágenes (jpg, png...)
      // --- Imágenes ---
      .set('prop', 'imageinfo') // de cada resultado queremos su información de imagen
      .set('iiprop', 'url') // ...en concreto, sus URLs
      .set('iiurlwidth', '320'); // y una miniatura de 320 px de ancho (thumburl)

    // GET a la API; con pipe(map(...)) transformamos el JSON en Imagen[]
    // antes de entregarlo a quien se suscriba.
    return this.http
      .get<RespuestaWikimedia>(this.urlApi, { params })
      .pipe(map((respuesta) => this.convertirRespuesta(respuesta)));
  }

  /**
   * Convierte la respuesta de la API en una lista de Imagen.
   * Omite los resultados que no tienen miniatura.
   */
  private convertirRespuesta(respuesta: RespuestaWikimedia): Imagen[] {
    // Si no hay coincidencias, "query" no existe → usamos una lista vacía.
    const paginas = respuesta.query?.pages ?? [];

    // Arreglo local (no es un signal), por eso aquí sí podemos usar push.
    const imagenes: Imagen[] = [];
    for (const pagina of paginas) {
      // imageinfo es un arreglo; la información que necesitamos está en la posición 0.
      const info = pagina.imageinfo?.[0];

      // Sin miniatura (o sin ficha) no podemos mostrar la tarjeta → la saltamos.
      if (!info?.thumburl || !info.descriptionurl) {
        continue;
      }

      // Pasamos los nombres de la API a los nombres de nuestro modelo Imagen.
      imagenes.push({
        id: pagina.pageid,
        titulo: pagina.title,
        miniaturaUrl: info.thumburl,
        fichaUrl: info.descriptionurl,
      });
    }
    return imagenes;
  }
}
