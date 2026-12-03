# PERFIL

> Documento para el front. Describe cómo leer el perfil público del portafolio desde los mini-portafolios y cómo editarlo desde el panel de administración.

> **Cambio que rompe el front (2026-11-09)**: `correoContacto` y `redes` ya no existen sueltos. Ahora todo el contacto vive en un bloque `contacto` (`contacto.correo`, `contacto.redes`, etc.), que además suma teléfono/WhatsApp, mensaje, "abierto a", tiempo de respuesta, horario y link para agendar. Qué cambiar en el front, archivo por archivo: [Cómo migrar el front](#cómo-migrar-el-front-2026-11-09). **Este es el único documento que hace falta llevar al front.**

## 1. Resumen

El perfil es la presentación del portafolio: nombre, rol, frase, ubicación, disponibilidad, biografías, contacto (correo, teléfono/WhatsApp, redes, mensaje, temas a los que estás abierto, tiempo de respuesta, horario y link para agendar), habilidades, idiomas, datos curiosos, foto, CV y la **vista** (qué diseño de la web pública ven los visitantes). Es un **documento único**: no hay listado ni ids en la URL, siempre se lee y se edita "el" perfil.

Lo usan dos fronts distintos:

- **Mini-portafolios** (sitios públicos en otros dominios): leen `GET /perfil` sin token.
- **Panel de administración**: lee `GET /perfil/admin` y edita con `PUT /perfil` (crear o reemplazar entero) y `PATCH /perfil` (cambios parciales). Solo puede hacerlo el usuario cuyo correo es `ADMIN_CORREO`.

- **Módulo en el backend**: `src/modules/perfil/`
- **Base de las rutas**: `/api/perfil`
- **Requiere autenticación**: depende del endpoint. `GET /perfil` es público; `GET /perfil/admin`, `PUT /perfil` y `PATCH /perfil` piden token **del administrador**.

## 2. Convenciones

- **URL base**: `http://localhost:4000/api` (en producción, la del dominio real)
- **Headers**: `Content-Type: application/json`. En rutas privadas: `Authorization: Bearer <token>`
- **Respuesta exitosa**: `{ "ok": true, "data": ... }`. En todos los endpoints de este servicio: `{ "ok": true, "data": { "perfil": { ... } } }`
- **Respuesta de error**: `{ "ok": false, "message": "...", "details": ... }`. `details` solo viene en los errores de validación.
- **Admin**: `Authorization: Bearer <token>` de un usuario cuyo correo sea `ADMIN_CORREO`. El token se obtiene con el login (ver [LOGIN.md](./LOGIN.md)). Cualquier otro usuario recibe `403`.
- **CORS**: el dominio de cada mini-portafolio y el del panel tienen que estar en `CORS_ORIGIN` del `.env` del backend; si no, el navegador bloquea las llamadas (ver sección 6).
- **Fechas**: `createdAt` y `updatedAt` vienen en formato ISO (`"2026-10-30T14:00:00.000Z"`).

## 3. Endpoints

### `GET /perfil`

- **Auth**: pública
- **Descripción**: devuelve el perfil para mostrar en los portafolios. Oculta lo que todavía no se subió: `foto` y `cv` vienen en `null` mientras no tengan URL (ver [Vista pública y vista del panel](#vista-pública-y-vista-del-panel)).

**Body**: no lleva.

**Respuesta exitosa** (`200`)

```json
{
  "ok": true,
  "data": {
    "perfil": {
      "id": "6ae4b2c0f1a2b3c4d5e6f701",
      "nombreVisible": "Ricardo Ramirez",
      "rol": "Desarrollador Full Stack",
      "frase": "Desarrollo aplicaciones end to end.",
      "ubicacion": { "ciudad": "Buenos Aires", "pais": "Argentina" },
      "modalidad": "remoto",
      "disponibilidad": {
        "disponible": true,
        "texto": "Trabajando full time, pero abierto a escuchar nuevas ofertas."
      },
      "bioCorta": "Desarrollador Full Stack con foco en React, React Native y Node.js. Me gusta construir productos de principio a fin.",
      "bioLarga": "Soy desarrollador Full Stack y construyo aplicaciones web y móviles en producción, de punta a punta. Trabajo principalmente con React, React Native, Expo, TypeScript y Node.js.\n\nMe gusta entender el negocio detrás del producto, tener criterio y hacerme cargo de lo que entrego.",
      "contacto": {
        "correo": "contacto@mail.com",
        "telefono": { "numero": "+54 9 11 5555-1234", "whatsapp": true },
        "redes": [
          { "tipo": "linkedin", "url": "https://www.linkedin.com/in/ramirez-ricardo-dev" },
          { "tipo": "github", "url": "https://github.com/SHRicard" }
        ],
        "mensaje": "Estoy escuchando ideas: proyectos, colaboraciones o algún desafío en el que pueda sumarme.",
        "abiertoA": ["Nuevas ofertas laborales", "Proyectos freelance", "Hackatones y desafíos", "Colaboraciones"],
        "tiempoRespuesta": "Respondo en menos de 24 h",
        "horario": "Lun a vie, 9 a 18 h (GMT-3)",
        "agenda": "https://cal.com/ejemplo/30min"
      },
      "habilidades": [
        { "nombre": "React", "categoria": "front" },
        { "nombre": "TypeScript", "categoria": "front" },
        { "nombre": "React Native", "categoria": "mobile" },
        { "nombre": "Node.js", "categoria": "back" },
        { "nombre": "MongoDB", "categoria": "base-de-datos" },
        { "nombre": "Git", "categoria": "herramientas" }
      ],
      "idiomas": [
        { "idioma": "Español", "nivel": "nativo" },
        { "idioma": "Inglés", "nivel": "basico" }
      ],
      "datosCuriosos": [
        { "titulo": "Aprendiendo", "valor": "Desarrollo móvil", "tipo": "profesional" },
        { "titulo": "En mi tiempo libre", "valor": "Creo mis propias apps móviles", "tipo": "personal" },
        { "titulo": "Mate por día", "valor": "1 termo (~1 litro)", "tipo": "personal" }
      ],
      "foto": null,
      "cv": null,
      "vista": "rr-dev",
      "createdAt": "2026-10-30T14:00:00.000Z",
      "updatedAt": "2026-10-30T14:00:00.000Z"
    }
  }
}
```

Las listas (`contacto.redes`, `contacto.abiertoA`, `habilidades`, `idiomas`, `datosCuriosos`) vienen en el orden en que se guardaron y pueden venir vacías (`[]`). Nunca vienen `_id`, `__v` ni datos internos.

`contacto` siempre viene, con todas sus claves. Lo opcional que no se cargó viene vacío y el front no lo muestra: `telefono` y `agenda` en `null`, `redes` y `abiertoA` en `[]`, y `mensaje`, `tiempoRespuesta` y `horario` en `""`. Ejemplo de un contacto con solo el correo:

```json
{
  "correo": "contacto@mail.com",
  "telefono": null,
  "redes": [],
  "mensaje": "",
  "abiertoA": [],
  "tiempoRespuesta": "",
  "horario": "",
  "agenda": null
}
```

`vista` es la **id** del diseño de la web pública que eligió el administrador: la carpeta de la vista en el front (`src/vistas/<id>/`), no su nombre visible. Por ejemplo `"rr-dev"`, la vista que en la app se llama «mi.universo». Es la misma para todos los visitantes: el front la usa para decidir qué diseño dibujar con estos mismos datos. Si viene `null`, todavía no se eligió ninguna y el front usa su vista por defecto.

**Errores posibles**

| Código | Cuándo | `message` |
|---|---|---|
| 404 | Todavía no se creó el perfil (nunca se hizo `PUT /perfil`) | `El perfil todavía no está cargado` |
| 500 | Error inesperado del servidor (por ejemplo, la base no responde) | `Error interno del servidor` |

---

### `GET /perfil/admin`

- **Auth**: Admin (Bearer de un usuario cuyo correo sea `ADMIN_CORREO`)
- **Descripción**: devuelve el perfil **tal cual está guardado**, para cargar el formulario del panel. A diferencia de `GET /perfil`, muestra `foto` y `cv` aunque todavía no tengan URL.

**Body**: no lleva.

**Respuesta exitosa** (`200`). Ejemplo con el texto alternativo de la foto ya cargado, pero sin la imagen ni el PDF subidos todavía:

```json
{
  "ok": true,
  "data": {
    "perfil": {
      "id": "6ae4b2c0f1a2b3c4d5e6f701",
      "nombreVisible": "Ricardo Ramirez",
      "rol": "Desarrollador Full Stack",
      "frase": "Desarrollo aplicaciones end to end.",
      "ubicacion": { "ciudad": "Buenos Aires", "pais": "Argentina" },
      "modalidad": "remoto",
      "disponibilidad": {
        "disponible": true,
        "texto": "Trabajando full time, pero abierto a escuchar nuevas ofertas."
      },
      "bioCorta": "Desarrollador Full Stack con foco en React, React Native y Node.js. Me gusta construir productos de principio a fin.",
      "bioLarga": "Soy desarrollador Full Stack y construyo aplicaciones web y móviles en producción, de punta a punta. Trabajo principalmente con React, React Native, Expo, TypeScript y Node.js.\n\nMe gusta entender el negocio detrás del producto, tener criterio y hacerme cargo de lo que entrego.",
      "contacto": {
        "correo": "contacto@mail.com",
        "telefono": { "numero": "+54 9 11 5555-1234", "whatsapp": true },
        "redes": [
          { "tipo": "linkedin", "url": "https://www.linkedin.com/in/ramirez-ricardo-dev" },
          { "tipo": "github", "url": "https://github.com/SHRicard" }
        ],
        "mensaje": "Estoy escuchando ideas: proyectos, colaboraciones o algún desafío en el que pueda sumarme.",
        "abiertoA": ["Nuevas ofertas laborales", "Proyectos freelance", "Hackatones y desafíos", "Colaboraciones"],
        "tiempoRespuesta": "Respondo en menos de 24 h",
        "horario": "Lun a vie, 9 a 18 h (GMT-3)",
        "agenda": "https://cal.com/ejemplo/30min"
      },
      "habilidades": [
        { "nombre": "React", "categoria": "front" },
        { "nombre": "TypeScript", "categoria": "front" },
        { "nombre": "React Native", "categoria": "mobile" },
        { "nombre": "Node.js", "categoria": "back" },
        { "nombre": "MongoDB", "categoria": "base-de-datos" },
        { "nombre": "Git", "categoria": "herramientas" }
      ],
      "idiomas": [
        { "idioma": "Español", "nivel": "nativo" },
        { "idioma": "Inglés", "nivel": "basico" }
      ],
      "datosCuriosos": [
        { "titulo": "Aprendiendo", "valor": "Desarrollo móvil", "tipo": "profesional" },
        { "titulo": "En mi tiempo libre", "valor": "Creo mis propias apps móviles", "tipo": "personal" },
        { "titulo": "Mate por día", "valor": "1 termo (~1 litro)", "tipo": "personal" }
      ],
      "foto": { "url": null, "alt": "Foto de perfil de Ricardo Ramirez" },
      "cv": { "url": null },
      "vista": "rr-dev",
      "createdAt": "2026-10-30T14:00:00.000Z",
      "updatedAt": "2026-10-30T15:20:00.000Z"
    }
  }
}
```

Con ese mismo perfil guardado, `GET /perfil` responde `"foto": null` y `"cv": null`.

#### Vista pública y vista del panel

Todos los campos son iguales en las dos vistas **salvo `foto` y `cv`**:

| Guardado en la base | `GET /perfil` (público) | `GET /perfil/admin` (panel) |
|---|---|---|
| `"foto": null` | `"foto": null` | `"foto": null` |
| `"foto": { "url": null, "alt": "Foto de perfil de Ricardo Ramirez" }` | `"foto": null` | `"foto": { "url": null, "alt": "Foto de perfil de Ricardo Ramirez" }` |
| `"foto": { "url": "https://res.cloudinary.com/demo/image/upload/v1761830000/portafolio/perfil/foto.webp", "alt": "Foto de perfil de Ricardo Ramirez" }` | igual que lo guardado | igual que lo guardado |
| `"cv": null` | `"cv": null` | `"cv": null` |
| `"cv": { "url": null }` | `"cv": null` | `"cv": { "url": null }` |
| `"cv": { "url": "https://res.cloudinary.com/demo/image/upload/v1761830000/portafolio/perfil/cv.pdf" }` | igual que lo guardado | igual que lo guardado |

Regla práctica: en un mini-portafolio, si `foto` (o `cv`) no es `null`, su `url` siempre es una URL `https://` lista para usar.

**Errores posibles**

| Código | Cuándo | `message` |
|---|---|---|
| 401 | Sin token (o el header no empieza con `Bearer `) | `Falta el token de autenticación` |
| 401 | Token inválido o vencido | `Token inválido o expirado` |
| 403 | El token es válido pero el usuario no es el administrador (su correo no es `ADMIN_CORREO`, o la cuenta ya no existe) | `Solo el administrador puede hacer esto` |
| 404 | Todavía no se creó el perfil: el panel tiene que mostrar el formulario vacío y guardar con `PUT /perfil` | `El perfil todavía no está cargado` |
| 500 | Error inesperado del servidor | `Error interno del servidor` |

---

### `PUT /perfil`

- **Auth**: Admin (Bearer de un usuario cuyo correo sea `ADMIN_CORREO`)
- **Descripción**: **crea el perfil si no existe o lo reemplaza entero**. Se manda el perfil completo: los campos opcionales que no se manden quedan con su valor por defecto (las listas vacías, `foto` y `cv` en `null`), **aunque antes tuvieran datos**. La única excepción es `vista`: si no se manda, queda la que estaba. Para cambiar solo algunos campos, usar `PATCH /perfil`.

**Body**

Los textos se recortan (trim) antes de validar: un texto con solo espacios cuenta como vacío. Los campos que no están en esta tabla (por ejemplo `id`, `createdAt` o `updatedAt`) se ignoran.

| Campo | Tipo | Obligatorio | Reglas |
|---|---|---|---|
| `nombreVisible` | string | sí | 1 a 80 caracteres |
| `rol` | string | sí | 1 a 80 caracteres |
| `frase` | string | sí | 1 a 100 caracteres |
| `ubicacion` | objeto | sí | `{ ciudad, pais }` |
| `ubicacion.ciudad` | string | sí | 1 a 80 caracteres |
| `ubicacion.pais` | string | sí | 1 a 80 caracteres |
| `modalidad` | string | sí | `remoto`, `hibrido` o `presencial` |
| `disponibilidad` | objeto | sí | `{ disponible, texto }` |
| `disponibilidad.disponible` | boolean | sí | `true` o `false` (no acepta `"true"` como texto) |
| `disponibilidad.texto` | string | no | 0 a 160 caracteres. Por defecto `""` |
| `bioCorta` | string | sí | 1 a 280 caracteres |
| `bioLarga` | string | sí | 1 a 2000 caracteres. Acepta saltos de línea (`\n`) |
| `contacto` | objeto | sí | Ver las filas `contacto.*`. Solo `contacto.correo` es obligatorio |
| `contacto.correo` | string | sí | email válido, máximo 120 caracteres (se guarda en minúsculas) |
| `contacto.telefono` | objeto o `null` | no | `{ numero, whatsapp }`. Por defecto `null` (sin teléfono) |
| `contacto.telefono.numero` | string | sí, si se manda `telefono` | Formato internacional: empieza con `+` y el código de país, después dígitos, espacios, `-` o `()`. De 7 a 26 caracteres. Ej. `+54 9 11 5555-1234` |
| `contacto.telefono.whatsapp` | boolean | no | `true` si el número tiene WhatsApp. Por defecto `false` |
| `contacto.redes` | array | no | máximo 20 elementos. Por defecto `[]` |
| `contacto.redes[].tipo` | string | sí | `github`, `linkedin`, `behance`, `dribbble`, `instagram`, `x`, `youtube`, `sitio` u `otra` |
| `contacto.redes[].url` | string | sí | URL que empiece con `https://`, máximo 500 caracteres |
| `contacto.mensaje` | string | no | 0 a 200 caracteres. Por defecto `""`. Ej. "Estoy escuchando ideas: proyectos, colaboraciones o algún desafío…" |
| `contacto.abiertoA` | array de strings | no | máximo 10 elementos, cada uno de 1 a 40 caracteres. Por defecto `[]`. Ej. `["Proyectos freelance", "Hackatones y desafíos"]` |
| `contacto.tiempoRespuesta` | string | no | 0 a 60 caracteres. Por defecto `""`. Ej. "Respondo en menos de 24 h" |
| `contacto.horario` | string | no | 0 a 80 caracteres. Por defecto `""`. Ej. "Lun a vie, 9 a 18 h (GMT-3)" |
| `contacto.agenda` | string o `null` | no | URL para agendar una llamada (Calendly, Cal.com…) que empiece con `https://`, máximo 500 caracteres. Por defecto `null` |
| `habilidades` | array | no | máximo 100 elementos. Por defecto `[]` |
| `habilidades[].nombre` | string | sí | 1 a 50 caracteres |
| `habilidades[].categoria` | string | sí | `front`, `back`, `mobile`, `base-de-datos`, `diseno`, `herramientas` u `otra` |
| `idiomas` | array | no | máximo 20 elementos. Por defecto `[]` |
| `idiomas[].idioma` | string | sí | 1 a 40 caracteres |
| `idiomas[].nivel` | string | sí | `basico`, `intermedio`, `avanzado` o `nativo` |
| `datosCuriosos` | array | no | máximo 30 elementos. Por defecto `[]` |
| `datosCuriosos[].titulo` | string | sí | 1 a 60 caracteres |
| `datosCuriosos[].valor` | string | sí | 1 a 100 caracteres |
| `datosCuriosos[].tipo` | string | sí | `profesional` o `personal` |
| `foto` | objeto o `null` | no | `{ url, alt }`. Por defecto `null` |
| `foto.url` | string o `null` | no | URL que empiece con `https://`, máximo 500 caracteres. Por defecto `null` (imagen todavía no subida) |
| `foto.alt` | string | sí, si se manda `foto` | 1 a 200 caracteres (texto alternativo de la imagen) |
| `cv` | objeto o `null` | no | `{ url }`. Por defecto `null` |
| `cv.url` | string o `null` | no | URL que empiece con `https://`, máximo 500 caracteres. Por defecto `null` (PDF todavía no subido) |
| `vista` | string o `null` | no | Id de una vista del front: minúsculas y números, separados por `.` o `-` (ej. `mi.universo`, `rr-dev`), máximo 40 caracteres. `null` = la vista por defecto del front. **Si no se manda, se conserva la que estaba** (al crear el perfil queda en `null`) |

Ejemplo de body mínimo (solo los obligatorios, más el texto alternativo de la foto):

```json
{
  "nombreVisible": "Ricardo Ramirez",
  "rol": "Desarrollador Full Stack",
  "frase": "Desarrollo aplicaciones end to end.",
  "ubicacion": { "ciudad": "Buenos Aires", "pais": "Argentina" },
  "modalidad": "remoto",
  "disponibilidad": { "disponible": true },
  "bioCorta": "Desarrollador Full Stack con foco en React, React Native y Node.js. Me gusta construir productos de principio a fin.",
  "bioLarga": "Soy desarrollador Full Stack y construyo aplicaciones web y móviles en producción, de punta a punta.",
  "contacto": { "correo": "Contacto@Mail.com" },
  "foto": { "alt": "Foto de perfil de Ricardo Ramirez" }
}
```

**Respuesta exitosa** (`200`, tanto si lo creó como si lo reemplazó). Devuelve el perfil guardado en el mismo formato que `GET /perfil/admin` (sin ocultar `foto` ni `cv`). Para el body de arriba, con el perfil recién creado (si ya existía, `vista` trae la que estaba elegida):

```json
{
  "ok": true,
  "data": {
    "perfil": {
      "id": "6ae4b2c0f1a2b3c4d5e6f701",
      "nombreVisible": "Ricardo Ramirez",
      "rol": "Desarrollador Full Stack",
      "frase": "Desarrollo aplicaciones end to end.",
      "ubicacion": { "ciudad": "Buenos Aires", "pais": "Argentina" },
      "modalidad": "remoto",
      "disponibilidad": { "disponible": true, "texto": "" },
      "bioCorta": "Desarrollador Full Stack con foco en React, React Native y Node.js. Me gusta construir productos de principio a fin.",
      "bioLarga": "Soy desarrollador Full Stack y construyo aplicaciones web y móviles en producción, de punta a punta.",
      "contacto": {
        "correo": "contacto@mail.com",
        "telefono": null,
        "redes": [],
        "mensaje": "",
        "abiertoA": [],
        "tiempoRespuesta": "",
        "horario": "",
        "agenda": null
      },
      "habilidades": [],
      "idiomas": [],
      "datosCuriosos": [],
      "foto": { "url": null, "alt": "Foto de perfil de Ricardo Ramirez" },
      "cv": null,
      "vista": null,
      "createdAt": "2026-10-30T14:00:00.000Z",
      "updatedAt": "2026-10-30T14:00:00.000Z"
    }
  }
}
```

**Mensajes de validación** (`details[].mensaje` en los `400`, iguales en `PUT` y `PATCH`)

| Caso | `mensaje` |
|---|---|
| Texto obligatorio vacío o con solo espacios | `Este campo es obligatorio` |
| Texto demasiado largo | `Máximo 80 caracteres` (el número cambia según el campo: 40, 50, 60, 80, 100, 120, 160, 200, 280 o 2000) |
| Valor fuera de las opciones (`modalidad`, `contacto.redes[].tipo`, `habilidades[].categoria`, `idiomas[].nivel`, `datosCuriosos[].tipo`) | `Valor inválido. Opciones: ` + la lista. Por ejemplo `Valor inválido. Opciones: remoto, hibrido, presencial` |
| `disponibilidad.disponible` no es booleano | `disponible tiene que ser true o false` |
| `contacto.correo` no es un email | `Correo electrónico inválido` |
| `contacto.telefono.numero` sin `+` y código de país, con letras, o muy corto o largo | `Teléfono inválido: usá el formato internacional, por ejemplo +54 9 11 5555-1234` |
| `contacto.telefono.whatsapp` no es booleano | `whatsapp tiene que ser true o false` |
| `contacto.abiertoA` con un elemento vacío | `Este campo es obligatorio` (en `contacto.abiertoA.0`, con el índice) |
| URL que no empieza con `https://` o no se puede interpretar | `URL inválida: tiene que empezar con https://` |
| URL de más de 500 caracteres | `La URL es demasiado larga` |
| `vista` con mayúsculas, espacios, `_` u otros símbolos, o que empieza o termina con `.` o `-` | `Vista inválida: solo minúsculas, números, puntos y guiones (ej. mi.universo)` |
| Demasiados elementos en una lista | `Máximo 20 redes` · `Máximo 10 elementos` (`contacto.abiertoA`) · `Máximo 100 habilidades` · `Máximo 20 idiomas` · `Máximo 30 datos curiosos` |
| `PATCH` sin ningún campo válido (`campo` viene vacío: `""`) | `Enviá al menos un campo para actualizar` |
| Falta un campo obligatorio o tiene otro tipo (por ejemplo `null` en un texto) | Mensaje por defecto de la librería, en inglés. Por ejemplo `Invalid input: expected string, received undefined` |
| `PUT` con el formato viejo (`correoContacto` y `redes` sueltos, sin `contacto`) | `Invalid input: expected object, received undefined` en `campo: "contacto"` |

`campo` es la ruta del dato con puntos, incluidos los índices de las listas: `nombreVisible`, `ubicacion.ciudad`, `contacto.correo`, `contacto.redes.0.url`, `contacto.telefono.numero`, `foto.alt`. Ejemplo:

```json
{
  "ok": false,
  "message": "Datos inválidos",
  "details": [
    { "campo": "modalidad", "mensaje": "Valor inválido. Opciones: remoto, hibrido, presencial" },
    { "campo": "contacto.redes.0.url", "mensaje": "URL inválida: tiene que empezar con https://" },
    { "campo": "contacto.telefono.numero", "mensaje": "Teléfono inválido: usá el formato internacional, por ejemplo +54 9 11 5555-1234" },
    { "campo": "foto.alt", "mensaje": "Invalid input: expected string, received undefined" }
  ]
}
```

**Errores posibles**

| Código | Cuándo | `message` |
|---|---|---|
| 400 | El body no es un JSON válido | `JSON mal formado` |
| 400 | Algún campo no cumple las reglas, falta un obligatorio, o el body no es un objeto (por ejemplo, se mandó sin `Content-Type: application/json`) | `Datos inválidos` (con `details`, ver arriba) |
| 401 | Sin token (o el header no empieza con `Bearer `) | `Falta el token de autenticación` |
| 401 | Token inválido o vencido | `Token inválido o expirado` |
| 403 | El usuario no es el administrador | `Solo el administrador puede hacer esto` |
| 500 | Error inesperado del servidor | `Error interno del servidor` |

`PUT` nunca responde `404`: si el perfil no existe, lo crea.

---

### `PATCH /perfil`

- **Auth**: Admin (Bearer de un usuario cuyo correo sea `ADMIN_CORREO`)
- **Descripción**: actualiza **solo los campos que se mandan** (al menos uno). Cada campo enviado **reemplaza su valor completo**: los objetos (`ubicacion`, `disponibilidad`, `contacto`, `foto`, `cv`) y las listas (`habilidades`, `idiomas`, `datosCuriosos`) no se combinan con lo que había. El perfil tiene que existir (crearlo antes con `PUT /perfil`).

**Body**

Mismos campos y reglas que `PUT /perfil`, pero todos opcionales. Dentro de cada objeto o elemento de lista que se mande, las reglas son las mismas que en `PUT` (por ejemplo, si se manda `foto`, `foto.alt` es obligatorio).

| Campo | Tipo | Qué pasa al mandarlo |
|---|---|---|
| `nombreVisible`, `rol`, `frase`, `bioCorta`, `bioLarga` | string | Reemplaza el texto |
| `modalidad` | string | Reemplaza el valor |
| `ubicacion` | objeto | Reemplaza el objeto entero: mandar `ciudad` y `pais` |
| `disponibilidad` | objeto | Reemplaza el objeto entero: si no se manda `texto`, queda en `""` |
| `contacto` | objeto | Reemplaza el bloque entero: `correo` es obligatorio y lo que no se mande queda vacío (`telefono` y `agenda` en `null`, `redes` y `abiertoA` en `[]`, los textos en `""`). Mandar siempre el contacto completo |
| `habilidades`, `idiomas`, `datosCuriosos` | array | Reemplaza la lista entera. `[]` la vacía |
| `foto` | objeto o `null` | Reemplaza el objeto entero: si no se manda `url`, queda en `null`. `null` quita la foto |
| `cv` | objeto o `null` | Reemplaza el objeto entero: si no se manda `url`, queda en `null`. `null` quita el CV |
| `vista` | string o `null` | Cambia el diseño que ven todos los visitantes. `null` vuelve a la vista por defecto del front |

En el primer nivel, solo `foto`, `cv` y `vista` aceptan `null` (`{ "contacto": null }` responde `400`). Dentro de `contacto`, aceptan `null` `telefono` y `agenda`. Mandar `null` en cualquier otro campo responde `400`. Los campos desconocidos se ignoran (también `correoContacto` y `redes` del formato viejo); si después de ignorarlos no queda ninguno, responde `400` con `Enviá al menos un campo para actualizar`.

Ejemplos de body:

```json
{ "vista": "rr-dev" }
```

```json
{ "disponibilidad": { "disponible": false, "texto": "Sin disponibilidad hasta marzo." } }
```

```json
{
  "contacto": {
    "correo": "contacto@mail.com",
    "telefono": { "numero": "+54 9 11 5555-1234", "whatsapp": true },
    "redes": [
      { "tipo": "linkedin", "url": "https://www.linkedin.com/in/ramirez-ricardo-dev" },
      { "tipo": "github", "url": "https://github.com/SHRicard" },
      { "tipo": "youtube", "url": "https://www.youtube.com/@ejemplo" }
    ],
    "mensaje": "Estoy escuchando ideas: proyectos, colaboraciones o algún desafío en el que pueda sumarme.",
    "abiertoA": ["Nuevas ofertas laborales", "Proyectos freelance", "Hackatones y desafíos", "Colaboraciones"],
    "tiempoRespuesta": "Respondo en menos de 24 h",
    "horario": "Lun a vie, 9 a 18 h (GMT-3)",
    "agenda": "https://cal.com/ejemplo/30min"
  }
}
```

```json
{
  "foto": {
    "url": "https://res.cloudinary.com/demo/image/upload/v1761830000/portafolio/perfil/foto.webp",
    "alt": "Foto de perfil de Ricardo Ramirez"
  }
}
```

```json
{
  "idiomas": [
    { "idioma": "Español", "nivel": "nativo" },
    { "idioma": "Inglés", "nivel": "intermedio" }
  ]
}
```

```json
{ "cv": null }
```

Cuidado con los reemplazos completos:

| Se manda | Resultado |
|---|---|
| `{ "foto": { "alt": "Nuevo texto" } }` | Cambia el `alt` **y borra la URL** (`url: null`): la foto deja de verse en los portafolios. Para cambiar solo el `alt`, mandar también la `url` actual |
| `{ "disponibilidad": { "disponible": true } }` | `texto` vuelve a `""` |
| `{ "contacto": { "correo": "nuevo@mail.com" } }` | Cambia el correo **y borra todo lo demás del contacto**: teléfono, redes, mensaje, "abierto a", horario y agenda. Para cambiar un solo dato, mandar el contacto actual con ese dato modificado |
| `{ "contacto": { ...contactoActual, "redes": [...contactoActual.redes, nuevaRed] } }` | Agrega una red sin perder el resto (forma correcta) |
| `{ "habilidades": [{ "nombre": "Docker", "categoria": "herramientas" }] }` | Queda **solo** Docker. Para agregar una habilidad, mandar la lista actual más la nueva |

**Respuesta exitosa** (`200`): `{ "ok": true, "data": { "perfil": { ... } } }` con el perfil completo ya actualizado, en el mismo formato que `GET /perfil/admin` (sin ocultar `foto` ni `cv`). `updatedAt` cambia; `id` y `createdAt` no.

**Errores posibles**

| Código | Cuándo | `message` |
|---|---|---|
| 400 | El body no es un JSON válido | `JSON mal formado` |
| 400 | Algún campo no cumple las reglas, el body está vacío o solo trae campos desconocidos | `Datos inválidos` (con `details`, ver `PUT /perfil`) |
| 401 | Sin token (o el header no empieza con `Bearer `) | `Falta el token de autenticación` |
| 401 | Token inválido o vencido | `Token inválido o expirado` |
| 403 | El usuario no es el administrador | `Solo el administrador puede hacer esto` |
| 404 | Todavía no se creó el perfil | `El perfil todavía no está cargado: crealo primero con PUT /perfil` |
| 500 | Error inesperado del servidor | `Error interno del servidor` |

## 4. Tipos TypeScript para el front

```ts
// Copiar tal cual al proyecto del front

// --- Opciones (enums) ---
export type Modalidad = "remoto" | "hibrido" | "presencial";
export type TipoRed = "github" | "linkedin" | "behance" | "dribbble" | "instagram" | "x" | "youtube" | "sitio" | "otra";
export type CategoriaHabilidad = "front" | "back" | "mobile" | "base-de-datos" | "diseno" | "herramientas" | "otra";
export type NivelIdioma = "basico" | "intermedio" | "avanzado" | "nativo";
export type TipoDatoCurioso = "profesional" | "personal";

// Las mismas opciones como listas, para armar los <select> del panel
export const MODALIDADES: Modalidad[] = ["remoto", "hibrido", "presencial"];
export const REDES: TipoRed[] = ["github", "linkedin", "behance", "dribbble", "instagram", "x", "youtube", "sitio", "otra"];
export const CATEGORIAS_HABILIDAD: CategoriaHabilidad[] = ["front", "back", "mobile", "base-de-datos", "diseno", "herramientas", "otra"];
export const NIVELES_IDIOMA: NivelIdioma[] = ["basico", "intermedio", "avanzado", "nativo"];
export const TIPOS_DATO_CURIOSO: TipoDatoCurioso[] = ["profesional", "personal"];

// --- Subtipos ---
export interface Ubicacion {
  ciudad: string;
  pais: string;
}

export interface Disponibilidad {
  disponible: boolean;
  /** Puede venir vacío ("") */
  texto: string;
}

export interface Red {
  tipo: TipoRed;
  /** Siempre https:// */
  url: string;
}

export interface Telefono {
  /** Formato internacional, con + y código de país. Ej. "+54 9 11 5555-1234" */
  numero: string;
  /** true = el número tiene WhatsApp (mostrar el botón wa.me) */
  whatsapp: boolean;
}

/** Siempre viene con todas las claves. Lo vacío ("", [] o null) no se muestra */
export interface Contacto {
  /** Siempre viene, en minúsculas */
  correo: string;
  /** null = sin teléfono */
  telefono: Telefono | null;
  /** Lista abierta: se pueden sumar más redes (máximo 20) */
  redes: Red[];
  /** Ej. "Estoy escuchando ideas: proyectos, colaboraciones o algún desafío…". Puede venir "" */
  mensaje: string;
  /** Chips "Abierto a". Puede venir [] */
  abiertoA: string[];
  /** Ej. "Respondo en menos de 24 h". Puede venir "" */
  tiempoRespuesta: string;
  /** Ej. "Lun a vie, 9 a 18 h (GMT-3)". Puede venir "" */
  horario: string;
  /** URL https para agendar una llamada (Calendly, Cal.com…). null = no hay */
  agenda: string | null;
}

export interface Habilidad {
  nombre: string;
  categoria: CategoriaHabilidad;
}

export interface Idioma {
  idioma: string;
  nivel: NivelIdioma;
}

export interface DatoCurioso {
  titulo: string;
  valor: string;
  tipo: TipoDatoCurioso;
}

export interface Foto {
  /** null = la imagen todavía no se subió (solo pasa en la vista del panel) */
  url: string | null;
  alt: string;
}

export interface Cv {
  /** null = el PDF todavía no se subió (solo pasa en la vista del panel) */
  url: string | null;
}

// --- Perfil ---
/** Lo que devuelven GET /perfil/admin, PUT /perfil y PATCH /perfil */
export interface Perfil {
  id: string;
  nombreVisible: string;
  rol: string;
  frase: string;
  ubicacion: Ubicacion;
  modalidad: Modalidad;
  disponibilidad: Disponibilidad;
  bioCorta: string;
  bioLarga: string;
  contacto: Contacto;
  habilidades: Habilidad[];
  idiomas: Idioma[];
  datosCuriosos: DatoCurioso[];
  foto: Foto | null;
  cv: Cv | null;
  /** Id (carpeta) del diseño de la web pública, no su nombre: ej. "rr-dev" («mi.universo»). null = la vista por defecto del front */
  vista: string | null;
  /** Fecha ISO */
  createdAt: string;
  /** Fecha ISO */
  updatedAt: string;
}

/** Lo que devuelve GET /perfil: foto y cv solo vienen si tienen URL */
export interface PerfilPublico extends Omit<Perfil, "foto" | "cv"> {
  foto: { url: string; alt: string } | null;
  cv: { url: string } | null;
}

// --- Lo que se manda ---
export interface FotoInput {
  /** Si no se manda, queda en null */
  url?: string | null;
  alt: string;
}

export interface CvInput {
  /** Si no se manda, queda en null */
  url?: string | null;
}

export interface TelefonoInput {
  numero: string;
  /** Por defecto false */
  whatsapp?: boolean;
}

/** Solo correo es obligatorio. Lo que no se mande queda vacío ("", [] o null), aunque antes tuviera datos */
export interface ContactoInput {
  correo: string;
  telefono?: TelefonoInput | null;
  redes?: Red[];
  mensaje?: string;
  abiertoA?: string[];
  tiempoRespuesta?: string;
  horario?: string;
  agenda?: string | null;
}

/** Body de PUT /perfil (perfil completo). Lo opcional que no se mande queda con su valor por defecto */
export interface GuardarPerfilInput {
  nombreVisible: string;
  rol: string;
  frase: string;
  ubicacion: Ubicacion;
  modalidad: Modalidad;
  /** texto: por defecto "" */
  disponibilidad: { disponible: boolean; texto?: string };
  bioCorta: string;
  bioLarga: string;
  contacto: ContactoInput;
  /** Por defecto [] */
  habilidades?: Habilidad[];
  /** Por defecto [] */
  idiomas?: Idioma[];
  /** Por defecto [] */
  datosCuriosos?: DatoCurioso[];
  /** Por defecto null */
  foto?: FotoInput | null;
  /** Por defecto null */
  cv?: CvInput | null;
  /** Si no se manda, se conserva la que estaba (al crear el perfil, null) */
  vista?: string | null;
}

/**
 * Body de PATCH /perfil: al menos un campo.
 * Cada campo enviado reemplaza su valor completo (objetos y listas incluidos, también contacto).
 * En el primer nivel, solo foto, cv y vista aceptan null.
 */
export type ActualizarPerfilInput = Partial<GuardarPerfilInput>;

// --- Formato de respuesta (común a todo el backend) ---
export interface ApiSuccess<T> {
  ok: true;
  data: T;
}

export interface ApiFailure {
  ok: false;
  message: string;
  details?: { campo: string; mensaje: string }[] | string;
  /** Solo en desarrollo, en los errores 500 */
  stack?: string;
}
```

## 5. Ejemplo de uso en React

### Mini-portafolios (público, sin token)

Un `fetch` simple, **sin headers**: así el navegador no hace la petición previa de CORS (`OPTIONS`). No hace falta token.

```ts
// api/perfil-publico.ts
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000/api";

/** Devuelve el perfil público, o null si todavía no está cargado (404) */
export async function getPerfilPublico(signal?: AbortSignal): Promise<PerfilPublico | null> {
  const res = await fetch(`${API_URL}/perfil`, { signal });
  const json: ApiSuccess<{ perfil: PerfilPublico }> | ApiFailure = await res.json();

  if (!json.ok) {
    if (res.status === 404) return null; // "El perfil todavía no está cargado"
    throw new Error(json.message);
  }
  return json.data.perfil;
}
```

```tsx
// hooks/usePerfil.ts
import { useEffect, useState } from "react";
import { getPerfilPublico } from "../api/perfil-publico";

export function usePerfil() {
  const [perfil, setPerfil] = useState<PerfilPublico | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const control = new AbortController();
    getPerfilPublico(control.signal)
      .then(setPerfil)
      .catch((e: Error) => {
        if (e.name !== "AbortError") setError(e.message);
      })
      .finally(() => setCargando(false));
    return () => control.abort();
  }, []);

  return { perfil, cargando, error };
}
```

```tsx
// components/Presentacion.tsx
import { usePerfil } from "../hooks/usePerfil";

export function Presentacion() {
  const { perfil, cargando, error } = usePerfil();

  if (cargando) return <p>Cargando…</p>;
  if (error) return <p>No se pudo cargar el perfil.</p>;
  if (!perfil) return null; // todavía no hay perfil cargado

  return (
    <section>
      {/* foto y cv solo vienen si tienen URL: alcanza con chequear null */}
      {perfil.foto && <img src={perfil.foto.url} alt={perfil.foto.alt} />}
      <h1>{perfil.nombreVisible}</h1>
      <h2>{perfil.rol}</h2>
      <p>{perfil.frase}</p>
      <p>
        {perfil.ubicacion.ciudad}, {perfil.ubicacion.pais} · {perfil.modalidad}
      </p>
      {perfil.disponibilidad.disponible && <p>{perfil.disponibilidad.texto || "Disponible"}</p>}
      {/* bioLarga trae saltos de línea: respetarlos con CSS, sin inyectar HTML */}
      <p style={{ whiteSpace: "pre-line" }}>{perfil.bioLarga}</p>
      <SeccionContacto contacto={perfil.contacto} />
      {perfil.cv && <a href={perfil.cv.url} target="_blank" rel="noopener noreferrer">Descargar CV</a>}
    </section>
  );
}
```

El apartado de contacto. Cada dato opcional se muestra solo si tiene valor, así el bloque nunca queda con huecos:

```ts
// utils/contacto.ts
/** "+54 9 11 5555-1234" -> "tel:+5491155551234" */
export const urlTelefono = (numero: string) => `tel:+${numero.replace(/\D/g, "")}`;

/** "+54 9 11 5555-1234" -> "https://wa.me/5491155551234" (wa.me pide solo dígitos, sin +) */
export const urlWhatsapp = (numero: string, texto?: string) =>
  `https://wa.me/${numero.replace(/\D/g, "")}${texto ? `?text=${encodeURIComponent(texto)}` : ""}`;
```

```tsx
// components/SeccionContacto.tsx
import { urlTelefono, urlWhatsapp } from "../utils/contacto";

export function SeccionContacto({ contacto }: { contacto: Contacto }) {
  const { correo, telefono, redes, mensaje, abiertoA, tiempoRespuesta, horario, agenda } = contacto;

  return (
    <section id="contacto">
      <h2>Contacto</h2>
      {mensaje && <p>{mensaje}</p>}

      {abiertoA.length > 0 && (
        <ul aria-label="Abierto a">
          {abiertoA.map((tema) => (
            <li key={tema}>{tema}</li>
          ))}
        </ul>
      )}

      <a href={`mailto:${correo}`}>{correo}</a>
      {telefono && <a href={urlTelefono(telefono.numero)}>{telefono.numero}</a>}
      {telefono?.whatsapp && (
        <a href={urlWhatsapp(telefono.numero, "¡Hola! Vi tu portafolio")} target="_blank" rel="noopener noreferrer">
          Escribime por WhatsApp
        </a>
      )}
      {agenda && (
        <a href={agenda} target="_blank" rel="noopener noreferrer">
          Agendá una llamada
        </a>
      )}

      {redes.length > 0 && (
        <ul aria-label="Redes">
          {redes.map((red) => (
            <li key={red.url}>
              <a href={red.url} target="_blank" rel="noopener noreferrer">{red.tipo}</a>
            </li>
          ))}
        </ul>
      )}

      {(tiempoRespuesta || horario) && (
        <p>{[tiempoRespuesta, horario].filter(Boolean).join(" · ")}</p>
      )}
    </section>
  );
}
```

#### Elegir el diseño según `vista`

Todas las vistas usan el mismo perfil: `vista` solo dice cuál dibujar. Si viene `null`, o el front ya no tiene esa vista, se usa la primera de la lista.

```ts
// vistas/useVistaPublica.ts (VISTAS = la lista de diseños del front, src/vistas/index.ts)
import { VISTAS } from "@/vistas";

export function useVistaPublica(perfil: PerfilPublico | null) {
  return VISTAS.find(({ id }) => id === perfil?.vista) ?? VISTAS[0];
}
```

En el front actual, `useVista()` lee `state.theme.vistaWeb`. Alcanza con cargarla apenas llega el perfil público:

```ts
// Al recibir el perfil público
if (perfil?.vista) dispatch(setVistaWeb(perfil.vista));
```

### Panel de administración (con token del administrador)

Las funciones del panel usan `apiFetch`, el cliente con token definido en [LOGIN.md](./LOGIN.md), sección 5 (`api/client.ts`). Si el panel todavía no lo tiene, esta es la versión mínima (la misma de LOGIN.md):

```ts
// api/client.ts (igual que en LOGIN.md, sección 5)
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
    // Token vencido o inválido en una ruta privada: cerrar sesión local
    if (res.status === 401 && token) localStorage.removeItem("token");
    throw new ApiError(res.status, json.message, json.details);
  }
  return json.data;
}
```

```ts
// api/perfil.ts
import { ApiError, apiFetch } from "./client";

/** Perfil tal cual está guardado, o null si todavía no se creó (404) */
export async function getPerfilAdmin(): Promise<Perfil | null> {
  try {
    const data = await apiFetch<{ perfil: Perfil }>("/perfil/admin");
    return data.perfil;
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null; // mostrar el formulario vacío y crear con PUT
    throw e;
  }
}

/** Crea o reemplaza el perfil entero */
export async function guardarPerfil(input: GuardarPerfilInput): Promise<Perfil> {
  const data = await apiFetch<{ perfil: Perfil }>("/perfil", { method: "PUT", body: JSON.stringify(input) });
  return data.perfil;
}

/** Cambia solo los campos enviados (cada uno reemplaza su valor completo) */
export async function actualizarPerfil(input: ActualizarPerfilInput): Promise<Perfil> {
  const data = await apiFetch<{ perfil: Perfil }>("/perfil", { method: "PATCH", body: JSON.stringify(input) });
  return data.perfil;
}

/** Convierte los errores 400 en { "contacto.redes.0.url": "URL inválida: ..." } para marcar cada input */
export function erroresPorCampo(error: unknown): Record<string, string> {
  if (!(error instanceof ApiError) || !Array.isArray(error.details)) return {};
  // campo "" = error general del formulario (por ejemplo, PATCH sin campos)
  return Object.fromEntries(error.details.map((d) => [d.campo || "_formulario", d.mensaje]));
}
```

Ejemplos de uso en el panel, partiendo del perfil que devolvió `getPerfilAdmin()`:

```ts
// Agregar una habilidad: se manda la lista completa (la actual + la nueva)
await actualizarPerfil({
  habilidades: [...perfil.habilidades, { nombre: "Docker", categoria: "herramientas" }],
});

// Agregar una red: se manda el contacto completo (el actual + la red nueva)
await actualizarPerfil({
  contacto: { ...perfil.contacto, redes: [...perfil.contacto.redes, { tipo: "youtube", url: "https://www.youtube.com/@ejemplo" }] },
});

// Cargar el teléfono con WhatsApp sin tocar el resto del contacto
await actualizarPerfil({
  contacto: { ...perfil.contacto, telefono: { numero: "+54 9 11 5555-1234", whatsapp: true } },
});

// Quitar el teléfono
await actualizarPerfil({ contacto: { ...perfil.contacto, telefono: null } });

// Después de subir la foto con el servicio de archivos (ver ARCHIVOS.md): guardar su URL conservando el alt
await actualizarPerfil({
  foto: { url: urlDeLaFoto, alt: perfil.foto?.alt ?? `Foto de perfil de ${perfil.nombreVisible}` },
});

// Cambiar solo el alt sin perder la imagen: mandar también la URL actual
await actualizarPerfil({ foto: { url: perfil.foto?.url ?? null, alt: "Nuevo texto alternativo" } });

// Quitar el CV
await actualizarPerfil({ cv: null });

// Elegir el diseño que ven todos los visitantes (por ejemplo, desde el selector de vistas de Apariencia)
await actualizarPerfil({ vista: "rr-dev" }); // la id, no el nombre «mi.universo»

// Volver a la vista por defecto del front
await actualizarPerfil({ vista: null });

// Manejo de errores en un submit
try {
  await guardarPerfil(formulario);
} catch (e) {
  if (e instanceof ApiError && e.status === 403) {
    // "Solo el administrador puede hacer esto": la sesión es de otro usuario
  } else {
    setErrores(erroresPorCampo(e));
  }
}
```

Flujo recomendado en el panel: al abrir la pantalla, llamar a `getPerfilAdmin()`. Si devuelve `null`, mostrar el formulario vacío y guardar con `guardarPerfil` (PUT). Si devuelve el perfil, cargar el formulario con esos datos y guardar los cambios con `actualizarPerfil` (PATCH), o con `guardarPerfil` si el formulario siempre manda todo.

## 6. Reglas de negocio y notas

- **Documento único**: hay un solo perfil. No hay ids en las rutas ni forma de crear un segundo perfil: `PUT` siempre trabaja sobre el mismo.
- **Solo el administrador edita**: `GET /perfil/admin`, `PUT` y `PATCH` exigen el token de un usuario cuyo correo sea `ADMIN_CORREO` (variable del `.env` del backend). Cualquier otro usuario logueado recibe `403` `Solo el administrador puede hacer esto`.
- **`ALLOW_REGISTRATION` no alcanza por sí solo**: con el registro abierto cualquiera puede crearse una cuenta, pero eso no le da permiso para editar el perfil; el permiso sale solo de `ADMIN_CORREO`. Cerrar el registro (`ALLOW_REGISTRATION=false`) es una protección extra, no la que define quién edita. Ojo: si el administrador se cambia el correo con `PUT /users/me`, deja de coincidir con `ADMIN_CORREO` y pierde el acceso al panel hasta que se actualice esa variable.
- **Orden de los controles**: primero se valida que el body sea JSON (`JSON mal formado`), después el token (`401`), después que sea el administrador (`403`), después los datos (`400` `Datos inválidos`) y por último si el perfil existe (`404`, solo en `PATCH`). Un usuario que no es admin recibe `403` aunque mande datos inválidos.
- **PUT vs PATCH**:
  - `PUT /perfil` manda el perfil **completo**: crea el perfil si no existe o lo reemplaza entero. Lo opcional que no se mande se pierde (las listas quedan `[]`, `foto` y `cv` en `null`, `disponibilidad.texto` en `""`), salvo `vista`, que se conserva. Responde `200` también cuando crea.
  - `PATCH /perfil` manda **solo lo que cambia** (al menos un campo). Cada campo enviado reemplaza su valor completo: no se combinan objetos ni listas. Si el perfil no existe, responde `404`.
  - Para editar un elemento de una lista o un dato de un objeto: tomar el valor actual de `GET /perfil/admin`, modificarlo en el front y mandar el objeto o la lista entera.
- **Respuestas de PUT y PATCH**: devuelven el perfil como lo ve el panel (`foto` y `cv` sin ocultar), igual que `GET /perfil/admin`.
- **Vista pública**: `GET /perfil` devuelve lo mismo que el panel, salvo que `foto` y `cv` vienen en `null` mientras no tengan URL. Así el panel puede cargar el `alt` o dejar el CV "pendiente" sin que aparezca roto en los portafolios. **Todo `contacto` es público**, incluido el teléfono: se muestra en todos los portafolios. Si no querés publicar el número, dejá `telefono` en `null`.
- **Vista (diseño de la web pública)**: la elige el administrador y la ven **todos** los visitantes; no depende de quién mire. Se guarda la `id` de la vista (su carpeta), nunca el `nombre` que se muestra: si el nombre cambia, lo guardado sigue valiendo. El backend no conoce la lista de vistas (viven en el front, una carpeta por diseño en `src/vistas/`): solo controla el formato de la id. Por eso, para sumar un diseño nuevo no hay que tocar el backend, y si se guarda una id que el front no tiene, el front tiene que caer en su vista por defecto. `PUT /perfil` sin `vista` (y `npm run seed:portafolio`, que funciona igual) no la cambia.
- **Contacto del perfil ≠ datos de la cuenta**: `contacto.telefono` y `contacto.correo` son los datos públicos del portafolio. El `telefono` y el `correo` de la cuenta de usuario (ver [LOGIN.md](./LOGIN.md)) son privados, se usan para el login y no tienen relación con estos: cambiar uno no cambia el otro.
- **Teléfono y WhatsApp**: el número se guarda tal cual se escribió (con espacios y guiones, para mostrarlo lindo). Para los links, el front saca todo lo que no sea dígito: `tel:+5491155551234` y `https://wa.me/5491155551234` (ver `utils/contacto.ts` en la sección 5). Por eso el backend exige el `+` y el código de país: sin eso, el link de WhatsApp no funciona fuera del país. El backend no comprueba que el número exista ni que tenga WhatsApp: `whatsapp` es lo que marque el administrador.
- **Redes**: `contacto.redes` es una lista abierta (máximo 20). Para sumar YouTube, X, Instagram, etc., se agrega un elemento con su `tipo`; no hace falta cambiar el backend. El `tipo` dice qué ícono mostrar; si la red no está en la lista, usar `otra` (o `sitio` para una web personal).
- **URLs**: `contacto.redes[].url`, `contacto.agenda`, `foto.url` y `cv.url` tienen que empezar con `https://` (no se aceptan `http://`, `mailto:` ni rutas relativas) y tener como máximo 500 caracteres. Para un correo, usar `contacto.correo`, no una red. Para WhatsApp, usar `contacto.telefono` con `whatsapp: true`, no una red.
- **Textos**: se recortan los espacios del principio y el final antes de validar y guardar. Un texto con solo espacios cuenta como vacío. `contacto.correo` se guarda en minúsculas.
- **Errores de validación (400)**: `details` es una lista `{ campo, mensaje }`; usar `campo` (por ejemplo `contacto.redes.0.url`) para marcar el input que falló. Si falta un campo o tiene otro tipo, el `mensaje` viene en inglés (`Invalid input: expected string, received undefined`), así que conviene que el front también valide que los obligatorios estén completos antes de enviar.
- **Foto y CV**: el perfil solo guarda la URL. Las imágenes (`jpg`, `png`, `webp`) y el CV (`pdf`) se suben con el servicio de archivos: ver [ARCHIVOS.md](./ARCHIVOS.md). Después de subir, se guarda la URL con `PATCH /perfil` (`foto: { url, alt }` o `cv: { url }`). El perfil no controla que la URL sea de la biblioteca de archivos, y borrar un archivo de la biblioteca **no** lo quita del perfil: si se borra la foto o el CV, actualizar también el perfil (por ejemplo con `{ "cv": null }`), o los portafolios van a mostrar un enlace roto.
- **CORS**: el navegador solo deja leer la respuesta si el dominio que llama está en `CORS_ORIGIN` del backend. Hay que agregar **el dominio de cada mini-portafolio** y el del panel, separados por coma, con protocolo y sin barra final. Por ejemplo: `CORS_ORIGIN=https://panel.ejemplo.com,https://portafolio-uno.ejemplo.com,https://portafolio-dos.ejemplo.com`. Un dominio nuevo empieza a funcionar al reiniciar el backend. CORS no protege los datos (cualquiera puede leer `GET /perfil` fuera del navegador): solo controla qué sitios pueden usarlos desde el navegador.
- **Sin límite de peticiones ni caché**: `GET /perfil` no tiene límite de intentos ni headers de caché. Si un mini-portafolio lo llama en varios componentes, conviene pedirlo una vez y compartirlo (contexto, React Query, etc.).
- **Auditoría**: cada llamada queda registrada en los logs del backend con estas acciones: `perfil.ver` (`GET /perfil`), `perfil.ver_admin` (`GET /perfil/admin`), `perfil.guardar` (`PUT /perfil`) y `perfil.actualizar` (`PATCH /perfil`). De `PUT` y `PATCH` se guardan solo los **nombres** de los campos enviados, nunca sus valores. Cada visita a un mini-portafolio genera un log de `perfil.ver`. No cambia ninguna respuesta. Ver [LOGS.md](./LOGS.md).
- **Otras rutas**: no hay `DELETE /perfil` ni otros métodos. Una ruta o método que no existe responde `404` con `Ruta no encontrada: MÉTODO /api/...` (por ejemplo `Ruta no encontrada: DELETE /api/perfil`).
- **No incluye**: versionado (no hay historial ni forma de deshacer: `PUT` y `PATCH` pisan los datos anteriores), multiidioma (cada texto tiene un solo valor, en un solo idioma), borrado del perfil.

## 7. Historial de cambios

| Fecha | Cambio |
|---|---|
| 2026-10-30 | Versión inicial |
| 2026-11-09 | **Rompe compatibilidad**: `correoContacto` y `redes` pasan a `contacto.correo` y `contacto.redes`. Se suman `contacto.telefono` (con marca de WhatsApp), `mensaje`, `abiertoA`, `tiempoRespuesta`, `horario` y `agenda`. La base existente se migra con `npm run migrar:contacto` |
| 2026-11-09 | Se suma `vista`: la id (carpeta) del diseño de la web pública que eligió el administrador (`null` = la vista por defecto del front). No rompe compatibilidad: los perfiles guardados antes responden `vista: null` sin migrar nada, y `PUT` sin `vista` la conserva |

### Cómo migrar el front (2026-11-09)

**Antes y después** (respuesta de `GET /perfil` y `GET /perfil/admin`, y body de `PUT` y `PATCH`):

```jsonc
// Antes
"correoContacto": "contacto@mail.com",
"redes": [{ "tipo": "github", "url": "https://github.com/SHRicard" }],

// Ahora
"contacto": {
  "correo": "contacto@mail.com",
  "telefono": { "numero": "+54 9 11 5555-1234", "whatsapp": true },   // o null
  "redes": [{ "tipo": "github", "url": "https://github.com/SHRicard" }],
  "mensaje": "Estoy escuchando ideas…",                                // o ""
  "abiertoA": ["Proyectos freelance", "Hackatones y desafíos"],        // o []
  "tiempoRespuesta": "Respondo en menos de 24 h",                     // o ""
  "horario": "Lun a vie, 9 a 18 h (GMT-3)",                           // o ""
  "agenda": "https://cal.com/ejemplo/30min"                           // o null
}
```

**Equivalencias**

| Antes | Ahora |
|---|---|
| `perfil.correoContacto` | `perfil.contacto.correo` |
| `perfil.redes` | `perfil.contacto.redes` |
| `campo: "correoContacto"` en los errores 400 | `campo: "contacto.correo"` |
| `campo: "redes.0.url"`, `"redes"` | `campo: "contacto.redes.0.url"`, `"contacto.redes"` |
| `PATCH { "redes": [...] }` | `PATCH { "contacto": { ...contactoActual, "redes": [...] } }` |
| `PATCH { "correoContacto": "..." }` | `PATCH { "contacto": { ...contactoActual, "correo": "..." } }` |

**Pasos en PORTAFOLIO-FRONT, archivo por archivo**

Este documento es el único que hace falta para aplicar el cambio: reemplaza a `docs/api/PERFIL.md`. Las copias de `docs/api/IMPLEMENTACION_ME.md` y `docs/api/PROYECTOS.md` del front todavía dicen `perfil.correoContacto` y `perfil.redes`: donde aparezcan, valen `perfil.contacto.correo` y `perfil.contacto.redes`.

#### 1. Tipos del panel: `src/features/perfil/types.ts`

```ts
export interface Telefono {
  /** Formato internacional, con + y código de país. Ej. "+54 9 11 5555-1234" */
  numero: string;
  whatsapp: boolean;
}

/** Siempre viene con todas las claves. Lo vacío ("", [] o null) no se muestra */
export interface Contacto {
  correo: string;
  telefono: Telefono | null;
  redes: Red[];
  mensaje: string;
  abiertoA: string[];
  tiempoRespuesta: string;
  horario: string;
  agenda: string | null;
}

export interface Perfil {
  // ...igual que antes hasta bioLarga
  bioLarga: string;
  contacto: Contacto; // reemplaza a correoContacto y redes
  habilidades: Habilidad[];
  // ...igual que antes
}
```

`GuardarPerfilInput = Omit<Perfil, "id" | "createdAt" | "updatedAt">` sigue sirviendo tal cual: el formulario manda el contacto completo.

#### 2. Tipos públicos: `src/features/portafolio/types.ts`

En `Perfil`, el mismo cambio: sacar `correoContacto` y `redes` y poner `contacto` con la forma de `Contacto` del paso 1 (con `redes: { tipo: TipoRed; url: string }[]`).

#### 3. Lecturas: cambio de una línea

| Archivo | Antes | Ahora |
|---|---|---|
| `src/features/portafolio/Portafolio.tsx` (`Portafolio`) | `correo={perfil.correoContacto}` | `correo={perfil.contacto.correo}` |
| `src/features/portafolio/ProyectoDetalle.tsx` | `correo={perfil?.correoContacto}` | `correo={perfil?.contacto.correo}` |
| `src/vistas/rr-dev/pages/ProyectosPage.tsx` | `correo={perfil?.correoContacto}` | `correo={perfil?.contacto.correo}` |
| `src/vistas/rr-dev/pages/InicioPage.tsx` | `const redes = perfil?.redes ?? [];` | `const redes = perfil?.contacto.redes ?? [];` |
| `src/vistas/rr-dev/components/molecules/SocialLinks.tsx` | `redes: Perfil["redes"];` | `redes: Perfil["contacto"]["redes"];` |

#### 4. Bloque "Contacto" de `src/features/portafolio/Portafolio.tsx`

En `SeccionPerfil`, reemplazar desde `<h2>Contacto</h2>` hasta el `</ul>` de las redes por `<SeccionContacto contacto={perfil.contacto} />`, y sumar este componente en el mismo archivo:

```tsx
/** wa.me y tel: piden solo dígitos */
const soloDigitos = (numero: string) => numero.replace(/\D/g, "");

/** Cada dato opcional se muestra solo si tiene valor */
function SeccionContacto({ contacto }: { contacto: Perfil["contacto"] }) {
  const { correo, telefono, redes, mensaje, abiertoA, tiempoRespuesta, horario, agenda } = contacto;

  return (
    <>
      <h2>Contacto</h2>
      {mensaje && <p>{mensaje}</p>}
      {abiertoA.length > 0 && <p>Abierto a: {abiertoA.join(" · ")}</p>}
      <p>
        Correo: <a href={`mailto:${correo}`}>{correo}</a>
      </p>
      {telefono && (
        <p>
          Teléfono: <a href={`tel:+${soloDigitos(telefono.numero)}`}>{telefono.numero}</a>
          {telefono.whatsapp && (
            <>
              {" · "}
              <EnlaceExterno href={`https://wa.me/${soloDigitos(telefono.numero)}`}>WhatsApp</EnlaceExterno>
            </>
          )}
        </p>
      )}
      {agenda && (
        <p>
          <EnlaceExterno href={agenda}>Agendá una llamada</EnlaceExterno>
        </p>
      )}
      {tiempoRespuesta && <p>{tiempoRespuesta}</p>}
      {horario && <p>Horario: {horario}</p>}
      <ul>
        {redes.map((red) => (
          <li key={red.url}>
            <EnlaceExterno href={red.url}>{RED[red.tipo]}</EnlaceExterno>
          </li>
        ))}
      </ul>
    </>
  );
}
```

En la vista `rr-dev`, el apartado de contacto se arma con estos mismos datos y la misma regla: cada dato opcional, solo si tiene valor.

#### 5. Formulario del panel: `src/features/perfil/schemas.ts`

El formulario sigue plano (como `ciudad` y `pais`): cada dato de contacto es un campo propio con el mismo nombre que en `contacto`, y `aPerfilInput` arma el bloque. Así `redes` conserva su `useFieldArray` sin cambios.

```ts
import { aLineas, lineas, texto, textoOpcional, urlObligatoria, urlOpcional, vacioANull } from "@/lib/validaciones";

/** Igual que el backend: + y código de país, para que funcione wa.me */
const TELEFONO = /^\+[0-9][0-9\s\-()]{5,24}$/;

// En perfilSchema, en lugar de correoContacto:
    correo: z.string().trim().max(120, "Máximo 120 caracteres").pipe(z.email("Correo electrónico inválido")),
    telefono: z
      .string()
      .trim()
      .refine((v) => v === "" || TELEFONO.test(v), "Teléfono inválido: usá el formato internacional, por ejemplo +54 9 11 5555-1234"),
    whatsapp: z.boolean(),
    redes: /* igual que antes */,
    mensaje: textoOpcional(200),
    abiertoA: lineas(10, 40), // textarea, uno por línea
    tiempoRespuesta: textoOpcional(60),
    horario: textoOpcional(80),
    agenda: urlOpcional,

// Y un refine más, después del de la foto:
  .refine((v) => !v.whatsapp || v.telefono, { path: ["telefono"], message: "Cargá el número para marcar WhatsApp" });

// PERFIL_VACIO: en lugar de correoContacto y redes
  correo: "",
  telefono: "",
  whatsapp: false,
  redes: [],
  mensaje: "",
  abiertoA: "",
  tiempoRespuesta: "",
  horario: "",
  agenda: "",

// aFormulario: en lugar de correoContacto y redes
  correo: perfil.contacto.correo,
  telefono: perfil.contacto.telefono?.numero ?? "",
  whatsapp: perfil.contacto.telefono?.whatsapp ?? false,
  redes: perfil.contacto.redes,
  mensaje: perfil.contacto.mensaje,
  abiertoA: perfil.contacto.abiertoA.join("\n"),
  tiempoRespuesta: perfil.contacto.tiempoRespuesta,
  horario: perfil.contacto.horario,
  agenda: perfil.contacto.agenda ?? "",

// aPerfilInput: en lugar de correoContacto y redes. Siempre el bloque completo
  contacto: {
    correo: v.correo,
    telefono: v.telefono ? { numero: v.telefono, whatsapp: v.whatsapp } : null,
    redes: v.redes,
    mensaje: v.mensaje,
    abiertoA: aLineas(v.abiertoA),
    tiempoRespuesta: v.tiempoRespuesta,
    horario: v.horario,
    agenda: vacioANull(v.agenda),
  },
```

Errores del backend → campos del formulario. Los de contacto llegan con prefijo (`contacto.correo`, `contacto.redes.0.url`, `contacto.telefono.numero`, `contacto.abiertoA.2`):

```ts
const RENOMBRADOS: Record<string, string> = {
  // ...los de antes
  "telefono.numero": "telefono",
};

const CON_MENSAJE =
  /^(nombreVisible|rol|frase|ciudad|pais|modalidad|disponibilidadTexto|bioCorta|bioLarga|correo|telefono|mensaje|abiertoA|tiempoRespuesta|horario|agenda|fotoUrl|fotoAlt|cvUrl|(redes|habilidades|idiomas|datosCuriosos)\.(\d+\.\w+|root))$/;

export function campoFormulario(campo: string): string | null {
  const sinPrefijo = campo.replace(/^contacto\./, "");
  const nombre = (RENOMBRADOS[sinPrefijo] ?? sinPrefijo)
    .replace(/^abiertoA\.\d+$/, "abiertoA") // un chip con error marca el textarea entero
    .replace(/^(redes|habilidades|idiomas|datosCuriosos)$/, "$1.root");
  return CON_MENSAJE.test(nombre) ? nombre : null;
}
```

`contacto.telefono.whatsapp` queda sin campo (devuelve `null` y sale como error general), igual que `disponibilidad.disponible`: son casillas.

#### 6. Formulario del panel: `src/features/perfil/PerfilForm.tsx`

En la sección "Contacto y redes", cambiar el campo del correo y sumar los nuevos antes de la lista de redes (que no cambia):

```tsx
<Field label="Correo público" htmlFor="correo" error={errors.correo?.message}>
  <Input id="correo" type="email" invalid={!!errors.correo} {...register("correo")} />
</Field>
<Field label="Teléfono (con código de país, ej. +54 9 11 5555-1234)" htmlFor="telefono" error={errors.telefono?.message}>
  <Input id="telefono" type="tel" invalid={!!errors.telefono} {...register("telefono")} />
</Field>
<Casilla label="Tiene WhatsApp" {...register("whatsapp")} />
<Field label="Mensaje (ej. Estoy escuchando ideas…)" htmlFor="mensaje" error={errors.mensaje?.message}>
  <Textarea id="mensaje" rows={2} invalid={!!errors.mensaje} {...register("mensaje")} />
</Field>
<Field label="Abierto a (uno por línea, hasta 10)" htmlFor="abiertoA" error={errors.abiertoA?.message}>
  <Textarea id="abiertoA" rows={4} invalid={!!errors.abiertoA} {...register("abiertoA")} />
</Field>
<Field label="Tiempo de respuesta (ej. Respondo en menos de 24 h)" htmlFor="tiempoRespuesta" error={errors.tiempoRespuesta?.message}>
  <Input id="tiempoRespuesta" invalid={!!errors.tiempoRespuesta} {...register("tiempoRespuesta")} />
</Field>
<Field label="Horario (ej. Lun a vie, 9 a 18 h (GMT-3))" htmlFor="horario" error={errors.horario?.message}>
  <Input id="horario" invalid={!!errors.horario} {...register("horario")} />
</Field>
<Field label="Link para agendar una llamada (Calendly, Cal.com…)" htmlFor="agenda" error={errors.agenda?.message}>
  <Input id="agenda" type="url" invalid={!!errors.agenda} {...register("agenda")} />
</Field>
```

#### 7. Datos de prueba

En cada mock de `Perfil`, cambiar `correoContacto: "..."` y `redes: [...]` por `contacto` con todas sus claves:

```ts
contacto: {
  correo: "contacto@mail.com",
  telefono: null,
  redes: [],
  mensaje: "",
  abiertoA: [],
  tiempoRespuesta: "",
  horario: "",
  agenda: null,
},
```

| Archivo | Qué cambiar |
|---|---|
| `src/features/perfil/perfil.test.ts` | El mock `perfil` (conviene cargarle `telefono`, `abiertoA` y `agenda` para que la prueba de ida y vuelta los cubra). En `valido`, `correoContacto` → `correo`. En "rechaza lo mismo que el backend", `{ correoContacto: "no-es-correo" }` → `{ correo: "no-es-correo" }` y `redes` sigue igual. En "traduce los nombres", `"redes.1.url"` → `"contacto.redes.1.url"` (sigue dando `"redes.1.url"`); sumar `"contacto.correo"` → `"correo"` y `"contacto.telefono.numero"` → `"telefono"` |
| `src/pages/admin/panel.test.tsx` | El mock `perfil()`. En "pinta el máximo de redes", `perfil({ redes })` → `perfil({ contacto: { ...contactoVacio, redes } })` |
| `src/vistas/rr-dev/rr-dev.test.tsx` | El mock `perfil`. Donde se llama `servidor(null, { redes: [...] })`, pasar `servidor(null, { contacto: { ...perfil.contacto, redes: [...] } })` |
| `src/features/portafolio/portafolio.test.ts` | El mock `perfil` |

#### 8. Comprobar

- Buscar `correoContacto` en `src/`: no tiene que quedar ninguno. `perfil.redes` / `perfil?.redes` tampoco (ahora es `perfil.contacto.redes`).
- Correr el typecheck y los tests del front.
- Con el backend nuevo levantado, abrir el panel, cargar un teléfono con WhatsApp y guardar: `GET /perfil` tiene que devolverlo en `contacto.telefono`.

**Orden del despliegue**: el backend nuevo y el front viejo no son compatibles (el front viejo lee `correoContacto` y recibe `undefined`). Subir los dos juntos. En cada base, correr una vez `npm run migrar:contacto` en el backend (primero con `-- --simular`): mueve `correoContacto` y `redes` a `contacto` y borra los campos viejos. Se puede repetir sin riesgo.
