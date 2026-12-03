# BLOG

> Documento para el front. Describe cómo leer las publicaciones desde la web o los mini-portafolios (público) y cómo administrarlas desde el panel (crear, editar, publicar y borrar).

## 1. Resumen

Guarda las publicaciones del blog del portafolio, llamadas **entradas**: título, resumen, contenido en texto, portada, galería de imágenes, archivos PDF adjuntos y etiquetas. Lo consumen dos tipos de front:

| Quién | Endpoints | Token | Qué ve |
|---|---|---|---|
| **Web y mini-portafolios** | `GET /blog` y `GET /blog/:slug` | no | Solo las entradas con `estado: "publicado"`, sin lo que todavía no tiene URL |
| **Panel de administración** | `/blog/admin`, `POST`, `PATCH`, `DELETE` | Bearer del administrador | Todos los estados, tal cual están guardados |

- **Módulo en el backend**: `src/modules/blog/`
- **Base de las rutas**: `/api/blog`
- **Requiere autenticación**: depende del endpoint. La lectura pública no. El panel sí, y además el usuario tiene que ser el administrador (el que tiene el correo `ADMIN_CORREO` del backend).

**Estados de una entrada**

| `estado` | Significado | Lo ve el público | Lo ve el panel |
|---|---|---|---|
| `borrador` | Sin terminar. Es el valor por defecto al crear | no | sí |
| `publicado` | Visible en la web | sí | sí |

**Vista pública vs. vista del panel**: la lectura pública quita lo que todavía no tiene URL: la `portada` llega en `null` y las imágenes de `galeria` y los `documentos` sin URL no aparecen. El panel recibe todo, con `url: null` en lo pendiente.

**Listados**: no traen `contenido`, porque puede ser largo. Se pide al abrir cada entrada.

## 2. Convenciones

- **URL base**: `http://localhost:4000/api` (en producción, la del dominio real)
- **Headers**: `Content-Type: application/json`. En rutas del panel: `Authorization: Bearer <token>`
- **Respuesta exitosa**: `{ "ok": true, "data": ... }`
- **Respuesta de error**: `{ "ok": false, "message": "...", "details": ... }`
- **Fechas**: ISO 8601 (ej. `"2026-10-30T12:00:00.000Z"`)
- **Paginación**: `?page=` y `?limit=` (máximo 100). Por defecto, 20 en la lista pública y 50 en la del panel
- **Errores de validación**: `details` es una lista de `{ "campo": "...", "mensaje": "..." }`

**Errores comunes a todas las rutas del panel**

| Código | Cuándo | `message` |
|---|---|---|
| 401 | No se mandó el token | `Falta el token de autenticación` |
| 401 | Token inválido o vencido | `Token inválido o expirado` |
| 403 | El usuario no es el administrador | `Solo el administrador puede hacer esto` |

## 3. Endpoints

### `GET /blog`

- **Auth**: pública
- **Descripción**: entradas publicadas, de la más nueva a la más vieja. Sin `contenido`

**Query**: `page` y `limit`.

**Respuesta exitosa** (`200`)

```json
{
  "ok": true,
  "data": {
    "entradas": [
      {
        "titulo": "Lancé mi nueva app",
        "slug": "lance-mi-nueva-app",
        "resumen": "Después de meses de trabajo, ya está disponible.",
        "portada": { "url": "https://res.cloudinary.com/mi-cloud/image/upload/v1/portafolio/blogs/lance-mi-nueva-app/portada.webp", "alt": "Pantalla de inicio de la app" },
        "galeria": [],
        "documentos": [],
        "etiquetas": ["react", "lanzamiento"],
        "estado": "publicado",
        "publicadoEn": "2026-10-30T12:00:00.000Z",
        "createdAt": "2026-10-29T18:00:00.000Z",
        "updatedAt": "2026-10-30T12:00:00.000Z",
        "id": "6721f0a1c2d3e4f5a6b7c8d9"
      }
    ],
    "paginacion": { "page": 1, "limit": 20, "total": 1, "paginas": 1 }
  }
}
```

**Errores posibles**

| Código | Cuándo | `message` |
|---|---|---|
| 400 | `page` o `limit` inválidos | `Datos inválidos` · `details`: `[{ "campo": "limit", "mensaje": "limit no puede ser mayor a 100" }]` |

### `GET /blog/:slug`

- **Auth**: pública
- **Descripción**: una entrada publicada, con su `contenido`

**Respuesta exitosa** (`200`): `{ "ok": true, "data": { "entrada": { ... } } }`, con los mismos campos del listado más `contenido`.

**Errores posibles**

| Código | Cuándo | `message` |
|---|---|---|
| 404 | No existe o no está publicada | `Entrada no encontrada` |

### `GET /blog/admin`

- **Auth**: Bearer del administrador
- **Descripción**: todas las entradas, de la creada más recientemente a la más vieja. Sin `contenido`. Con `?estado=borrador` o `?estado=publicado` filtra por estado

**Respuesta exitosa** (`200`): igual que `GET /blog`, con lo pendiente incluido (`url: null`).

**Errores posibles**

| Código | Cuándo | `message` |
|---|---|---|
| 400 | `estado`, `page` o `limit` inválidos | `Datos inválidos` · `details`: `[{ "campo": "estado", "mensaje": "Valor inválido. Opciones: borrador, publicado" }]` |

### `GET /blog/admin/:id`

- **Auth**: Bearer del administrador
- **Descripción**: una entrada completa, en cualquier estado

**Respuesta exitosa** (`200`): `{ "ok": true, "data": { "entrada": { ... } } }`

**Errores posibles**

| Código | Cuándo | `message` |
|---|---|---|
| 400 | El id no es válido | `Datos inválidos` · `details`: `[{ "campo": "id", "mensaje": "Id inválido" }]` |
| 404 | No existe | `Entrada no encontrada` |

### `POST /blog`

- **Auth**: Bearer del administrador
- **Descripción**: crea una entrada. Si no se manda `slug`, lo arma desde el título. Si llega con `estado: "publicado"`, guarda la fecha en `publicadoEn`

**Body**

| Campo | Tipo | Obligatorio | Reglas |
|---|---|---|---|
| `titulo` | string | sí | Hasta 120 caracteres |
| `slug` | string | no | Minúsculas, números y guiones. Hasta 80 caracteres. No puede ser `admin` |
| `resumen` | string | sí | Hasta 200 caracteres |
| `contenido` | string | sí | Hasta 20000 caracteres. Párrafos separados por una línea en blanco. Es texto, no HTML |
| `portada` | objeto o `null` | no | `{ url, alt }`. `url`: `https://` o `null`. `alt`: obligatorio, hasta 200 caracteres |
| `galeria` | lista | no | Hasta 20 `{ url, alt }`, con las mismas reglas que `portada` |
| `documentos` | lista | no | Hasta 10 `{ url, titulo }`. `url`: `https://` o `null`. `titulo`: obligatorio, hasta 120 caracteres |
| `etiquetas` | lista de strings | no | Hasta 10, de hasta 30 caracteres cada una |
| `estado` | string | no | `borrador` (por defecto) o `publicado` |

```json
{
  "titulo": "Lancé mi nueva app",
  "resumen": "Después de meses de trabajo, ya está disponible.",
  "contenido": "Primer párrafo.\n\nSegundo párrafo.",
  "galeria": [{ "url": null, "alt": "Pantalla de inicio" }],
  "etiquetas": ["react"]
}
```

**Respuesta exitosa** (`201`): `{ "ok": true, "data": { "entrada": { ... } } }`

**Errores posibles**

| Código | Cuándo | `message` |
|---|---|---|
| 400 | Algún campo no cumple las reglas | `Datos inválidos` · `details`: `[{ "campo": "galeria.0.alt", "mensaje": "Este campo es obligatorio" }]` |
| 400 | El título no tiene letras ni números y no se mandó `slug` | `No se pudo armar el slug desde el título: mandá un slug` |
| 400 | El título genera el slug `admin` | `El slug "admin" está reservado: mandá otro slug` |
| 409 | El slug ya está en uso | `Ya existe una entrada con el slug "<slug>"` |

### `PATCH /blog/:id`

- **Auth**: Bearer del administrador
- **Descripción**: actualiza solo los campos enviados. Cada uno reemplaza su valor completo, incluidas las listas

**Body**: los mismos campos de `POST`, todos opcionales. Hay que mandar al menos uno.

**Respuesta exitosa** (`200`): `{ "ok": true, "data": { "entrada": { ... } } }`

**Errores posibles**

| Código | Cuándo | `message` |
|---|---|---|
| 400 | No se mandó ningún campo | `Datos inválidos` · `details`: `[{ "campo": "", "mensaje": "Enviá al menos un campo para actualizar" }]` |
| 400 | Algún campo no cumple las reglas | `Datos inválidos` |
| 404 | No existe | `Entrada no encontrada` |
| 409 | El slug ya está en uso | `Ya existe una entrada con el slug "<slug>"` |

### `DELETE /blog/:id`

- **Auth**: Bearer del administrador
- **Descripción**: borra la entrada. No borra sus archivos de Cloudinary

**Respuesta exitosa** (`200`)

```json
{ "ok": true, "data": { "id": "6721f0a1c2d3e4f5a6b7c8d9" } }
```

**Errores posibles**

| Código | Cuándo | `message` |
|---|---|---|
| 404 | No existe | `Entrada no encontrada` |

## 4. Tipos TypeScript para el front

```ts
export type EstadoEntrada = "borrador" | "publicado";

/** url null = todavía no se subió. El público nunca las recibe */
export interface ImagenEntrada {
  url: string | null;
  alt: string;
}

export interface DocumentoEntrada {
  url: string | null;
  titulo: string;
}

export interface Entrada {
  id: string;
  titulo: string;
  slug: string;
  resumen: string;
  /** Párrafos separados por una línea en blanco. Es texto: nunca HTML */
  contenido: string;
  portada: ImagenEntrada | null;
  galeria: ImagenEntrada[];
  documentos: DocumentoEntrada[];
  etiquetas: string[];
  estado: EstadoEntrada;
  /** La primera publicación. null = todavía no se publicó */
  publicadoEn: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Los listados no traen `contenido`: se pide al abrir cada entrada */
export type EntradaResumen = Omit<Entrada, "contenido">;

export interface CrearEntradaInput {
  titulo: string;
  /** Sin slug: el backend lo arma desde el título */
  slug?: string;
  resumen: string;
  contenido: string;
  portada?: ImagenEntrada | null;
  galeria?: ImagenEntrada[];
  documentos?: DocumentoEntrada[];
  etiquetas?: string[];
  estado?: EstadoEntrada;
}

export type ActualizarEntradaInput = Partial<CrearEntradaInput>;
```

## 5. Ejemplo de uso en React

```ts
const API = import.meta.env.VITE_API_URL;

export async function listarEntradas(): Promise<EntradaResumen[]> {
  const respuesta = await fetch(`${API}/blog?limit=100`);
  const json = await respuesta.json();
  if (!json.ok) throw new Error(json.message);
  return json.data.entradas;
}

export async function obtenerEntrada(slug: string): Promise<Entrada> {
  const respuesta = await fetch(`${API}/blog/${encodeURIComponent(slug)}`);
  const json = await respuesta.json();
  if (!json.ok) throw new Error(json.message);
  return json.data.entrada;
}

export async function crearEntrada(datos: CrearEntradaInput, token: string): Promise<Entrada> {
  const respuesta = await fetch(`${API}/blog`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(datos),
  });
  const json = await respuesta.json();
  if (!json.ok) throw new Error(json.message);
  return json.data.entrada;
}
```

Para mostrar el contenido, separarlo en párrafos y pintar cada uno como texto:

```tsx
{entrada.contenido.split(/\n\s*\n/).map((parrafo, i) => (
  <p key={i}>{parrafo}</p>
))}
```

## 6. Reglas de negocio y notas

- **`publicadoEn`** lo maneja el backend y no se puede enviar. Es la fecha de la **primera** publicación: despublicar y volver a publicar no la cambia. Editar una entrada publicada tampoco.
- **Slug**: se arma desde el título al crear y no cambia si después cambia el título, para no romper los links compartidos. Se puede cambiar a mano. Es único entre las entradas, pero puede repetirse con el de un proyecto, porque son rutas distintas.
- **Contenido**: es texto plano. No se acepta formato ni HTML: si llega HTML se guarda como texto, y el front tiene que mostrarlo como texto. Nunca usar `dangerouslySetInnerHTML`.
- **Archivos**: se suben con el servicio de archivos ([ARCHIVOS.md](./ARCHIVOS.md)). Para ordenarlos, usar la carpeta `blogs/<slug>`: quedan en `<CLOUDINARY_CARPETA>/blogs/<slug>/`.
- **Borrar**: no borra los archivos de Cloudinary. Se borran aparte desde la biblioteca.
- **Auditoría**: cada llamada queda registrada en los logs con las acciones `blog.listar`, `blog.ver`, `blog.listar_admin`, `blog.ver_admin`, `blog.crear`, `blog.actualizar` y `blog.eliminar`, sin guardar valores del body (ver [LOGS.md](./LOGS.md)).
- **El seed del portafolio no toca el blog**: `npm run seed:portafolio` no carga ni borra entradas.
- **Entradas de demostración**: `npm run seed:blog` carga 15 entradas publicadas desde `seed/blog.json` para diseñar la vista. Cubren los casos que tiene que resolver el front: galería con 0, 1, 2 y 3 imágenes, entradas con 1 y 2 PDFs adjuntos y fechas de publicación distintas (de abril a octubre de 2026). Con el `limit` por defecto (20) entran en una sola página: para probar la paginación, pedir por ejemplo `?limit=6` (3 páginas). Las imágenes vienen de `images.unsplash.com`: si el front restringe dominios de imágenes (CSP), hay que permitirlo. Los PDFs son enlaces a `arxiv.org`, `rfc-editor.org` y `research.google.com`. Se quitan con `npm run seed:blog -- --borrar`, que solo borra esos slugs.

  | Slug | Publicada | Galería | Documentos |
  |---|---|---|---|
  | `agentes-de-ia-en-el-desarrollo` | 2026-10-30 | 2 | 1 |
  | `passkeys-el-fin-de-las-contrasenas` | 2026-10-20 | 3 | 0 |
  | `edge-computing-el-servidor-mas-cerca-del-usuario` | 2026-10-06 | 2 | 0 |
  | `typescript-en-el-front-tipar-la-api` | 2026-09-22 | 0 | 0 |
  | `offline-first-aplicaciones-sin-internet` | 2026-09-08 | 1 | 0 |
  | `disenar-una-api-rest-que-el-front-agradezca` | 2026-08-25 | 1 | 1 |
  | `jwt-donde-guardarlo-cuanto-dura-y-como-revocarlo` | 2026-08-11 | 1 | 2 |
  | `observabilidad-logs-metricas-y-trazas` | 2026-07-28 | 2 | 1 |
  | `core-web-vitals-medir-la-velocidad` | 2026-07-14 | 1 | 0 |
  | `git-sin-miedo-commits-chicos-y-ramas-cortas` | 2026-06-30 | 1 | 0 |
  | `docker-para-el-dia-a-dia` | 2026-06-16 | 2 | 0 |
  | `accesibilidad-web-lo-minimo` | 2026-06-02 | 3 | 0 |
  | `indices-en-mongodb` | 2026-05-19 | 0 | 0 |
  | `tests-que-dan-confianza` | 2026-05-05 | 0 | 0 |
  | `integracion-continua-con-github-actions` | 2026-04-21 | 3 | 0 |
- **No incluye** (todavía): comentarios, programar publicaciones, filtro por etiqueta ni formato enriquecido.

## 7. Historial de cambios

| Fecha | Cambio |
|---|---|
| 2026-10-30 | Versión inicial: entradas con estados, portada, galería, archivos adjuntos y etiquetas, vista pública y panel |
| 2026-11-03 | 5 entradas de demostración con `npm run seed:blog` (no cambia la API) |
| 2026-11-05 | 10 entradas de demostración más (15 en total), con un caso de 2 PDFs adjuntos (no cambia la API) |
