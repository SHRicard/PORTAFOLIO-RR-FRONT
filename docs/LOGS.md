# LOGS

> Documento para el front. Describe el sistema de logs de auditoría del backend: qué se registra de cada visitante y cómo consultarlo desde el panel.

## 1. Resumen

El backend guarda un registro (log) de **cada petición que llega a la API**: qué acción se intentó, si salió bien o mal, quién la hizo (si tenía sesión), desde qué IP y navegador, y cuánto tardó. Sirve para auditar lo que hacen los visitantes y detectar abusos (por ejemplo, muchos logins fallidos).

El registro es automático: el front no tiene que llamar a nada para que se guarde. Para leerlo, el panel tiene `GET /logs`, y para vaciarlo a mano, `DELETE /logs`.

- **Módulo en el backend**: `src/modules/logs/`
- **Base de las rutas**: `/api/logs`
- **Requiere autenticación**: sí, y además el usuario tiene que ser el administrador (el que tiene el correo `ADMIN_CORREO` del backend)

## 2. Convenciones

- **URL base**: `http://localhost:4000/api` (en producción, la del dominio real)
- **Headers**: `Content-Type: application/json`. En rutas privadas: `Authorization: Bearer <token>`
- **Respuesta exitosa**: `{ "ok": true, "data": ... }`
- **Respuesta de error**: `{ "ok": false, "message": "...", "details": ... }`
- **Fechas**: ISO 8601 (ej. `"2026-10-27T18:44:18.833Z"`)
- **Paginación**: `?page=` y `?limit=` (máximo 100). Por defecto, 50
- **Errores de validación**: `details` es una lista de `{ "campo": "...", "mensaje": "..." }`
- **Los logs no cambian ninguna respuesta**: se guardan después de responder, así que no agregan demora ni campos nuevos a las respuestas de los demás servicios.

**Errores comunes a todas las rutas del panel**

| Código | Cuándo | `message` |
|---|---|---|
| 401 | No se mandó el token | `Falta el token de autenticación` |
| 401 | Token inválido o vencido | `Token inválido o expirado` |
| 403 | El usuario no es el administrador | `Solo el administrador puede hacer esto` |

## 3. Endpoints

### `GET /logs`

- **Auth**: Bearer del administrador
- **Descripción**: los logs guardados, del más nuevo al más viejo. Con `?exito=true` trae solo las peticiones que salieron bien y con `?exito=false`, solo los errores. No incluye las consultas a esta misma lista (`logs.listar`): se guardan igual, pero no se listan

**Query**: `page`, `limit` y `exito` (opcional, `true` o `false`).

**Respuesta exitosa** (`200`)

```json
{
  "ok": true,
  "data": {
    "logs": [
      {
        "accion": "usuario.login",
        "metodo": "POST",
        "ruta": "/api/users/login",
        "estado": 401,
        "exito": false,
        "detalles": { "correo": "ana@mail.com" },
        "camposEnviados": ["correo", "password"],
        "ip": "::1",
        "userAgent": "Mozilla/5.0 ...",
        "duracionMs": 432,
        "createdAt": "2026-10-27T18:44:18.833Z",
        "id": "6ae0f102e6d9c0b555bbcef9"
      }
    ],
    "paginacion": { "page": 1, "limit": 50, "total": 1, "paginas": 1 },
    "resumen": { "total": 1, "ok": 0, "errores": 1 },
    "retencionDias": 90
  }
}
```

- `paginacion.total`: cuántos logs hay con el filtro pedido.
- `resumen`: cuántos hay en total, cuántos salieron bien y cuántos con error, sin importar el filtro. Sirve para mostrar los números de cada filtro.
- `retencionDias`: el valor de `LOG_RETENTION_DAYS`.

**Errores posibles**

| Código | Cuándo | `message` |
|---|---|---|
| 400 | `exito`, `page` o `limit` inválidos | `Datos inválidos` · `details`: `[{ "campo": "exito", "mensaje": "Usá true o false" }]` |

### `DELETE /logs`

- **Auth**: Bearer del administrador
- **Descripción**: borra **todos** los logs. No se puede deshacer. La propia petición se registra después de borrar, así que queda un único log `logs.vaciar` como constancia

**Respuesta exitosa** (`200`)

```json
{ "ok": true, "data": { "borrados": 1284 } }
```

Solo tiene los errores comunes del panel (401 y 403).

### Acciones registradas

Estas son las acciones que se registran hoy en las peticiones a todos los endpoints:

| Acción (`accion`) | Endpoint | Valores del body que se guardan |
|---|---|---|
| `usuario.registro` | `POST /users/register` | `correo` |
| `usuario.login` | `POST /users/login` | `correo` |
| `usuario.login_google` | `POST /users/google` | ninguno |
| `usuario.ver_perfil` | `GET /users/me` | ninguno |
| `usuario.actualizar_perfil` | `PUT /users/me` | ninguno |
| `preferencias.ver` | `GET /users/me/preferences` | ninguno |
| `preferencias.actualizar` | `PUT /users/me/preferences` | ninguno |
| `preferencias.restablecer` | `POST /users/me/preferences/reset` | ninguno |
| `preferencias.ver_opciones` | `GET /users/preferences/options` | ninguno |
| `perfil.ver` | `GET /perfil` | ninguno |
| `perfil.ver_admin` | `GET /perfil/admin` | ninguno |
| `perfil.guardar` | `PUT /perfil` | ninguno |
| `perfil.actualizar` | `PATCH /perfil` | ninguno |
| `proyectos.listar` | `GET /proyectos` | ninguno |
| `proyectos.ver` | `GET /proyectos/:slug` | ninguno |
| `proyectos.listar_admin` | `GET /proyectos/admin` | ninguno |
| `proyectos.ver_admin` | `GET /proyectos/admin/:id` | ninguno |
| `proyectos.crear` | `POST /proyectos` | ninguno (un proyecto puede ser privado) |
| `proyectos.reordenar` | `PUT /proyectos/orden` | ninguno |
| `proyectos.actualizar` | `PATCH /proyectos/:id` | ninguno |
| `proyectos.eliminar` | `DELETE /proyectos/:id` | ninguno |
| `proyectos.eliminar_imagen` | `DELETE /proyectos/:id/galeria` | `url` (la foto eliminada) |
| `experiencia.listar` | `GET /experiencia` | ninguno |
| `experiencia.listar_admin` | `GET /experiencia/admin` | ninguno |
| `experiencia.crear` | `POST /experiencia` | ninguno (un trabajo puede estar oculto) |
| `experiencia.actualizar` | `PATCH /experiencia/:id` | ninguno |
| `experiencia.eliminar` | `DELETE /experiencia/:id` | ninguno |
| `estudios.listar` | `GET /estudios` | ninguno |
| `estudios.listar_admin` | `GET /estudios/admin` | ninguno |
| `estudios.crear` | `POST /estudios` | ninguno (un estudio puede estar oculto) |
| `estudios.actualizar` | `PATCH /estudios/:id` | ninguno |
| `estudios.eliminar` | `DELETE /estudios/:id` | ninguno |
| `archivos.firmar` | `POST /archivos/firma` | `tipo`, `carpeta` |
| `archivos.registrar` | `POST /archivos` | `publicId` |
| `archivos.listar` | `GET /archivos` | ninguno |
| `archivos.eliminar` | `DELETE /archivos/:id` | ninguno |
| `blog.listar` | `GET /blog` | ninguno |
| `blog.ver` | `GET /blog/:slug` | ninguno |
| `blog.listar_admin` | `GET /blog/admin` | ninguno |
| `blog.ver_admin` | `GET /blog/admin/:id` | ninguno |
| `blog.crear` | `POST /blog` | ninguno (una entrada puede ser un borrador) |
| `blog.actualizar` | `PATCH /blog/:id` | ninguno |
| `blog.eliminar` | `DELETE /blog/:id` | ninguno |
| `logs.listar` | `GET /logs` | ninguno (no aparece en el listado) |
| `logs.vaciar` | `DELETE /logs` | ninguno |
| `MÉTODO /ruta` (ej. `GET /api/no-existe`) | cualquier otra ruta bajo `/api`, incluidas las que no existen (404) | ninguno |

**No se registra**: `GET /health`, las peticiones bloqueadas por CORS (incluido el preflight `OPTIONS`) y las que traen un JSON mal formado. Esas se cortan antes de llegar al registro.

Si no se puede guardar un log, la petición original responde igual y el backend lo avisa por consola.

## 4. Tipos TypeScript para el front

Forma de cada log que devuelve `GET /logs`.

```ts
// Copiar tal cual al proyecto del front
export interface LogAuditoria {
  id: string;
  /** Nombre de la acción ("usuario.login") o "MÉTODO /ruta" si la ruta no tiene nombre */
  accion: string;
  metodo: "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | string;
  /** URL real sin query string, ej. "/api/users/me" */
  ruta: string;
  /** Código HTTP de la respuesta */
  estado: number;
  /** true si estado < 400 */
  exito: boolean;
  /** id del usuario, solo si la petición traía un token válido */
  usuario?: string;
  /** Valores del body que la ruta pidió guardar, ej. { correo: "ana@mail.com" } */
  detalles?: Record<string, string>;
  /** Nombres (no valores) de los campos que vinieron en el body */
  camposEnviados?: string[];
  ip?: string;
  userAgent?: string;
  duracionMs: number;
  /** Fecha ISO */
  createdAt: string;
}

export interface Paginacion {
  page: number;
  limit: number;
  total: number;
  paginas: number;
}

export interface ResumenLogs {
  total: number;
  ok: number;
  errores: number;
}

export interface ListaLogs {
  logs: LogAuditoria[];
  paginacion: Paginacion;
  resumen: ResumenLogs;
  retencionDias: number;
}

export interface LogsVaciados {
  borrados: number;
}
```

Ejemplo real (login con contraseña incorrecta):

```json
{
  "id": "6ae0f102e6d9c0b555bbcef9",
  "accion": "usuario.login",
  "metodo": "POST",
  "ruta": "/api/users/login",
  "estado": 401,
  "exito": false,
  "detalles": { "correo": "ana@mail.com" },
  "camposEnviados": ["correo", "password"],
  "ip": "::1",
  "userAgent": "Mozilla/5.0 ...",
  "duracionMs": 432,
  "createdAt": "2026-10-27T18:44:18.833Z"
}
```

## 5. Ejemplo de uso en React

El registro es automático: las llamadas que ya existen quedan registradas sin cambiar nada. Para leer los logs desde el panel:

```ts
const res = await fetch(`${API_URL}/logs?page=1&exito=false`, {
  headers: { Authorization: `Bearer ${token}` },
});
const body: { ok: true; data: ListaLogs } | { ok: false; message: string } = await res.json();
if (!body.ok) throw new Error(body.message);
const { logs, paginacion } = body.data;

// Vaciar todo (pedir confirmación antes: no se puede deshacer)
await fetch(`${API_URL}/logs`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
```

## 6. Reglas de negocio y notas

- **Qué se guarda de cada petición**: acción, método, ruta (sin query string), código HTTP, si fue exitosa, usuario (si traía token válido), IP, navegador (`User-Agent`) y duración.
- **Contraseñas y datos del body**: del body **nunca** se guardan valores, salvo los que una ruta pide explícitamente (hoy solo `correo` en registro y login, para rastrear intentos fallidos). De lo demás se guardan solo los **nombres** de los campos enviados (`camposEnviados`), así un `PUT /users/me` muestra qué se cambió sin guardar los datos.
- **Login y registro**: el log guarda el `correo`, pero no el `usuario`, porque la petición todavía no tiene token. Para unir esos logs con la cuenta, usar el correo.
- **Límites**: los textos se recortan a 300 caracteres y se guardan como máximo 20 nombres de campos. Solo se guardan valores de tipo texto (un objeto como `{ "$gt": "" }` en `correo` se descarta).
- **Retención**: MongoDB borra solo los logs más viejos que `LOG_RETENTION_DAYS` (por defecto `90` días). Si se cambia el valor, se aplica al reiniciar el servidor. Además, el administrador puede vaciarlos a mano con `DELETE /logs`.
- **IP en producción**: detrás de un proxy (Render, Railway, etc.) hay que agregar `app.set("trust proxy", 1)` en `src/app.ts`; si no, todos los logs van a tener la IP del proxy.
- **Si la base falla**: el log se pierde, la petición responde igual y el backend muestra `⚠️ No se pudo guardar el log de auditoría` en la consola.
- **Peticiones canceladas**: si el visitante corta la conexión antes de recibir la respuesta, no se registra.
- **Consola**: además de guardarse, cada petición muestra una línea en la consola del backend (`src/middlewares/logConsola.ts`) con la hora, el resultado (`✅` éxito, `❌` error 4xx, `💥` error 5xx), el código, el método, la ruta, la acción, la duración y, si falló, el motivo. Por ejemplo: `12:43:34 ❌ 400 POST /api/users/login · usuario.login · 10ms · Datos inválidos (correo: Correo electrónico inválido)`. También muestra lo que no llega a registrarse en `logs`, como un JSON mal formado. No muestra `/api/health` ni las verificaciones `OPTIONS` del navegador, y nunca muestra el body ni la query string. Los errores 500 también imprimen su stack.
- **Datos personales**: los logs tienen IP, navegador y correos. Por eso `GET /logs` es solo para el administrador; no mostrarlos en la web pública.
- **Consultar los logs también deja un log**: cada `GET /logs` se registra como `logs.listar`, pero el listado no lo muestra (si no, la lista se llenaría de consultas propias).
- **Rutas nuevas**: todo módulo nuevo se registra solo. Para darle un nombre legible a su acción, se agrega `auditar("modulo.accion")` como primer middleware de la ruta.
- **No incluye** (todavía): filtros por acción, usuario o fecha, borrado parcial, exportación ni alertas.

## 7. Historial de cambios

| Fecha | Cambio |
|---|---|
| 2026-10-27 | Versión inicial: registro automático de cada petición a `/api` (salvo `/health`) en la colección `logs`, con retención configurable |
| 2026-10-30 | Acciones nuevas de los servicios del portafolio: `perfil.*`, `proyectos.*`, `experiencia.*`, `estudios.*` y `archivos.*` |
| 2026-10-30 | Una línea en la consola del backend por cada petición |
| 2026-10-30 | Acciones nuevas del blog: `blog.*` |
| 2026-11-10 | Acción nueva `proyectos.eliminar_imagen` (`DELETE /proyectos/:id/galeria`), que guarda la `url` de la foto eliminada |
| 2026-12-02 | Acción `usuario.login_google` (`POST /users/google`) |
| 2026-12-02 | Endpoint `GET /logs` para el panel (solo administrador), con paginación y filtro `exito`. Acción `logs.listar` |
| 2026-12-02 | `GET /logs` oculta `logs.listar` y suma `resumen` y `retencionDias`. Endpoint `DELETE /logs` para vaciar todo. Acción `logs.vaciar` |
