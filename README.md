# Tableros de inspiración

Aplicación web hecha con **Angular 22** para buscar imágenes en **Wikimedia Commons** y guardarlas en tableros de inspiración **arrastrándolas con el mouse** (HTML Drag and Drop API nativa, sin librerías externas). Los tableros se guardan en el `localStorage` del navegador, así que se conservan aunque recargues la página o cierres el navegador.

---

## Índice

1. [Requisitos](#1-requisitos)
2. [Ejecutar en localhost (cualquier máquina)](#2-ejecutar-en-localhost-cualquier-máquina)
3. [Demo paso a paso](#3-demo-paso-a-paso)
4. [Cómo funciona](#4-cómo-funciona)
5. [API utilizada](#5-api-utilizada)
6. [Estructura del proyecto](#6-estructura-del-proyecto)
7. [Solución de problemas](#7-solución-de-problemas)

---

## 1. Requisitos

| Herramienta | Versión | Cómo comprobarla |
|---|---|---|
| **Node.js** | **22.22.3 o superior**, o **24.15.0 o superior** (recomendado: 24 LTS) | `node -v` |
| **npm** | La que viene con Node.js | `npm -v` |
| **Git** | Cualquiera reciente (solo para clonar) | `git --version` |
| **Navegador** | Chrome, Edge o Firefox de escritorio | — |
| **Internet** | Necesario para buscar imágenes en la API | — |

> Angular 22 **no arranca** con versiones anteriores de Node (por ejemplo 20.x o 22.12). Si `node -v` muestra una versión menor, instala Node 24 LTS con alguna de las opciones de abajo.

### Instalar Node.js

- **Windows y macOS:** descarga el instalador **LTS** desde https://nodejs.org y sigue el asistente. Cierra y vuelve a abrir la terminal después de instalar.
- **Linux, macOS o WSL (con nvm):**
  ```bash
  curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
  # cierra y vuelve a abrir la terminal
  nvm install 24
  ```
  El proyecto incluye un archivo `.nvmrc`, así que dentro de la carpeta basta con escribir `nvm use` para activar la versión correcta.
- **Windows (con nvm-windows):** instala https://github.com/coreybutler/nvm-windows y luego `nvm install 24` y `nvm use 24`.

---

## 2. Ejecutar en localhost (cualquier máquina)

Los comandos son los mismos en Windows (PowerShell o CMD), macOS y Linux.

```bash
# 1. Descargar el proyecto
git clone https://github.com/salvacode02-boop/tableros-web.git
cd tableros-web

# 2. Instalar las dependencias exactas (usa package-lock.json)
npm ci

# 3. Iniciar el servidor de desarrollo
npm start
```

Cuando la terminal muestre `Local: http://localhost:4200/`, abre **http://localhost:4200** en el navegador. La aplicación abre en la página **Explorar**.

Para detener el servidor: `Ctrl + C` en la terminal.

> **Sin Git:** en la página del repositorio pulsa **Code → Download ZIP**, descomprímelo, abre una terminal dentro de la carpeta y continúa desde el paso 2.

### Otros comandos

| Comando | Qué hace |
|---|---|
| `npm start` | Servidor de desarrollo en http://localhost:4200 con recarga automática |
| `npm start -- --port 4300` | Igual, pero en otro puerto (si el 4200 está ocupado) |
| `npm run build` | Compila la versión de producción en `dist/` y comprueba que no hay errores |

---

## 3. Demo paso a paso

Con la app abierta en http://localhost:4200, en un navegador de escritorio:

1. Ve a **Tableros** y pulsa **Guardar tablero** con el nombre vacío → aparece un error junto al campo y no se guarda nada.
2. Crea **dos** tableros, por ejemplo **"Arquitectura moderna"** y **"Cafeterías"**.
3. Ve a **Explorar**, escribe `architecture` y pulsa **Buscar** → aparecen hasta 12 imágenes de la API.
4. Arrastra la **primera imagen** sobre el **primer tablero** del panel derecho → el tablero se resalta en violeta mientras la imagen está encima y, al soltar, aparece un mensaje **verde** de confirmación. La tarjeta sigue en los resultados.
5. Arrastra **la misma imagen** otra vez al **primer tablero** → aparece un aviso **amarillo** de duplicado y no se guarda otra copia.
6. Arrastra **otra imagen** y suéltala **fuera** de los tableros → la tarjeta vuelve a su lugar y no se guarda nada.
7. Arrastra **la primera imagen** al **segundo tablero** → se guarda también ahí (una imagen puede estar en varios tableros).
8. En el primer tablero pulsa **Ver tablero** y **recarga la página (F5)** → la imagen aparece **una sola vez**.
9. Pulsa **Quitar** y recarga → la imagen ya no está en el primer tablero, pero **sigue en el segundo**.

Otros términos de prueba: `coffee`, `bicycles`.

**Extra:** cada tarjeta tiene un selector **"Guardar en…"** con un botón **Guardar**, que hace lo mismo que el arrastre y se puede usar solo con el teclado (`Tab`, flechas y `Enter`).

> **Para empezar la demo desde cero:** los tableros viven en el `localStorage` del navegador. Para borrarlos abre las herramientas de desarrollo (**F12**) → **Application** (o **Almacenamiento** en Firefox) → **Local Storage** → `http://localhost:4200` → borra la clave `tableros-inspiracion` y recarga. Cada navegador (y cada puerto) tiene sus propios tableros.

---

## 4. Cómo funciona

### Páginas y rutas

| Ruta | Página | Qué hace |
|---|---|---|
| `/explorar` | **Explorar** | Buscador, galería de resultados y panel con los tableros, que son los destinos del arrastre. |
| `/tableros` | **Tableros** | Formulario para crear tableros y lista de tableros con enlace a su detalle. |
| `/tableros/:id` | **Detalle** | Nombre, descripción e imágenes guardadas de un tablero, con un botón para quitar cada imagen. |

La ruta vacía (`/`) y cualquier ruta desconocida redirigen a `/explorar`. El menú superior permite moverse entre **Explorar** y **Tableros**.

### Arquitectura

La lógica vive en **dos servicios**; las páginas solo muestran datos y reaccionan a eventos.

```
                ┌──────────────────────┐        GET (HttpClient)       ┌──────────────────────┐
  Explorar ───► │  WikimediaService    │ ────────────────────────────► │  Wikimedia Commons   │
                │  buscar(texto)       │ ◄──────── JSON ────────────── │  API                 │
                └──────────────────────┘   (se transforma en Imagen[]) └──────────────────────┘

  Explorar ──┐  ┌──────────────────────┐      JSON.stringify / parse    ┌──────────────────────┐
  Tableros ──┼─►│  TablerosService     │ ◄────────────────────────────► │  localStorage        │
  Detalle ───┘  │  signal + métodos    │                                │  "tableros-inspiracion" │
                └──────────────────────┘                                └──────────────────────┘
```

- **`WikimediaService`** arma la petición con `HttpParams`, la envía con `HttpClient` y convierte la respuesta en una lista de `Imagen` (`id`, `titulo`, `miniaturaUrl`, `fichaUrl`), descartando los resultados sin miniatura.
- **`TablerosService`** guarda la lista de tableros en un **signal**. Es el único lugar que lee o escribe `localStorage`:
  - al iniciar, `cargar()` lee los datos; si no hay o están corruptos, empieza con una lista vacía;
  - `crear()`, `guardarImagen()` y `quitarImagen()` calculan una **lista nueva** (sin modificar la anterior) y la pasan al método privado `actualizar()`, que actualiza el signal y guarda en `localStorage`;
  - se guardan **todos** los datos de cada imagen, incluidas sus URLs, para mostrar el detalle al recargar sin volver a llamar a la API.
- Como el servicio es único para toda la app (`providedIn: 'root'`) y usa signals, un cambio hecho en una página se refleja automáticamente en las demás.

### Búsqueda (Explorar)

- No se envían búsquedas vacías o con solo espacios (se aplica `trim()` y se muestra un aviso).
- La interfaz pasa por los estados **inicial → cargando → listo** (galería o "sin resultados") o **error** ("error de conexión"). "Sin resultados" significa que la API respondió con una lista vacía; "error de conexión" significa que la petición falló.
- Cada tarjeta muestra la **miniatura**, el **título** y un **enlace a la ficha original** en Wikimedia.

### Formulario (Tableros)

- Formulario reactivo (`FormGroup` / `FormControl`).
- **Nombre:** obligatorio y de **3 a 60 caracteres sin contar los espacios de los extremos**. Usa un **validador personalizado** (`nombreValido`), porque `Validators.required` aceptaría un nombre formado solo por espacios.
- **Descripción:** opcional, máximo **200 caracteres**.
- Los errores aparecen junto a cada campo. Si el formulario es inválido se marcan todos los campos como tocados y no se guarda. Al guardar se genera un ID con `crypto.randomUUID()` y el formulario se limpia.

### Drag and drop

Se usa la **HTML Drag and Drop API nativa**, con eventos enlazados desde las plantillas de Angular:

| Elemento | Evento | Qué hace |
|---|---|---|
| Tarjeta (`draggable="true"`) | `dragstart` | Guarda el id de la imagen en `dataTransfer` y marca la tarjeta como "arrastrando". |
| Tarjeta | `dragend` | Se dispara siempre (aunque se suelte fuera o se cancele con Esc) y limpia el resaltado y el estado. |
| Tablero | `dragenter` / `dragover` | `preventDefault()` para permitir soltar, y resalta el tablero. |
| Tablero | `dragleave` | Quita el resaltado, salvo si el cursor pasó a un elemento hijo del tablero. |
| Tablero | `drop` | Lee el id, comprueba que la imagen esté en los resultados actuales y la guarda. |

La imagen y los enlaces dentro de la tarjeta tienen `draggable="false"` para que siempre se arrastre la tarjeta completa. `guardarImagen()` devuelve `'guardada'`, `'duplicada'` o `'tablero-inexistente'`, y según eso se muestra un mensaje verde, amarillo o rojo. Una imagen no puede estar dos veces en el mismo tablero, pero sí en tableros distintos.

---

## 5. API utilizada

**Wikimedia Commons API**: `https://commons.wikimedia.org/w/api.php` (pública, no requiere clave).

Petición `GET` con estos parámetros, construidos con `HttpParams`:

| Grupo | Parámetro | Valor | Para qué sirve |
|---|---|---|---|
| Base | `action` | `query` | Consultar datos |
| | `format` | `json` | Respuesta en JSON |
| | `formatversion` | `2` | `query.pages` llega como arreglo |
| | `origin` | `*` | Permite la petición desde otro dominio (CORS) |
| Búsqueda | `generator` | `search` | Los resultados salen de una búsqueda de texto |
| | `gsrnamespace` | `6` | Solo archivos (`File:`) |
| | `gsrlimit` | `12` | Máximo 12 resultados |
| Término | `gsrsearch` | `<texto> filetype:bitmap` | Texto buscado; solo imágenes de mapa de bits (jpg, png…) |
| Imágenes | `prop` | `imageinfo` | Pedir la información de cada imagen |
| | `iiprop` | `url` | Incluir sus URLs |
| | `iiurlwidth` | `320` | Generar una miniatura de 320 px de ancho |

Ejemplo de petición completa (puedes abrirla en el navegador):
https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&generator=search&gsrnamespace=6&gsrlimit=12&gsrsearch=coffee%20filetype:bitmap&prop=imageinfo&iiprop=url&iiurlwidth=320

De la respuesta se usan `pageid` (id), `title` (título), `imageinfo[0].thumburl` (miniatura) e `imageinfo[0].descriptionurl` (enlace a la ficha). Si no hay coincidencias, la respuesta no trae `query.pages` y se trata como una lista vacía.

---

## 6. Estructura del proyecto

```
src/
├── index.html                       Página HTML base
├── main.ts                          Arranque de la aplicación
├── styles.css                       Estilos globales (colores, botones, mensajes, tarjetas)
└── app/
    ├── app.ts / app.html / app.css  Componente raíz: menú (Explorar, Tableros) + <router-outlet />
    ├── app.routes.ts                Rutas
    ├── app.config.ts                provideRouter + provideHttpClient
    ├── models/
    │   ├── imagen.ts                interface Imagen
    │   └── tablero.ts               interface Tablero
    ├── services/
    │   ├── wikimedia.ts             WikimediaService: búsqueda en la API
    │   └── tableros.ts              TablerosService: estado (signals) + localStorage
    └── pages/
        ├── explorar/                Buscador, resultados y drag and drop
        ├── tableros/                Formulario reactivo y lista de tableros
        └── tablero-detalle/         Detalle de un tablero
```

**Tecnologías:** Angular 22 con componentes standalone, `inject()`, signals (`signal`, `computed`), control flow (`@if`, `@for`, `@switch`), formularios reactivos y `HttpClient`. Sin librerías externas de drag and drop ni de interfaz.

---

## 7. Solución de problemas

| Problema | Solución |
|---|---|
| `The Angular CLI requires a minimum Node.js version of ...` | Tu versión de Node es antigua. Instala Node 24 LTS (ver [Requisitos](#1-requisitos)) y vuelve a abrir la terminal. |
| `npm ci` falla | Comprueba que estás dentro de la carpeta `tableros-web` (donde está `package.json`). Si persiste, borra la carpeta `node_modules` y repite `npm ci`. |
| `Port 4200 is already in use` | Otro servidor usa ese puerto. Ciérralo o usa `npm start -- --port 4300` y abre http://localhost:4300. |
| `npm` no se reconoce como comando (Windows) | Cierra y vuelve a abrir la terminal después de instalar Node.js, o reinicia el equipo. |
| PowerShell bloquea `npm` ("la ejecución de scripts está deshabilitada") | Usa **CMD** en lugar de PowerShell, o ejecuta `npm.cmd start`. |
| Aparece "Error de conexión" al buscar | Revisa tu conexión a internet; la búsqueda necesita acceder a `commons.wikimedia.org`. |
| La página se ve en blanco | Abre la consola del navegador (**F12 → Console**) para ver el error y confirma que la terminal no muestra errores de compilación. |
| Quiero empezar sin tableros | Borra la clave `tableros-inspiracion` en **F12 → Application → Local Storage** y recarga. |
