# PROYECTOS

> Documento para el front. Describe cómo leer los proyectos del portafolio desde los mini-portafolios (público) y cómo administrarlos desde el panel (crear, editar, reordenar y eliminar).

## 1. Resumen

Guarda los proyectos del portafolio: título, rol, fecha, descripción, tecnologías, repositorios (links a GitHub u otros: código, el Release con el APK de prueba...), galería de imágenes (la primera es la portada) y documentos PDF. Lo consumen dos tipos de front:

| Quién | Endpoints | Token | Qué ve |
|---|---|---|---|
| **Mini-portafolios** (sitios en otros dominios) | `GET /proyectos` y `GET /proyectos/:slug` | no | Solo los proyectos con `estado: "publicado"`, sin lo que todavía no tiene URL |
| **Panel de administración** | `/proyectos/admin`, `POST`, `PUT /orden`, `PATCH`, `DELETE`, `DELETE /:id/galeria` | Bearer del administrador | Todos los estados, tal cual están guardados |

- **Módulo en el backend**: `src/modules/proyectos/`
- **Base de las rutas**: `/api/proyectos`
- **Requiere autenticación**: depende del endpoint. La lectura pública no. El panel sí, y además el usuario tiene que ser el administrador (el que tiene el correo `ADMIN_CORREO` del backend); cualquier otro usuario logueado recibe `403`.

Cómo encaja con el resto del portafolio (perfil, experiencia, estudios y archivos): [PORTAFOLIO.md](./PORTAFOLIO.md).

**Estados de un proyecto**

| `estado` | Significado | Lo ve el público | Lo ve el panel |
|---|---|---|---|
| `borrador` | Sin terminar. Es el valor por defecto al crear | no | sí |
| `publicado` | Terminado y visible en los mini-portafolios | sí | sí |
| `privado` | Terminado, pero oculto (por ejemplo, por confidencialidad) | no | sí |

**Vista pública vs. vista del panel**: la lectura pública quita todo lo que todavía no tiene URL: las imágenes de la `galeria` y los `documentos`. Así el panel puede cargar textos y descripciones de imágenes antes de subirlas, sin que el público vea huecos. El panel recibe todo, con `url: null` en lo pendiente. La portada es la primera imagen de `galeria`: en la vista pública es la primera que tiene URL (las pendientes ya vienen filtradas). Los `repositorios` no se filtran, porque su `url` es obligatoria.

## 2. Convenciones

- **URL base**: `http://localhost:4000/api` (en producción, la del dominio real)
- **Headers**: `Content-Type: application/json` en `POST`, `PUT`, `PATCH` y `DELETE /proyectos/:id/galeria` (el único `DELETE` con body). En rutas del panel: `Authorization: Bearer <token>`. Los `GET` públicos no necesitan ningún header.
- **Respuesta exitosa**: `{ "ok": true, "data": ... }`
- **Respuesta de error**: `{ "ok": false, "message": "...", "details": ... }`
- **CORS**: el dominio de **cada** mini-portafolio y el del panel tienen que estar en `CORS_ORIGIN` del `.env` del backend; si no, el navegador bloquea las llamadas (ver sección 6).
- **Fechas**: `fecha` es un mes en formato `AAAA-MM` (ej. `"2026-09"`). `createdAt` y `updatedAt` son fechas ISO (`"2026-10-30T14:00:00.000Z"`).
- **Ids**: cada proyecto trae `id` (string de 24 caracteres hexadecimales). Nunca viene `_id` ni `__v`.

**Errores de validación (`400 Datos inválidos`)**

Valen para el body, la query string (`?page=`, `?limit=`, `?destacado=`, `?estado=`) y los parámetros de la URL (`:id`, `:slug`). `details` es una lista `{ campo, mensaje }`; `campo` usa puntos para los objetos y el índice para las listas:

```json
{
  "ok": false,
  "message": "Datos inválidos",
  "details": [
    { "campo": "repositorios.0.url", "mensaje": "URL inválida: tiene que empezar con https://" },
    { "campo": "galeria.1.alt", "mensaje": "Este campo es obligatorio" }
  ]
}
```

Otros ejemplos reales: `GET /proyectos?limit=500` → `[{ "campo": "limit", "mensaje": "limit no puede ser mayor a 100" }]`; `DELETE /proyectos/123` → `[{ "campo": "id", "mensaje": "Id inválido" }]`. Cuando el error es del body entero, `campo` viene vacío (`""`).

**Errores generales (pueden aparecer en cualquier endpoint)**

| Código | Cuándo | `message` |
|---|---|---|
| 400 | El body no es un JSON válido (`POST`, `PUT`, `PATCH`, `DELETE /proyectos/:id/galeria`) | `JSON mal formado` |
| 400 | Falta `Content-Type: application/json` en `POST`, `PUT`, `PATCH` o `DELETE /proyectos/:id/galeria` (el body llega vacío) | `Datos inválidos` (`details`: `[{ "campo": "", "mensaje": "Invalid input: expected object, received undefined" }]`) |
| 404 | La ruta o el método no existen | `Ruta no encontrada: MÉTODO /api/...` (ej. `Ruta no encontrada: PUT /api/proyectos`) |
| 500 | Error inesperado del servidor | `Error interno del servidor` (fuera de producción también viene `stack`) |

**Errores del panel (todas las rutas con Bearer)**

| Código | Cuándo | `message` |
|---|---|---|
| 401 | No se mandó el header `Authorization: Bearer <token>` | `Falta el token de autenticación` |
| 401 | Token inválido o vencido | `Token inválido o expirado` |
| 403 | El usuario logueado no es el administrador | `Solo el administrador puede hacer esto` |

Orden de los controles en el panel: JSON mal formado → token (`401`) → administrador (`403`) → body (`400`) → id o query (`400`) → reglas del servicio (`400`, `404`, `409`).

## 3. Endpoints

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| GET | `/proyectos` | pública | Proyectos publicados, paginados y en el orden del portafolio. Filtro `?destacado=` |
| GET | `/proyectos/:slug` | pública | Un proyecto publicado por su slug |
| GET | `/proyectos/admin` | Bearer (admin) | Todos los proyectos, de cualquier estado. Filtro `?estado=` |
| GET | `/proyectos/admin/:id` | Bearer (admin) | Un proyecto por id, de cualquier estado |
| POST | `/proyectos` | Bearer (admin) | Crea un proyecto |
| PUT | `/proyectos/orden` | Bearer (admin) | Reordena todos los proyectos (drag & drop del panel) |
| PATCH | `/proyectos/:id` | Bearer (admin) | Actualiza los campos que se manden |
| DELETE | `/proyectos/:id` | Bearer (admin) | Elimina un proyecto |
| DELETE | `/proyectos/:id/galeria` | Bearer (admin) | Elimina una foto de la galería y borra el archivo de Cloudinary |

### `repositorios` y la portada

**`repositorios`**: todos los links de un proyecto (el código en GitHub, el Release con el APK de prueba...). Siempre viene, como lista (vacía si no hay ninguno):

```json
{
  "repositorios": [
    { "nombre": "App (React Native)", "url": "https://github.com/SHRicard/FACTURACION-FRONT" },
    { "nombre": "API (Node.js)", "url": "https://github.com/SHRicard/FACTURACION-BACK" },
    { "nombre": "APK de prueba (Android)", "url": "https://github.com/SHRicard/FACTURACION-FRONT/releases/latest" }
  ]
}
```

| Campo | Tipo | Qué es | Cómo mostrarlo en la UI |
|---|---|---|---|
| `nombre` | string | Texto del link (ej. "API (Node.js)", "APK de prueba (Android)") | El texto del link |
| `url` | string | URL `https://`. Siempre está (nunca `null`) | Abrir en otra pestaña. Si empieza con `https://github.com/`, se le puede poner el ícono de GitHub |

- Un link por repositorio, en el orden en que vienen. Si la lista está vacía, ocultar la sección.
- El **APK de prueba** no tiene un campo aparte: se sube a un Release de GitHub y se carga como un repositorio más (ej. `{ "nombre": "APK de prueba (Android)", "url": "https://github.com/.../releases/..." }`). Tampoco hay `nota`: si hace falta avisar algo (por ejemplo, que el servidor de la demo tarda en despertar), va en la `descripcion`.
- `repositorios` **no se filtra** en la vista pública: viene igual en las dos vistas.

**La portada**: es la **primera imagen de `galeria`** (`galeria[0]`); no hay un campo aparte.

- En la **vista pública**, las imágenes sin URL ya vienen filtradas, así que `galeria[0]` es la primera imagen que tiene URL. Si `galeria` viene vacía, no hay portada (mostrar un lugar vacío o nada).
- En el **panel**, `galeria[0]` puede tener `url: null` (pendiente): mientras tanto, el público ve como portada la siguiente imagen que tenga URL.
- Para cambiar la portada, se manda la `galeria` con otro orden en `PATCH`: la imagen que queda primera es la portada.
- Si la página del proyecto muestra la portada arriba y la galería debajo, la galería puede arrancar desde la segunda imagen (`galeria.slice(1)`) para no repetirla.

---

### `GET /proyectos`

- **Auth**: pública
- **Descripción**: lista los proyectos con `estado: "publicado"`, ordenados por `orden` (1 = primero; si dos tienen el mismo `orden`, va primero el más viejo). Cada proyecto viene con la **vista pública** (sin lo que no tiene URL).

**Query string** (todo opcional)

| Parámetro | Tipo | Por defecto | Reglas |
|---|---|---|---|
| `page` | número | `1` | entero, 1 o más |
| `limit` | número | `50` | entero, de 1 a 100 |
| `destacado` | `true` \| `false` | sin filtro | `true` = solo destacados, `false` = solo no destacados |

Los parámetros que no están en la tabla se ignoran.

**Respuesta exitosa** (`200`), para `GET /proyectos?destacado=true&limit=1`:

```json
{
  "ok": true,
  "data": {
    "proyectos": [
      {
        "titulo": "Panadería Digital",
        "slug": "panaderia-digital",
        "tipo": "personal",
        "rol": "Creador y desarrollador",
        "fecha": "2026-07",
        "resumen": "App para panaderías: el dueño gestiona productos, pedidos con seña y métricas desde Android, y sus clientes piden desde un catálogo web.",
        "descripcion": "Panadería Digital es una app que creé de punta a punta...",
        "tecnologias": ["React Native", "Expo", "TypeScript", "Redux Toolkit", "Node.js", "Express", "MongoDB", "Cloudinary"],
        "repositorios": [
          { "nombre": "App y web (React Native)", "url": "https://github.com/SHRicard/PANADERIA-FRONT" },
          { "nombre": "API (Node.js)", "url": "https://github.com/SHRicard/PANADERIA-BACK" }
        ],
        "galeria": [
          {
            "url": "https://res.cloudinary.com/tu-cloud/image/upload/v1761830000/portafolio/proyectos/panaderia-digital/portada.webp",
            "alt": "Catálogo web de la panadería en la computadora, con los productos agrupados y sus precios"
          },
          {
            "url": "https://res.cloudinary.com/tu-cloud/image/upload/v1761830100/portafolio/proyectos/panaderia-digital/carta.webp",
            "alt": "Catálogo web en estilo Carta, visto desde el celular"
          }
        ],
        "documentos": [],
        "destacado": true,
        "estado": "publicado",
        "orden": 3,
        "createdAt": "2026-10-30T13:00:00.000Z",
        "updatedAt": "2026-10-30T15:20:00.000Z",
        "id": "6721a3f0c2b4e8a1d9f0b103"
      }
    ],
    "paginacion": { "page": 1, "limit": 1, "total": 2, "paginas": 2 }
  }
}
```

> En los ejemplos, `descripcion` y `tecnologias` están recortadas. La primera imagen de `galeria` es la portada. `id` viene al final del objeto (el orden de las claves no importa). `paginas` es `total / limit` redondeado hacia arriba (`0` si no hay proyectos). Pedir una página más allá de la última no da error: devuelve `proyectos: []`.

**Errores posibles**

| Código | Cuándo | `message` |
|---|---|---|
| 400 | `page` o `limit` fuera de rango, `destacado` distinto de `true`/`false` | `Datos inválidos` (`details`: `page tiene que ser 1 o más`, `limit tiene que ser 1 o más`, `limit no puede ser mayor a 100`, `Usá true o false`; si `page` o `limit` no son números: `page tiene que ser un número` o `limit tiene que ser un número`, y con decimales: `… tiene que ser un número entero`) |
| 500 | Error inesperado | `Error interno del servidor` |

---

### `GET /proyectos/:slug`

- **Auth**: pública
- **Descripción**: devuelve un proyecto publicado por su `slug`, con la vista pública. El slug no distingue mayúsculas (`/proyectos/Facturacion-FCT` también funciona).

**Respuesta exitosa** (`200`), para `GET /proyectos/facturacion-fct`:

```json
{
  "ok": true,
  "data": {
    "proyecto": {
      "titulo": "Facturación FCT",
      "slug": "facturacion-fct",
      "tipo": "personal",
      "rol": "Creador y desarrollador",
      "fecha": "2026-09",
      "resumen": "La libreta de fiados en el celular: clientes, ventas, pagos y facturas con la marca del negocio. Nació como regalo de cumpleaños para un amigo.",
      "descripcion": "Facturación FCT nació como un regalo de cumpleaños para un amigo: se me ocurrió regalarle una app que lo ayudara en su trabajo. La creé y la desarrollé de punta a punta.\n\nEs la libreta de fiados del comercio, pero en el celular...",
      "tecnologias": ["React Native", "Expo", "TypeScript", "Redux Toolkit", "Node.js", "Express", "MongoDB", "Cloudinary"],
      "repositorios": [
        { "nombre": "App (React Native)", "url": "https://github.com/SHRicard/FACTURACION-FRONT" },
        { "nombre": "API (Node.js)", "url": "https://github.com/SHRicard/FACTURACION-BACK" }
      ],
      "galeria": [
        {
          "url": "https://res.cloudinary.com/tu-cloud/image/upload/v1761830000/portafolio/proyectos/facturacion-fct/portada.webp",
          "alt": "Factura en PDF con la marca del negocio, el saldo a pagar y los movimientos del período"
        },
        {
          "url": "https://res.cloudinary.com/tu-cloud/image/upload/v1761830200/portafolio/proyectos/facturacion-fct/inicio.webp",
          "alt": "Pantalla de inicio con lo que hay que cobrar hoy y el resumen del mes"
        },
        {
          "url": "https://res.cloudinary.com/tu-cloud/image/upload/v1761830300/portafolio/proyectos/facturacion-fct/factura-vencida.webp",
          "alt": "Detalle de una factura vencida con sus tickets y pagos"
        }
      ],
      "documentos": [],
      "destacado": true,
      "estado": "publicado",
      "orden": 4,
      "createdAt": "2026-10-30T13:00:00.000Z",
      "updatedAt": "2026-10-30T16:05:00.000Z",
      "id": "6721a3f0c2b4e8a1d9f0b104"
    }
  }
}
```

Comparalo con el mismo proyecto en `GET /proyectos/admin/:id` (más abajo): la cuarta imagen de la galería y el documento no aparecen acá porque todavía tienen `url: null`. Los repositorios vienen iguales en las dos vistas.

**Errores posibles**

| Código | Cuándo | `message` |
|---|---|---|
| 400 | El slug tiene más de 80 caracteres | `Datos inválidos` (`details`: `[{ "campo": "slug", "mensaje": "Máximo 80 caracteres" }]`) |
| 404 | No existe, o existe pero está en `borrador` o `privado` | `Proyecto no encontrado` |
| 500 | Error inesperado | `Error interno del servidor` |

> Por privacidad, un proyecto en `borrador` o `privado` responde igual que uno que no existe.

---

### `GET /proyectos/admin`

- **Auth**: Bearer (solo administrador)
- **Descripción**: lista todos los proyectos, de cualquier estado, en el orden del portafolio. Cada proyecto viene con la **vista del panel** (completo, con `url: null` en lo pendiente).

**Query string** (todo opcional)

| Parámetro | Tipo | Por defecto | Reglas |
|---|---|---|---|
| `page` | número | `1` | entero, 1 o más |
| `limit` | número | `50` | entero, de 1 a 100 |
| `estado` | string | todos | `borrador`, `publicado` o `privado`. Si no se filtra, **no mandar el parámetro** (`?estado=` vacío da `400`) |

**Respuesta exitosa** (`200`): misma forma que `GET /proyectos`, `{ "ok": true, "data": { "proyectos": [ ... ], "paginacion": { "page": 1, "limit": 50, "total": 6, "paginas": 1 } } }`, pero cada proyecto con la forma de `GET /proyectos/admin/:id`.

**Errores posibles**

| Código | Cuándo | `message` |
|---|---|---|
| 400 | Query inválida | `Datos inválidos` (`details`: los de `page` y `limit` de `GET /proyectos`, o `Valor inválido. Opciones: borrador, publicado, privado` en `estado`) |
| 401 | Sin token o token inválido | `Falta el token de autenticación` / `Token inválido o expirado` |
| 403 | No es el administrador | `Solo el administrador puede hacer esto` |

---

### `GET /proyectos/admin/:id`

- **Auth**: Bearer (solo administrador)
- **Descripción**: devuelve un proyecto por su `id`, de cualquier estado, tal cual está guardado. Es lo que usa el formulario de edición del panel.

**Respuesta exitosa** (`200`), para el mismo proyecto de `GET /proyectos/facturacion-fct`:

```json
{
  "ok": true,
  "data": {
    "proyecto": {
      "titulo": "Facturación FCT",
      "slug": "facturacion-fct",
      "tipo": "personal",
      "rol": "Creador y desarrollador",
      "fecha": "2026-09",
      "resumen": "La libreta de fiados en el celular: clientes, ventas, pagos y facturas con la marca del negocio. Nació como regalo de cumpleaños para un amigo.",
      "descripcion": "Facturación FCT nació como un regalo de cumpleaños para un amigo: se me ocurrió regalarle una app que lo ayudara en su trabajo. La creé y la desarrollé de punta a punta.\n\nEs la libreta de fiados del comercio, pero en el celular...",
      "tecnologias": ["React Native", "Expo", "TypeScript", "Redux Toolkit", "Node.js", "Express", "MongoDB", "Cloudinary"],
      "repositorios": [
        { "nombre": "App (React Native)", "url": "https://github.com/SHRicard/FACTURACION-FRONT" },
        { "nombre": "API (Node.js)", "url": "https://github.com/SHRicard/FACTURACION-BACK" }
      ],
      "galeria": [
        {
          "url": "https://res.cloudinary.com/tu-cloud/image/upload/v1761830000/portafolio/proyectos/facturacion-fct/portada.webp",
          "alt": "Factura en PDF con la marca del negocio, el saldo a pagar y los movimientos del período"
        },
        {
          "url": "https://res.cloudinary.com/tu-cloud/image/upload/v1761830200/portafolio/proyectos/facturacion-fct/inicio.webp",
          "alt": "Pantalla de inicio con lo que hay que cobrar hoy y el resumen del mes"
        },
        {
          "url": "https://res.cloudinary.com/tu-cloud/image/upload/v1761830300/portafolio/proyectos/facturacion-fct/factura-vencida.webp",
          "alt": "Detalle de una factura vencida con sus tickets y pagos"
        },
        {
          "url": null,
          "alt": "Métrica de morosos de los últimos seis meses, con un gráfico por mes"
        }
      ],
      "documentos": [
        { "url": null, "titulo": "Facturación FCT" }
      ],
      "destacado": true,
      "estado": "publicado",
      "orden": 4,
      "createdAt": "2026-10-30T13:00:00.000Z",
      "updatedAt": "2026-10-30T16:05:00.000Z",
      "id": "6721a3f0c2b4e8a1d9f0b104"
    }
  }
}
```

**Errores posibles**

| Código | Cuándo | `message` |
|---|---|---|
| 400 | El `id` no tiene formato de id | `Datos inválidos` (`details`: `[{ "campo": "id", "mensaje": "Id inválido" }]`) |
| 401 | Sin token o token inválido | `Falta el token de autenticación` / `Token inválido o expirado` |
| 403 | No es el administrador | `Solo el administrador puede hacer esto` |
| 404 | No existe un proyecto con ese id | `Proyecto no encontrado` |

---

### `POST /proyectos`

- **Auth**: Bearer (solo administrador)
- **Descripción**: crea un proyecto. Solo son obligatorios los textos principales; el resto toma su valor por defecto. Si no se manda `slug`, se arma desde el título. Si no se manda `orden`, el proyecto va al final.

**Body**

| Campo | Tipo | Obligatorio | Reglas |
|---|---|---|---|
| `titulo` | string | sí | 1 a 80 caracteres |
| `tipo` | string | sí | `personal`, `freelance` o `empresa` |
| `rol` | string | sí | 1 a 80 caracteres. Tu rol en el proyecto (ej. "Creador y desarrollador") |
| `fecha` | string | sí | mes en formato `AAAA-MM` (ej. `2026-09`) |
| `resumen` | string | sí | 1 a 160 caracteres. Texto corto para la card |
| `descripcion` | string | sí | 1 a 5000 caracteres. Los párrafos se separan con `\n\n` |
| `slug` | string | no | hasta 80 caracteres; solo minúsculas, números y guiones simples (`mi-proyecto`); no puede ser `admin`; único. Por defecto, se arma desde `titulo` (ver sección 6) |
| `tecnologias` | string[] | no | hasta 60 elementos, cada uno de 1 a 60 caracteres. Por defecto `[]` |
| `repositorios` | Repositorio[] | no | hasta 10. Ver tabla **Repositorio** abajo. Por defecto `[]` |
| `galeria` | Imagen[] | no | hasta 20 imágenes. **La primera es la portada**. Ver tabla **Imagen**. Por defecto `[]` |
| `documentos` | Documento[] | no | hasta 10 documentos. Por defecto `[]` |
| `destacado` | boolean | no | por defecto `false` |
| `estado` | string | no | `borrador`, `publicado` o `privado`. Por defecto `borrador` |
| `orden` | number | no | entero, 1 o más. Por defecto, el `orden` más alto + 1 (al final) |

A todos los textos se les quitan los espacios del principio y del final; un texto obligatorio con solo espacios cuenta como vacío. Los campos que no están en la tabla (por ejemplo `id`, `createdAt`) se ignoran sin error.

**Repositorio** (`repositorios[]`)

| Campo | Tipo | Obligatorio | Reglas |
|---|---|---|---|
| `nombre` | string | sí | 1 a 60 caracteres (ej. "API (Node.js)" o "APK de prueba (Android)") |
| `url` | string | sí | URL `https://` (un repositorio, un Release de GitHub con el APK...). No puede ser `null` ni faltar |

**Imagen** (`galeria[]`; la primera es la portada)

| Campo | Tipo | Obligatorio | Reglas |
|---|---|---|---|
| `url` | string \| null | no | URL `https://`. Por defecto `null` (pendiente: el público no la ve) |
| `alt` | string | sí | 1 a 200 caracteres. Texto alternativo (accesibilidad) |

**Documento** (`documentos[]`)

| Campo | Tipo | Obligatorio | Reglas |
|---|---|---|---|
| `url` | string \| null | no | URL `https://` (un PDF). Por defecto `null` (pendiente: el público no lo ve) |
| `titulo` | string | sí | 1 a 120 caracteres |

**Reglas de todas las URL**: tienen que empezar con `https://`, ser una URL válida y tener hasta 500 caracteres. En `galeria` y `documentos`, para "sin URL" se manda `null` (o no se manda `url`); un texto vacío `""` da error. En `repositorios` la `url` es obligatoria.

Ejemplo de body (sin `slug` ni `orden`; las imágenes todavía sin subir; la primera de la galería va a ser la portada):

```json
{
  "titulo": "Panadería Digital",
  "tipo": "personal",
  "rol": "Creador y desarrollador",
  "fecha": "2026-07",
  "resumen": "App para panaderías: el dueño gestiona productos, pedidos con seña y métricas desde Android, y sus clientes piden desde un catálogo web.",
  "descripcion": "Panadería Digital es una app que creé de punta a punta...",
  "tecnologias": ["React Native", "Expo", "TypeScript", "Node.js", "Express", "MongoDB"],
  "repositorios": [
    { "nombre": "App y web (React Native)", "url": "https://github.com/SHRicard/PANADERIA-FRONT" },
    { "nombre": "API (Node.js)", "url": "https://github.com/SHRicard/PANADERIA-BACK" }
  ],
  "galeria": [
    { "alt": "Catálogo web de la panadería en la computadora, con los productos agrupados y sus precios" },
    { "alt": "Catálogo web en estilo Carta, visto desde el celular" },
    { "alt": "Lista de productos en la app del dueño, con fotos, precios y gusto" }
  ],
  "destacado": true
}
```

**Respuesta exitosa** (`201`), con la vista del panel. Ya había 6 proyectos, así que queda con `orden: 7`:

```json
{
  "ok": true,
  "data": {
    "proyecto": {
      "titulo": "Panadería Digital",
      "slug": "panaderia-digital",
      "tipo": "personal",
      "rol": "Creador y desarrollador",
      "fecha": "2026-07",
      "resumen": "App para panaderías: el dueño gestiona productos, pedidos con seña y métricas desde Android, y sus clientes piden desde un catálogo web.",
      "descripcion": "Panadería Digital es una app que creé de punta a punta...",
      "tecnologias": ["React Native", "Expo", "TypeScript", "Node.js", "Express", "MongoDB"],
      "repositorios": [
        { "nombre": "App y web (React Native)", "url": "https://github.com/SHRicard/PANADERIA-FRONT" },
        { "nombre": "API (Node.js)", "url": "https://github.com/SHRicard/PANADERIA-BACK" }
      ],
      "galeria": [
        { "url": null, "alt": "Catálogo web de la panadería en la computadora, con los productos agrupados y sus precios" },
        { "url": null, "alt": "Catálogo web en estilo Carta, visto desde el celular" },
        { "url": null, "alt": "Lista de productos en la app del dueño, con fotos, precios y gusto" }
      ],
      "documentos": [],
      "destacado": true,
      "estado": "borrador",
      "orden": 7,
      "createdAt": "2026-10-30T17:00:00.000Z",
      "updatedAt": "2026-10-30T17:00:00.000Z",
      "id": "6721a3f0c2b4e8a1d9f0b107"
    }
  }
}
```

**Errores posibles**

| Código | Cuándo | `message` |
|---|---|---|
| 400 | Datos inválidos (ver la tabla de mensajes abajo) | `Datos inválidos` |
| 400 | Se mandó el body con JSON roto | `JSON mal formado` |
| 400 | No se mandó `slug` y el título no tiene letras ni números (ej. `"¡¡!!"`) | `No se pudo armar el slug desde el título: mandá un slug` |
| 400 | No se mandó `slug` y el título genera `admin` | `El slug "admin" está reservado: mandá otro slug` |
| 401 | Sin token o token inválido | `Falta el token de autenticación` / `Token inválido o expirado` |
| 403 | No es el administrador | `Solo el administrador puede hacer esto` |
| 409 | Ya hay un proyecto con ese slug (mandado o generado) | `Ya existe un proyecto con el slug "panaderia-digital"` |
| 409 | Dos proyectos con el mismo slug creados al mismo tiempo (muy raro) | `Ya existe un registro con ese slug` |

**Mensajes de validación (`details[].mensaje`)**

| `campo` | `mensaje` |
|---|---|
| cualquier texto obligatorio (`titulo`, `rol`, `resumen`, `descripcion`, `galeria.0.alt`, `documentos.0.titulo`, `repositorios.0.nombre`, `tecnologias.0`) | `Este campo es obligatorio` / `Máximo N caracteres` (en `repositorios.0.nombre`: `Máximo 60 caracteres`) |
| `tipo` | `Valor inválido. Opciones: personal, freelance, empresa` |
| `estado` | `Valor inválido. Opciones: borrador, publicado, privado` |
| `fecha` | `Fecha inválida: usá el formato AAAA-MM` |
| `slug` | `Slug inválido: solo minúsculas, números y guiones (ej. mi-proyecto)` / `El slug "admin" está reservado` / `Máximo 80 caracteres` |
| cualquier URL (`galeria.0.url`, `documentos.0.url`, `repositorios.0.url`) | `URL inválida: tiene que empezar con https://` (también con `""`) / `La URL es demasiado larga` |
| `tecnologias` | `Máximo 60 elementos` |
| `repositorios` | `Máximo 10 repositorios` |
| `galeria` | `Máximo 20 imágenes en la galería` |
| `documentos` | `Máximo 10 documentos` |
| `destacado` | `destacado tiene que ser true o false` |
| `orden` | `orden tiene que ser un número` (también si es decimal o string) / `orden tiene que ser 1 o más` |
| un campo obligatorio que falta o tiene otro tipo (ej. `rol`, `galeria.0.alt`, `repositorios.0.url` en `null`) | en inglés, ej. `Invalid input: expected string, received undefined` (o `received null`) |

---

### `PUT /proyectos/orden`

- **Auth**: Bearer (solo administrador)
- **Descripción**: guarda el orden nuevo del portafolio. Se mandan **todos** los ids de los proyectos (de todos los estados) en el orden nuevo, y el backend los renumera `1, 2, 3...`. Es lo que llama el drag & drop del panel al soltar.

**Body**

| Campo | Tipo | Obligatorio | Reglas |
|---|---|---|---|
| `ids` | string[] | sí | de 1 a 200 ids válidos, sin repetidos. Tienen que ser **todos** los proyectos que existen, ni uno más ni uno menos |

```json
{
  "ids": [
    "6721a3f0c2b4e8a1d9f0b104",
    "6721a3f0c2b4e8a1d9f0b103",
    "6721a3f0c2b4e8a1d9f0b101",
    "6721a3f0c2b4e8a1d9f0b102",
    "6721a3f0c2b4e8a1d9f0b105",
    "6721a3f0c2b4e8a1d9f0b106"
  ]
}
```

Con este body, `facturacion-fct` (`...b104`) queda con `orden: 1`, `panaderia-digital` (`...b103`) con `orden: 2`, y así.

**Respuesta exitosa** (`200`): `{ "ok": true, "data": { "proyectos": [ ... ] } }` con **todos** los proyectos (vista del panel, de todos los estados) ya ordenados y con su `orden` nuevo. Esta respuesta **no** trae `paginacion`.

**Errores posibles**

| Código | Cuándo | `message` |
|---|---|---|
| 400 | Body inválido | `Datos inválidos` (`details`: `Mandá al menos un id`, `Máximo 200 ids`, `Hay ids repetidos` en `ids`; `Id inválido` en `ids.N`) |
| 400 | Algún id no es de un proyecto existente | `Hay ids que no corresponden a ningún proyecto` |
| 400 | Faltan proyectos en la lista (por ejemplo, porque se creó uno mientras tanto) | `Mandá todos los proyectos en el orden nuevo: son 7 y llegaron 6` (con los números reales) |
| 401 | Sin token o token inválido | `Falta el token de autenticación` / `Token inválido o expirado` |
| 403 | No es el administrador | `Solo el administrador puede hacer esto` |

> Si da `Mandá todos los proyectos...` o `Hay ids que no...`, recargá la lista del panel y volvé a soltar.

---

### `PATCH /proyectos/:id`

- **Auth**: Bearer (solo administrador)
- **Descripción**: actualiza solo los campos que se mandan (al menos uno). Sirve para editar textos, publicar u ocultar (`estado`), destacar, y para guardar las URL de las imágenes y PDF después de subirlos.

**Body**: los mismos campos y reglas que `POST /proyectos`, todos opcionales. Hay que mandar al menos uno.

> **Importante: cada campo que se manda reemplaza su valor completo.** Esto incluye las listas (`tecnologias`, `repositorios`, `galeria`, `documentos`). No se mezcla con lo guardado.

Por ejemplo, para agregar el APK de prueba (subido a un Release de GitHub) como un repositorio más:

Mal (borra los dos repositorios que ya estaban: queda solo el APK):

```json
{
  "repositorios": [
    { "nombre": "APK de prueba (Android)", "url": "https://github.com/SHRicard/FACTURACION-FRONT/releases/latest" }
  ]
}
```

Bien (se manda la lista entera, partiendo de lo que devolvió el panel):

```json
{
  "repositorios": [
    { "nombre": "App (React Native)", "url": "https://github.com/SHRicard/FACTURACION-FRONT" },
    { "nombre": "API (Node.js)", "url": "https://github.com/SHRicard/FACTURACION-BACK" },
    { "nombre": "APK de prueba (Android)", "url": "https://github.com/SHRicard/FACTURACION-FRONT/releases/latest" }
  ]
}
```

Lo mismo con `galeria` y `documentos`: para agregar una imagen, se manda la galería entera con la imagen nueva. Cada imagen se manda completa (`{ url, alt }`): si falta `alt` da `400`, y si falta `url` queda en `null`.

Otro ejemplo, publicar el proyecto y guardar la portada recién subida. Como la portada es la primera imagen de `galeria`, se manda la galería entera con la URL nueva en la primera:

```json
{
  "estado": "publicado",
  "galeria": [
    {
      "url": "https://res.cloudinary.com/tu-cloud/image/upload/v1761830000/portafolio/proyectos/facturacion-fct/portada.webp",
      "alt": "Factura en PDF con la marca del negocio, el saldo a pagar y los movimientos del período"
    },
    {
      "url": "https://res.cloudinary.com/tu-cloud/image/upload/v1761830200/portafolio/proyectos/facturacion-fct/inicio.webp",
      "alt": "Pantalla de inicio con lo que hay que cobrar hoy y el resumen del mes"
    },
    {
      "url": "https://res.cloudinary.com/tu-cloud/image/upload/v1761830300/portafolio/proyectos/facturacion-fct/factura-vencida.webp",
      "alt": "Detalle de una factura vencida con sus tickets y pagos"
    },
    { "url": null, "alt": "Métrica de morosos de los últimos seis meses, con un gráfico por mes" }
  ]
}
```

Para cambiar la portada por otra imagen que ya está en la galería, se manda la `galeria` con esa imagen en el primer lugar.

**El slug no cambia solo**: si se cambia el `titulo`, el `slug` queda igual (así no se rompen los links ya compartidos). Para cambiarlo hay que mandar `slug` explícitamente.

**Respuesta exitosa** (`200`): `{ "ok": true, "data": { "proyecto": { ... } } }` con el proyecto completo ya actualizado (vista del panel, misma forma que `GET /proyectos/admin/:id`).

**Errores posibles**

| Código | Cuándo | `message` |
|---|---|---|
| 400 | Body vacío o sin campos conocidos | `Datos inválidos` (`details`: `[{ "campo": "", "mensaje": "Enviá al menos un campo para actualizar" }]`) |
| 400 | Algún campo inválido (mismos mensajes que `POST`; `slug: "admin"` da `El slug "admin" está reservado` en `slug`) | `Datos inválidos` |
| 400 | El `id` no tiene formato de id | `Datos inválidos` (`details`: `[{ "campo": "id", "mensaje": "Id inválido" }]`) |
| 400 | Se mandó el body con JSON roto | `JSON mal formado` |
| 401 | Sin token o token inválido | `Falta el token de autenticación` / `Token inválido o expirado` |
| 403 | No es el administrador | `Solo el administrador puede hacer esto` |
| 404 | No existe un proyecto con ese id | `Proyecto no encontrado` |
| 409 | El `slug` nuevo ya lo usa otro proyecto | `Ya existe un proyecto con el slug "facturacion-fct"` |
| 409 | Choque de slug al mismo tiempo (muy raro) | `Ya existe un registro con ese slug` |

> El orden de los controles es: primero que el `id` exista (`404`) y después que el `slug` nuevo esté libre (`409`).

---

### `DELETE /proyectos/:id`

- **Auth**: Bearer (solo administrador)
- **Descripción**: elimina el proyecto **de forma definitiva** (no hay papelera). Para sacarlo del portafolio sin perderlo, usar `PATCH` con `estado: "privado"`.

**Respuesta exitosa** (`200`):

```json
{ "ok": true, "data": { "id": "6721a3f0c2b4e8a1d9f0b103" } }
```

**Errores posibles**

| Código | Cuándo | `message` |
|---|---|---|
| 400 | El `id` no tiene formato de id | `Datos inválidos` (`details`: `[{ "campo": "id", "mensaje": "Id inválido" }]`) |
| 401 | Sin token o token inválido | `Falta el token de autenticación` / `Token inválido o expirado` |
| 403 | No es el administrador | `Solo el administrador puede hacer esto` |
| 404 | No existe (o ya se eliminó) | `Proyecto no encontrado` |

---

### `DELETE /proyectos/:id/galeria`

- **Auth**: Bearer (solo administrador)
- **Descripción**: elimina **una foto** de la `galeria` del proyecto y, en el mismo paso, borra el archivo de Cloudinary (y su registro de la biblioteca de archivos), para que no quede basura. Es **definitivo**: no hay forma de recuperar el archivo. El cambio se guarda al instante; no hace falta un `PATCH` después.

La foto se identifica por su `url`, tal cual viene en `galeria[].url` del proyecto (no por su posición: así nunca se borra otra si la lista cambió).

**Body**

| Campo | Tipo | Obligatorio | Reglas |
|---|---|---|---|
| `url` | string | sí | URL `https://` de hasta 500 caracteres. Tiene que estar en la `galeria` de ese proyecto |

```json
{ "url": "https://res.cloudinary.com/tu-cloud/image/upload/v1761830200/portafolio/proyectos/facturacion-fct/inicio.webp" }
```

**Qué pasa con el archivo** (`archivo` en la respuesta)

| `archivo` | Cuándo | Qué se hizo |
|---|---|---|
| `"borrado"` | La URL es de la cuenta de Cloudinary del portafolio y nadie más la usa | Se borró de Cloudinary y de la biblioteca (`/archivos`), y se sacó de la galería |
| `"en-uso"` | La misma URL la usa otro recurso: otro proyecto (en su galería o sus documentos), un documento de este mismo proyecto, una entrada del blog, el perfil (foto o CV) o un estudio (certificado) | Solo se sacó de la galería de este proyecto. El archivo **no** se tocó, para no romper el otro recurso |
| `"externo"` | La URL no es un archivo del portafolio en Cloudinary (un link de GitHub, de otra cuenta, o de Cloudinary con transformaciones en la URL) | Solo se sacó de la galería: no hay nada que borrar en Cloudinary |

- Si la foto eliminada era la **portada** (`galeria[0]`), la siguiente imagen pasa a ser la portada.
- Si la misma URL estaba **repetida** en la galería, se sacan todas sus copias (el archivo ya no existe).
- Las imágenes **pendientes** (`url: null`) no se eliminan con este endpoint (no tienen archivo): se quitan con `PATCH`, mandando la `galeria` sin ellas.
- Las fotos que se subieron con el panel siempre están en la biblioteca. Si una URL de Cloudinary se pegó a mano, igual se borra, siempre que sea de la carpeta del portafolio (`CLOUDINARY_CARPETA`) y tenga la forma que devuelve la subida (`.../image/upload/v123/<carpeta>/.../<nombre>.<formato>`).
- Primero se borra en Cloudinary y después se saca de la galería. Si Cloudinary falla (`502`), la foto **sigue** en el proyecto y se puede reintentar sin perder nada.

**Respuesta exitosa** (`200`): el proyecto ya actualizado (vista del panel, misma forma que `GET /proyectos/admin/:id`) y qué pasó con el archivo. Para el proyecto de `GET /proyectos/admin/:id`, después de eliminar la segunda imagen:

```json
{
  "ok": true,
  "data": {
    "proyecto": {
      "titulo": "Facturación FCT",
      "slug": "facturacion-fct",
      "galeria": [
        {
          "url": "https://res.cloudinary.com/tu-cloud/image/upload/v1761830000/portafolio/proyectos/facturacion-fct/portada.webp",
          "alt": "Factura en PDF con la marca del negocio, el saldo a pagar y los movimientos del período"
        },
        {
          "url": "https://res.cloudinary.com/tu-cloud/image/upload/v1761830300/portafolio/proyectos/facturacion-fct/factura-vencida.webp",
          "alt": "Detalle de una factura vencida con sus tickets y pagos"
        },
        {
          "url": null,
          "alt": "Métrica de morosos de los últimos seis meses, con un gráfico por mes"
        }
      ],
      "estado": "publicado",
      "updatedAt": "2026-11-10T15:30:00.000Z",
      "id": "6721a3f0c2b4e8a1d9f0b104"
    },
    "archivo": "borrado"
  }
}
```

> En el ejemplo, `proyecto` está recortado: viene completo, con todos los campos de `GET /proyectos/admin/:id`.

**Errores posibles**

| Código | Cuándo | `message` |
|---|---|---|
| 400 | Falta `url`, no empieza con `https://` o es inválida | `Datos inválidos` (`details`: `[{ "campo": "url", "mensaje": "URL inválida: tiene que empezar con https://" }]`; si falta: `Invalid input: expected string, received undefined`) |
| 400 | El `id` no tiene formato de id | `Datos inválidos` (`details`: `[{ "campo": "id", "mensaje": "Id inválido" }]`) |
| 400 | Se mandó el body con JSON roto | `JSON mal formado` |
| 401 | Sin token o token inválido | `Falta el token de autenticación` / `Token inválido o expirado` |
| 403 | No es el administrador | `Solo el administrador puede hacer esto` |
| 404 | No existe un proyecto con ese id | `Proyecto no encontrado` |
| 404 | La `url` no está en la galería de ese proyecto (por ejemplo, ya se había eliminado) | `Esa imagen no está en la galería del proyecto` |
| 502 | Cloudinary no respondió, rechazó el borrado o no se pudo conectar | `Cloudinary no pudo borrar el archivo. Probá de nuevo en unos minutos` |
| 503 | Faltan las variables de Cloudinary en el backend (solo si hay que borrar en Cloudinary) | `Cloudinary no está configurado en el servidor` |

> Con `502` y `503` no se cambió nada: la foto sigue en el proyecto y en Cloudinary.

## 4. Tipos TypeScript para el front

```ts
// types/proyectos.ts — copiar tal cual al proyecto del front

// ---- Opciones (sirven para los <select> del panel) ----
export const TIPOS_PROYECTO = ["personal", "freelance", "empresa"] as const;
export const ESTADOS_PROYECTO = ["borrador", "publicado", "privado"] as const;

export type TipoProyecto = (typeof TIPOS_PROYECTO)[number];
export type EstadoProyecto = (typeof ESTADOS_PROYECTO)[number];

/** Límites del backend, para validar en el front antes de enviar */
export const LIMITES_PROYECTO = {
  titulo: 80,
  slug: 80,
  rol: 80,
  resumen: 160,
  descripcion: 5000,
  tecnologias: 60, // elementos
  largoTecnologia: 60,
  galeria: 20,
  documentos: 10,
  repositorios: 10,
  nombreRepositorio: 60,
  altImagen: 200,
  tituloDocumento: 120,
  url: 500,
} as const;

// ---- Vista del panel (GET /proyectos/admin, /admin/:id, POST, PATCH, PUT /orden) ----
// url: null = todavía no se subió o no se tiene

export interface Imagen {
  url: string | null;
  alt: string;
}

export interface Documento {
  url: string | null;
  titulo: string;
}

/** Link a GitHub u otro (código, Release con el APK de prueba...). Igual en las dos vistas */
export interface Repositorio {
  nombre: string;
  url: string; // siempre presente
}

/** Campos comunes a las dos vistas */
export interface ProyectoBase {
  id: string;
  titulo: string;
  slug: string;
  tipo: TipoProyecto;
  rol: string;
  /** Mes, "AAAA-MM" */
  fecha: string;
  resumen: string;
  /** Párrafos separados por "\n\n" */
  descripcion: string;
  tecnologias: string[];
  /** No se filtra en la vista pública: la url es obligatoria */
  repositorios: Repositorio[];
  destacado: boolean;
  /** Posición en el portafolio (1 = primero) */
  orden: number;
  /** Fecha ISO */
  createdAt: string;
  /** Fecha ISO */
  updatedAt: string;
}

export interface Proyecto extends ProyectoBase {
  /** galeria[0] es la portada (puede estar pendiente, con url: null). Vacía = sin portada */
  galeria: Imagen[];
  documentos: Documento[];
  estado: EstadoProyecto;
}

// ---- Vista pública (GET /proyectos y GET /proyectos/:slug) ----
// Lo pendiente ya viene filtrado: todas estas url son string

export interface ImagenPublica {
  url: string;
  alt: string;
}

export interface DocumentoPublico {
  url: string;
  titulo: string;
}

export interface ProyectoPublico extends ProyectoBase {
  /** galeria[0] es la portada (la primera imagen con URL). Vacía = sin portada */
  galeria: ImagenPublica[];
  documentos: DocumentoPublico[];
  estado: "publicado";
}

// ---- Lo que se manda ----

export interface ImagenInput {
  url?: string | null; // por defecto null
  alt: string;
}

export interface DocumentoInput {
  url?: string | null; // por defecto null
  titulo: string;
}

export interface CrearProyectoInput {
  titulo: string;
  tipo: TipoProyecto;
  rol: string;
  fecha: string;
  resumen: string;
  descripcion: string;
  slug?: string; // por defecto, se arma desde el título
  tecnologias?: string[];
  repositorios?: Repositorio[]; // por defecto []
  galeria?: ImagenInput[]; // la primera es la portada
  documentos?: DocumentoInput[];
  destacado?: boolean;
  estado?: EstadoProyecto; // por defecto "borrador"
  orden?: number; // por defecto, al final
}

/** PATCH: al menos un campo. Cada campo reemplaza su valor completo (listas incluidas) */
export type ActualizarProyectoInput = Partial<CrearProyectoInput>;

export interface ReordenarInput {
  ids: string[]; // TODOS los proyectos, en el orden nuevo
}

/** DELETE /proyectos/:id/galeria */
export interface EliminarImagenInput {
  url: string; // tal cual está en galeria[].url
}

/**
 * Qué pasó con el archivo de la foto eliminada:
 * "borrado" = se borró de Cloudinary · "en-uso" = otro recurso la usa, no se tocó · "externo" = no era de Cloudinary
 */
export type ResultadoArchivo = "borrado" | "en-uso" | "externo";

export interface ImagenEliminada {
  proyecto: Proyecto; // ya sin la foto
  archivo: ResultadoArchivo;
}

// ---- Query strings ----

export interface ListarProyectosQuery {
  page?: number; // por defecto 1
  limit?: number; // por defecto 50, máximo 100
  destacado?: boolean;
}

export interface ListarProyectosAdminQuery {
  page?: number;
  limit?: number;
  estado?: EstadoProyecto;
}

// ---- Respuestas ----

export interface Paginacion {
  page: number;
  limit: number;
  total: number;
  paginas: number;
}

export interface ListaProyectos<T> {
  proyectos: T[];
  paginacion: Paginacion;
}

export interface ApiSuccess<T> {
  ok: true;
  data: T;
}

export interface ApiFailure {
  ok: false;
  message: string;
  details?: { campo: string; mensaje: string }[] | string;
  stack?: string; // solo en errores 500 fuera de producción
}
```

## 5. Ejemplo de uso en React

### Lectura pública (mini-portafolios)

Los mini-portafolios no tienen login: usan `fetch` simple, sin token ni headers.

```ts
// api/proyectos.publico.ts
import type { ApiFailure, ApiSuccess, ListaProyectos, ListarProyectosQuery, ProyectoPublico } from "../types/proyectos";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000/api";

export class ApiError extends Error {
  constructor(public status: number, message: string, public details?: ApiFailure["details"]) {
    super(message);
  }
}

async function getPublico<T>(path: string): Promise<T> {
  // Sin headers: así el navegador no hace preflight (igual hace falta CORS_ORIGIN)
  const res = await fetch(`${API_URL}${path}`);
  const json: ApiSuccess<T> | ApiFailure = await res.json();
  if (!json.ok) throw new ApiError(res.status, json.message, json.details);
  return json.data;
}

/** Proyectos publicados, paginados, en el orden del portafolio */
export function listarProyectos({ page = 1, limit = 50, destacado }: ListarProyectosQuery = {}) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (destacado !== undefined) params.set("destacado", String(destacado));
  return getPublico<ListaProyectos<ProyectoPublico>>(`/proyectos?${params}`);
}

/** Un proyecto por slug. null si no existe o no está publicado */
export async function verProyecto(slug: string): Promise<ProyectoPublico | null> {
  try {
    const { proyecto } = await getPublico<{ proyecto: ProyectoPublico }>(`/proyectos/${encodeURIComponent(slug)}`);
    return proyecto;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

/** Solo los destacados (para la home) */
export async function listarDestacados(limit = 6) {
  const { proyectos } = await listarProyectos({ destacado: true, limit });
  return proyectos;
}

/** "2026-09" -> "septiembre de 2026" */
export function formatearFecha(fecha: string) {
  const [anio, mes] = fecha.split("-").map(Number) as [number, number];
  return new Intl.DateTimeFormat("es", { month: "long", year: "numeric" }).format(new Date(anio, mes - 1));
}
```

```tsx
// components/ProyectosDestacados.tsx
import { useEffect, useState } from "react";
import { formatearFecha, listarDestacados } from "../api/proyectos.publico";
import type { ImagenPublica, ProyectoPublico } from "../types/proyectos";

export function ProyectosDestacados() {
  const [proyectos, setProyectos] = useState<ProyectoPublico[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listarDestacados().then(setProyectos).catch((e: Error) => setError(e.message));
  }, []);

  if (error) return <p role="alert">No se pudieron cargar los proyectos.</p>;

  return (
    <section>
      {proyectos.map((p) => {
        const portada: ImagenPublica | undefined = p.galeria[0]; // la primera imagen es la portada
        return (
          <article key={p.id}>
            {portada ? <img src={portada.url} alt={portada.alt} loading="lazy" /> : <div className="portada-vacia" />}
            <h3><a href={`/proyectos/${p.slug}`}>{p.titulo}</a></h3>
            <p>{p.rol} · {formatearFecha(p.fecha)}</p>
            <p>{p.resumen}</p>
            <ul>{p.tecnologias.map((t, i) => <li key={`${t}-${i}`}>{t}</li>)}</ul>
          </article>
        );
      })}
    </section>
  );
}
```

```tsx
// components/RepositoriosProyecto.tsx — los links del proyecto (código, Release con el APK de prueba...)
import type { Repositorio } from "../types/proyectos";

const externo = { target: "_blank", rel: "noopener noreferrer" } as const;

export function RepositoriosProyecto({ repositorios }: { repositorios: Repositorio[] }) {
  if (repositorios.length === 0) return null;

  return (
    <div className="repositorios">
      {repositorios.map((r, i) => <a key={`${r.url}-${i}`} href={r.url} {...externo}>{r.nombre}</a>)}
    </div>
  );
}

// Uso: <RepositoriosProyecto repositorios={proyecto.repositorios} />
```

### Panel de administración

Usa `apiFetch` de `api/client.ts`, el cliente con token de [LOGIN.md](./LOGIN.md), sección 5 ("Ejemplo de uso en React"). Si el panel todavía no lo tiene, esta es la versión mínima (igual a la de LOGIN.md):

```ts
// api/client.ts
import type { ApiFailure, ApiSuccess } from "../types/proyectos";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000/api";

export class ApiError extends Error {
  constructor(public status: number, message: string, public details?: ApiFailure["details"]) {
    super(message);
  }
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const json: ApiSuccess<T> | ApiFailure = await res.json();
  if (!json.ok) {
    if (res.status === 401 && token) localStorage.removeItem("token");
    throw new ApiError(res.status, json.message, json.details);
  }
  return json.data;
}
```

```ts
// api/proyectos.admin.ts
import { apiFetch } from "./client";
import type {
  ActualizarProyectoInput,
  CrearProyectoInput,
  Imagen,
  ImagenEliminada,
  ImagenInput,
  ListaProyectos,
  ListarProyectosAdminQuery,
  Proyecto,
  Repositorio,
} from "../types/proyectos";

export function listarProyectosAdmin({ page = 1, limit = 50, estado }: ListarProyectosAdminQuery = {}) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (estado) params.set("estado", estado); // nunca mandar estado vacío: da 400
  return apiFetch<ListaProyectos<Proyecto>>(`/proyectos/admin?${params}`);
}

/** Todos los proyectos, recorriendo las páginas (hace falta para reordenar) */
export async function listarTodosAdmin(): Promise<Proyecto[]> {
  const todos: Proyecto[] = [];
  for (let page = 1; ; page++) {
    const { proyectos, paginacion } = await listarProyectosAdmin({ page, limit: 100 });
    todos.push(...proyectos);
    if (page >= paginacion.paginas) return todos;
  }
}

export async function verProyectoAdmin(id: string) {
  const { proyecto } = await apiFetch<{ proyecto: Proyecto }>(`/proyectos/admin/${id}`);
  return proyecto;
}

export async function crearProyecto(input: CrearProyectoInput) {
  const { proyecto } = await apiFetch<{ proyecto: Proyecto }>("/proyectos", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return proyecto;
}

export async function actualizarProyecto(id: string, cambios: ActualizarProyectoInput) {
  const { proyecto } = await apiFetch<{ proyecto: Proyecto }>(`/proyectos/${id}`, {
    method: "PATCH",
    body: JSON.stringify(cambios),
  });
  return proyecto;
}

export async function eliminarProyecto(id: string) {
  await apiFetch<{ id: string }>(`/proyectos/${id}`, { method: "DELETE" });
}

/** Saca una foto de la galería y la borra de Cloudinary. Definitivo: pedir confirmación antes */
export function eliminarImagen(id: string, url: string) {
  return apiFetch<ImagenEliminada>(`/proyectos/${id}/galeria`, {
    method: "DELETE",
    body: JSON.stringify({ url }),
  });
}

/** ids: TODOS los proyectos, en el orden nuevo. Devuelve la lista completa ya renumerada */
export async function reordenarProyectos(ids: string[]) {
  const { proyectos } = await apiFetch<{ proyectos: Proyecto[] }>("/proyectos/orden", {
    method: "PUT",
    body: JSON.stringify({ ids }),
  });
  return proyectos;
}

// ---- Ayudas para no pisar datos: PATCH reemplaza las listas completas ----

/** Agrega un link al final de los repositorios (por ejemplo, el Release con el APK de prueba) */
export function agregarRepositorio(proyecto: Proyecto, repositorio: Repositorio) {
  return actualizarProyecto(proyecto.id, { repositorios: [...proyecto.repositorios, repositorio] });
}

/** Agrega una imagen al final de la galería */
export function agregarAGaleria(proyecto: Proyecto, imagen: ImagenInput) {
  return actualizarProyecto(proyecto.id, { galeria: [...proyecto.galeria, imagen] });
}

/** Guarda la URL de la portada (la primera imagen de la galería), después de subirla con el servicio de archivos (ARCHIVOS.md) */
export function guardarPortada(proyecto: Proyecto, url: string) {
  const portada: Imagen | undefined = proyecto.galeria[0];
  const resto = proyecto.galeria.slice(1);
  return actualizarProyecto(proyecto.id, { galeria: [{ url, alt: portada?.alt ?? proyecto.titulo }, ...resto] });
}

/** Pasa una imagen de la galería al primer lugar: queda como portada */
export function elegirPortada(proyecto: Proyecto, indice: number) {
  const galeria = [...proyecto.galeria];
  galeria.unshift(...galeria.splice(indice, 1));
  return actualizarProyecto(proyecto.id, { galeria });
}

/** Para los inputs de URL del formulario: vacío = null (el backend rechaza "") */
export const urlONull = (valor: string) => (valor.trim() === "" ? null : valor.trim());
```

Para mostrar los errores de validación en el formulario, usar `details` de `ApiError`: cada `campo` (`"titulo"`, `"repositorios.0.url"`, `"galeria.1.alt"`) indica el input que falló.

### Drag & drop para reordenar

Ejemplo mínimo con el drag & drop nativo del navegador (sin librerías). Recibe **todos** los proyectos (usar `listarTodosAdmin()`). Al soltar, muestra el orden nuevo al instante, llama a `reordenarProyectos` y, si falla, vuelve atrás. Con una librería (por ejemplo dnd-kit, que además funciona en pantallas táctiles) la llamada es la misma: al soltar, mandar todos los ids en el orden nuevo.

```tsx
// components/OrdenarProyectos.tsx
import { useState } from "react";
import { reordenarProyectos } from "../api/proyectos.admin";
import type { Proyecto } from "../types/proyectos";

export function OrdenarProyectos({ inicial }: { inicial: Proyecto[] }) {
  const [proyectos, setProyectos] = useState(inicial);
  const [desde, setDesde] = useState<number | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function soltarEn(hasta: number) {
    if (desde === null || desde === hasta) return;
    const anterior = proyectos;
    const nueva = [...proyectos];
    nueva.splice(hasta, 0, ...nueva.splice(desde, 1)); // saca el arrastrado y lo pone en su lugar nuevo

    setProyectos(nueva); // se ve al instante
    setDesde(null);
    setGuardando(true);
    try {
      setProyectos(await reordenarProyectos(nueva.map((p) => p.id))); // vuelve renumerada: 1, 2, 3...
      setError(null);
    } catch (e) {
      setProyectos(anterior); // si falla, queda como estaba
      setError(e instanceof Error ? e.message : "No se pudo guardar el orden");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <>
      {error && <p role="alert">{error}</p>}
      <ul>
        {proyectos.map((p, i) => (
          <li
            key={p.id}
            draggable={!guardando}
            onDragStart={() => setDesde(i)}
            onDragEnd={() => setDesde(null)}
            onDragOver={(e) => e.preventDefault()} // sin esto el navegador no deja soltar
            onDrop={() => soltarEn(i)}
            style={{ opacity: desde === i ? 0.5 : 1, cursor: guardando ? "wait" : "grab" }}
          >
            {i + 1}. {p.titulo} <small>({p.estado})</small>
          </li>
        ))}
      </ul>
    </>
  );
}
```

## 6. Reglas de negocio y notas

- **Solo el administrador edita**: todas las rutas del panel exigen token y que el usuario sea el del correo `ADMIN_CORREO` del backend. Cualquier otro usuario logueado recibe `403 Solo el administrador puede hacer esto`, aunque el registro esté abierto. La lectura pública (`GET /proyectos` y `GET /proyectos/:slug`) no pide token.
- **Visibilidad**: el público solo ve `estado: "publicado"`. Un proyecto en `borrador` o `privado` responde `404 Proyecto no encontrado` en `GET /proyectos/:slug`, igual que uno que no existe. Al crear, si no se manda `estado`, queda en `borrador`.
- **Lo pendiente no se publica**: en la vista pública se quitan las imágenes de la `galeria` y los `documentos` que todavía no tienen URL. Los `repositorios` no se filtran: siempre tienen URL.
- **Portada**: no hay un campo aparte; es la primera imagen de `galeria`. En la vista pública es la primera imagen que tiene URL (las pendientes ya vienen filtradas). Si `galeria` está vacía, no hay portada. Para cambiarla, se manda la `galeria` con otro orden (ver `elegirPortada` y `guardarPortada` en la sección 5).
- **URLs**: todas tienen que empezar con `https://` (no se acepta `http://`), ser válidas y tener hasta 500 caracteres. En `galeria` y `documentos`, para "sin URL" se manda `null`, nunca `""`. En `repositorios` la `url` es obligatoria.
- **Imágenes y PDF**: se suben con el servicio de archivos ([ARCHIVOS.md](./ARCHIVOS.md)) y después su URL se guarda acá con `PATCH /proyectos/:id` (en `galeria[].url`, donde la primera es la portada, o en `documentos[].url`). El servicio de archivos solo acepta imágenes y PDF de hasta 10 MB. Lo demás se aloja afuera (por ejemplo, en GitHub) y se guarda su URL `https://` directo: el **APK de prueba**, subido a un Release de GitHub, va como un repositorio más (ej. `{ "nombre": "APK de prueba (Android)", "url": "https://github.com/.../releases/..." }`), y los **PDF de más de 10 MB** (por ejemplo, un manual de usuario) van en `documentos` con su link externo. En esos campos sirve cualquier URL `https://`. Eliminar un archivo en el servicio de archivos no lo quita del proyecto (la URL queda rota hasta hacer `PATCH`), y eliminar un proyecto no borra sus archivos.
- **Eliminar una foto**: sacar una imagen de la `galeria` con `PATCH` (o con «Quitar» en el formulario) **no** borra el archivo de Cloudinary: queda ocupando lugar. Para sacarla del proyecto y borrarla de Cloudinary a la vez, usar `DELETE /proyectos/:id/galeria` con su `url`. Si otro recurso usa la misma URL, no se borra de Cloudinary (`archivo: "en-uso"`). Solo vale para la galería: los `documentos` (PDF) todavía no tienen un endpoint así.
- **PATCH reemplaza**: cada campo que se manda reemplaza su valor completo: `tecnologias`, `repositorios`, `galeria` y `documentos` se guardan enteros con lo que se manda. Lo más seguro es partir del proyecto que devolvió el panel, modificarlo y mandar el campo entero (ver `agregarRepositorio`, `agregarAGaleria` y `guardarPortada` en la sección 5).
- **Campos desconocidos**: `id`, `createdAt`, `updatedAt` y cualquier campo que no exista se ignoran sin error. Cuidado con los errores de tipeo: un campo mal escrito no da error, simplemente no se guarda.
- **Slug**:
  - Si no se manda al crear, se arma desde el título: sin tildes, en minúsculas, con guiones en lugar de espacios y símbolos (`"Facturación FCT"` → `facturacion-fct`, `"App 2.0 (beta)"` → `app-2-0-beta`).
  - Es único: si ya existe, responde `409` (no se le agrega un número solo).
  - **No cambia solo** al cambiar el título, para no romper los links compartidos. Para cambiarlo, mandar `slug` en `PATCH` (los links viejos dejan de funcionar).
  - `"admin"` está **reservado**, porque `GET /proyectos/admin` es la lista del panel.
  - `GET /proyectos/:slug` no distingue mayúsculas.
- **Orden**:
  - `orden` es la posición en el portafolio (1 = primero). Las listas vienen ordenadas por `orden`; si dos proyectos tienen el mismo, va primero el más viejo.
  - Al crear sin `orden`, va al final (el `orden` más alto + 1). Si se manda un `orden` a mano (en `POST` o `PATCH`), los demás proyectos **no se corren**: puede quedar repetido.
  - Al eliminar, los demás no se renumeran (quedan huecos, por ejemplo 1, 2, 4). No afecta el orden en que se muestran.
  - Para ordenar desde el panel, usar `PUT /proyectos/orden` con todos los ids: renumera todo `1, 2, 3...`. Hacen falta los proyectos de **todos** los estados, y el listado del panel trae hasta 100 por página, así que con más de 100 proyectos hay que pedir varias páginas (`listarTodosAdmin`). El máximo es 200 ids.
- **Destacados**: `destacado: true` sirve para la home de los mini-portafolios (`GET /proyectos?destacado=true`). No cambia el orden.
- **Paginación**: `limit` por defecto `50`, máximo `100`. Con menos de 50 proyectos publicados, alcanza con una sola llamada sin parámetros.
- **Textos**: la `descripcion` trae los párrafos separados por `\n\n`. Mostrarla con `white-space: pre-line` o partirla por `\n\n` en varios `<p>`. Nunca inyectarla como HTML.
- **Errores de validación (400)**: si un campo obligatorio falta o tiene otro tipo, el `mensaje` puede venir en inglés (ej. `Invalid input: expected string, received undefined`). Conviene validar en el front con `LIMITES_PROYECTO` (sección 4) antes de enviar.
- **CORS**: el dominio de **cada** mini-portafolio (y el del panel) tiene que estar en `CORS_ORIGIN` del `.env` del backend, separados por coma y con el origen exacto (protocolo + dominio + puerto, sin `/` al final). Ej.: `CORS_ORIGIN=https://panel.tu-dominio.com,https://proyectos.tu-dominio.com`. Si falta, el navegador bloquea la respuesta y `fetch` falla con un error de red (no llega ningún JSON). Las llamadas hechas desde un servidor (SSR) no pasan por CORS.
- **Auditoría**: cada llamada queda registrada en los logs del backend, con estas acciones: `proyectos.listar`, `proyectos.ver`, `proyectos.listar_admin`, `proyectos.ver_admin`, `proyectos.crear` (no guarda ningún valor del body, para que un proyecto privado no quede nombrado en los logs), `proyectos.reordenar`, `proyectos.actualizar`, `proyectos.eliminar` y `proyectos.eliminar_imagen` (guarda la `url` de la foto eliminada). Las visitas públicas también se registran (con IP y navegador). No cambia ninguna respuesta. Ver [LOGS.md](./LOGS.md).
- **Migración de los datos (2026-11-09)**: los proyectos guardados con el formato viejo (con `enlaces` y `portada`) se pasan al nuevo con `npm run migrar:proyectos` en el backend; primero conviene correr `npm run migrar:proyectos -- --simular`, que muestra qué haría sin escribir nada. Mueve `enlaces.repositorios` a `repositorios`, pone la `portada` como primera imagen de `galeria` y borra `enlaces.demo`, `enlaces.demoPorSolicitud`, `enlaces.tiendas` y `enlaces.apkDemo` (la salida lista, por proyecto, qué se borra, incluida la URL del APK si tenía, para volver a cargarlo como repositorio). Antes de escribir guarda un respaldo de los proyectos tal cual estaban en `seed/respaldos/` (no se sube a git). Se puede correr más de una vez: los proyectos ya migrados no se tocan.
- **No incluye** (todavía): búsqueda por texto; filtros públicos por `tipo`, tecnología o fecha (solo `destacado`); otro orden que no sea `orden`; papelera o deshacer (los `DELETE` son definitivos); borrar de Cloudinary los `documentos` o los archivos de un proyecto eliminado; subida de archivos (va por [ARCHIVOS.md](./ARCHIVOS.md)); verificar que las URL existan; contador de visitas; traducciones; publicación programada.

## 7. Historial de cambios

| Fecha | Cambio |
|---|---|
| 2026-10-30 | Versión inicial: lectura pública (`GET /proyectos`, `GET /proyectos/:slug`) y panel del administrador (listar, ver, crear, actualizar, reordenar y eliminar) |
| 2026-11-09 | El correo para pedir la demo por Meet ahora se lee de `perfil.contacto.correo` (antes `perfil.correoContacto`). Ver [PERFIL.md](./PERFIL.md#cómo-migrar-el-front-2026-11-09) |
| 2026-11-09 | **Rompe compatibilidad**: se elimina el objeto `enlaces` entero (`demo`, `demoPorSolicitud` con el botón "Pedí una demo por Meet", `tiendas` con sus opciones `playStore`/`appStore`, y `apkDemo` con su `nota`) y se elimina `portada`. `repositorios` pasa a estar directo en el proyecto (antes `enlaces.repositorios`; en `PATCH` reemplaza la lista completa, como las demás listas) y la portada es la primera imagen de `galeria`. El front tiene que dejar de leer y de mandar `enlaces` y `portada`: si los manda, se ignoran sin error (un `PATCH` que solo trae esos campos responde `400 Enviá al menos un campo para actualizar`). El APK de prueba se carga como un repositorio más (Release de GitHub) y los PDF de más de 10 MB en `documentos` con su link externo. La base existente se migra con `npm run migrar:proyectos` (ver la sección 6) |
| 2026-11-10 | Nuevo `DELETE /proyectos/:id/galeria` (body `{ url }`): saca una foto de la galería y borra el archivo de Cloudinary y de la biblioteca, salvo que otro recurso use la misma URL. Responde el proyecto actualizado y `archivo` (`"borrado"`, `"en-uso"` o `"externo"`). Nueva acción de log `proyectos.eliminar_imagen`. Los demás endpoints no cambian |
