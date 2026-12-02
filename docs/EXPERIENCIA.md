# EXPERIENCIA

> Documento para el front. Describe cómo leer la experiencia laboral desde un mini-portafolio y cómo cargarla, editarla, ocultarla y borrarla desde el panel.

## 1. Resumen

Guarda los trabajos de la sección "Experiencia" del portafolio. Los **mini-portafolios** (sitios en otros dominios) leen la lista pública sin token y solo reciben los trabajos con `publicado: true`. El **panel** ve todos (también los ocultos) y es el único que puede crear, editar y borrar.

- **Módulo en el backend**: `src/modules/experiencia/`
- **Base de las rutas**: `/api/experiencia`
- **Requiere autenticación**: depende del endpoint. `GET /experiencia` es público. El resto pide `Authorization: Bearer <token>` de un usuario cuyo correo sea `ADMIN_CORREO` (cualquier otro usuario recibe `403`).

Guía general de los servicios del portafolio: [PORTAFOLIO.md](./PORTAFOLIO.md). Este documento alcanza por sí solo para consumir la experiencia.

## 2. Convenciones

- **URL base**: `http://localhost:4000/api` (en producción, la del dominio real)
- **Headers**: `Content-Type: application/json`. En rutas del panel: `Authorization: Bearer <token>`
- **Respuesta exitosa**: `{ "ok": true, "data": ... }`
- **Respuesta de error**: `{ "ok": false, "message": "...", "details": ... }`
- **CORS**: el dominio de **cada** mini-portafolio y el del panel tienen que estar en `CORS_ORIGIN` del `.env` del backend (separados por coma). Si no, el navegador bloquea las respuestas.
- **Fechas**: mes en formato `AAAA-MM` (ej. `"2022-11"`). `hasta: null` significa **trabajo actual**.
- **Listados**: paginados con `?page=` (desde 1) y `?limit=` (por defecto `50`, máximo `100`). Vienen con `paginacion: { page, limit, total, paginas }`.
- **Orden**: del trabajo más reciente al más viejo según `desde`.
- **Cada trabajo** incluye `id`, `createdAt` y `updatedAt` (fechas ISO). Nunca trae `_id` ni `__v`.

## 3. Endpoints

### `GET /experiencia`

- **Auth**: pública
- **Descripción**: lista los trabajos **publicados** (`publicado: true`), del más reciente al más viejo por `desde`. Es lo que consume un mini-portafolio.

**Query**

| Parámetro | Tipo | Obligatorio | Reglas |
|---|---|---|---|
| `page` | number | no | entero, 1 o más. Por defecto `1` |
| `limit` | number | no | entero, de 1 a 100. Por defecto `50` |

Cualquier otro parámetro se ignora (por ejemplo, `?publicado=false` acá no muestra los ocultos).

**Respuesta exitosa** (`200`). Textos y listas recortados para el ejemplo:

```json
{
  "ok": true,
  "data": {
    "experiencia": [
      {
        "id": "6ae1c0a2b4d6e8f0a1b2c301",
        "empresa": "Docmovi",
        "puesto": "Desarrollador Full Stack",
        "desde": "2022-11",
        "hasta": null,
        "ubicacion": "Santiago, Chile",
        "modalidad": "remoto",
        "descripcion": "Docmovi es una empresa chilena de salud (healthtech) con un ecosistema de productos de atención médica. Entré para desarrollar REST911, su plataforma principal, y la construí prácticamente solo desde sus inicios hasta producción. Hoy la usan más de 4.500 usuarios y sigo a cargo de sus mejoras y su mantenimiento.\n\nTambién participé en la migración de las plataformas web en Meteor.js a las apps móviles Profesional y Paciente, …",
        "logros": [
          "Desarrollé prácticamente solo REST911, la plataforma principal de la empresa, desde sus inicios hasta producción, con más de 4.500 usuarios.",
          "Implementé un sistema de permisos con 15 roles, autenticación con JWT y contraseñas cifradas.",
          "Mentoreé a un pasante durante 6 meses."
        ],
        "tecnologias": ["React", "TypeScript", "React Native", "Node.js", "LoopBack 4", "MongoDB", "PostgreSQL"],
        "publicado": true,
        "createdAt": "2026-10-30T12:00:00.000Z",
        "updatedAt": "2026-10-30T12:00:00.000Z"
      }
    ],
    "paginacion": { "page": 1, "limit": 50, "total": 1, "paginas": 1 }
  }
}
```

Si `page` pasa la última página, `experiencia` viene vacío (`[]`) y `paginacion` igual informa el `total`. Sin trabajos publicados: `total: 0` y `paginas: 0`.

**Errores posibles**

| Código | Cuándo | `message` |
|---|---|---|
| 400 | `page` o `limit` inválidos (ej. `?limit=500`) | `Datos inválidos` (con `details`, ej. `[{ "campo": "limit", "mensaje": "limit no puede ser mayor a 100" }]`) |
| 500 | Error inesperado del servidor | `Error interno del servidor` |

---

### `GET /experiencia/admin`

- **Auth**: Bearer (solo `ADMIN_CORREO`)
- **Descripción**: lista **todos** los trabajos, publicados y ocultos, con el mismo orden y paginación que la ruta pública. Es lo que usa el panel.

**Query**

| Parámetro | Tipo | Obligatorio | Reglas |
|---|---|---|---|
| `page` | number | no | entero, 1 o más. Por defecto `1` |
| `limit` | number | no | entero, de 1 a 100. Por defecto `50` |
| `publicado` | `true` \| `false` | no | `true`: solo los visibles · `false`: solo los ocultos · sin el parámetro: todos |

**Respuesta exitosa** (`200`). `Empresa Ejemplo SA` es un registro inventado para mostrar un trabajo oculto:

```json
{
  "ok": true,
  "data": {
    "experiencia": [
      {
        "id": "6ae1c0a2b4d6e8f0a1b2c301",
        "empresa": "Docmovi",
        "puesto": "Desarrollador Full Stack",
        "desde": "2022-11",
        "hasta": null,
        "ubicacion": "Santiago, Chile",
        "modalidad": "remoto",
        "descripcion": "Docmovi es una empresa chilena de salud (healthtech) …",
        "logros": ["Mentoreé a un pasante durante 6 meses."],
        "tecnologias": ["React", "TypeScript", "Node.js"],
        "publicado": true,
        "createdAt": "2026-10-30T12:00:00.000Z",
        "updatedAt": "2026-10-30T12:00:00.000Z"
      },
      {
        "id": "6ae1c0a2b4d6e8f0a1b2c302",
        "empresa": "Empresa Ejemplo SA",
        "puesto": "Desarrollador Frontend",
        "desde": "2021-02",
        "hasta": "2022-10",
        "ubicacion": "Ciudad Ejemplo",
        "modalidad": "presencial",
        "descripcion": "",
        "logros": [],
        "tecnologias": ["React", "JavaScript"],
        "publicado": false,
        "createdAt": "2026-10-30T12:05:00.000Z",
        "updatedAt": "2026-10-30T12:10:00.000Z"
      }
    ],
    "paginacion": { "page": 1, "limit": 50, "total": 2, "paginas": 1 }
  }
}
```

**Errores posibles**

| Código | Cuándo | `message` |
|---|---|---|
| 400 | `page`, `limit` o `publicado` inválidos (ej. `?publicado=si`) | `Datos inválidos` (con `details`, ej. `[{ "campo": "publicado", "mensaje": "Usá true o false" }]`) |
| 401 | Sin token | `Falta el token de autenticación` |
| 401 | Token inválido o vencido | `Token inválido o expirado` |
| 403 | El usuario logueado no es `ADMIN_CORREO` | `Solo el administrador puede hacer esto` |
| 500 | Error inesperado del servidor | `Error interno del servidor` |

---

### `POST /experiencia`

- **Auth**: Bearer (solo `ADMIN_CORREO`)
- **Descripción**: crea un trabajo. Los campos opcionales que no se mandan toman su valor por defecto.

**Body**

| Campo | Tipo | Obligatorio | Reglas |
|---|---|---|---|
| `empresa` | string | sí | 1 a 80 caracteres |
| `puesto` | string | sí | 1 a 80 caracteres |
| `desde` | string | sí | mes `AAAA-MM` (ej. `"2022-11"`) |
| `hasta` | string \| null | no | `AAAA-MM` o `null` (trabajo actual). No puede ser anterior a `desde` (puede ser el mismo mes). Por defecto `null` |
| `ubicacion` | string | no | hasta 80 caracteres, puede ser `""`. Por defecto `""` |
| `modalidad` | string | sí | `remoto`, `hibrido` o `presencial` |
| `descripcion` | string | no | hasta 2000 caracteres, puede ser `""` y llevar saltos de línea. Por defecto `""` |
| `logros` | string[] | no | hasta 20 elementos, cada uno de 1 a 400 caracteres. Por defecto `[]` |
| `tecnologias` | string[] | no | hasta 60 elementos, cada uno de 1 a 60 caracteres. Por defecto `[]` |
| `publicado` | boolean | no | `true` visible en los mini-portafolios, `false` oculto (solo lo ve el panel). Por defecto `true` |

Todos los textos (también los de las listas) se guardan sin espacios al principio ni al final. Los campos que no están en la tabla (por ejemplo `id` o `createdAt`) se ignoran sin dar error.

Ejemplo de body (listas recortadas):

```json
{
  "empresa": "Docmovi",
  "puesto": "Desarrollador Full Stack",
  "desde": "2022-11",
  "hasta": null,
  "ubicacion": "Santiago, Chile",
  "modalidad": "remoto",
  "descripcion": "Docmovi es una empresa chilena de salud (healthtech) …",
  "logros": [
    "Construí el módulo FLOTA: seguimiento en tiempo real de unos 110 vehículos por GPS, notificaciones de mantenimiento por WhatsApp y correo, reparaciones y proveedores."
  ],
  "tecnologias": ["React", "TypeScript", "Node.js", "MongoDB"]
}
```

**Respuesta exitosa** (`201`)

```json
{
  "ok": true,
  "data": {
    "experiencia": {
      "id": "6ae1c0a2b4d6e8f0a1b2c301",
      "empresa": "Docmovi",
      "puesto": "Desarrollador Full Stack",
      "desde": "2022-11",
      "hasta": null,
      "ubicacion": "Santiago, Chile",
      "modalidad": "remoto",
      "descripcion": "Docmovi es una empresa chilena de salud (healthtech) …",
      "logros": [
        "Construí el módulo FLOTA: seguimiento en tiempo real de unos 110 vehículos por GPS, notificaciones de mantenimiento por WhatsApp y correo, reparaciones y proveedores."
      ],
      "tecnologias": ["React", "TypeScript", "Node.js", "MongoDB"],
      "publicado": true,
      "createdAt": "2026-10-30T12:00:00.000Z",
      "updatedAt": "2026-10-30T12:00:00.000Z"
    }
  }
}
```

**Errores posibles**

| Código | Cuándo | `message` |
|---|---|---|
| 400 | Falta un campo obligatorio o alguno no cumple las reglas | `Datos inválidos` (con `details`, ver abajo) |
| 400 | `hasta` es anterior a `desde` | `La fecha de fin no puede ser anterior a la de inicio` (sin `details`) |
| 400 | El body no es JSON válido | `JSON mal formado` |
| 401 | Sin token | `Falta el token de autenticación` |
| 401 | Token inválido o vencido | `Token inválido o expirado` |
| 403 | El usuario logueado no es `ADMIN_CORREO` | `Solo el administrador puede hacer esto` |
| 500 | Error inesperado del servidor | `Error interno del servidor` |

Ejemplo de `400` por validación:

```json
{
  "ok": false,
  "message": "Datos inválidos",
  "details": [
    { "campo": "desde", "mensaje": "Fecha inválida: usá el formato AAAA-MM" },
    { "campo": "modalidad", "mensaje": "Valor inválido. Opciones: remoto, hibrido, presencial" },
    { "campo": "logros.0", "mensaje": "Este campo es obligatorio" }
  ]
}
```

Mensajes de validación posibles (`details[].mensaje`):

| `campo` | `mensaje` |
|---|---|
| `empresa`, `puesto` | `Este campo es obligatorio` (vacío o solo espacios) · `Máximo 80 caracteres` |
| `ubicacion` | `Máximo 80 caracteres` |
| `descripcion` | `Máximo 2000 caracteres` |
| `desde`, `hasta` | `Fecha inválida: usá el formato AAAA-MM` |
| `modalidad` | `Valor inválido. Opciones: remoto, hibrido, presencial` (también si falta) |
| `logros` | `Máximo 20 elementos` |
| `logros.<n>` | `Este campo es obligatorio` · `Máximo 400 caracteres` |
| `tecnologias` | `Máximo 60 elementos` |
| `tecnologias.<n>` | `Este campo es obligatorio` · `Máximo 60 caracteres` |
| `publicado` | `publicado tiene que ser true o false` |

Si un campo obligatorio falta por completo o tiene otro tipo, el mensaje viene en inglés (ej. `Invalid input: expected string, received undefined`). Si el body no llega como objeto (por ejemplo, sin `Content-Type: application/json`), viene `campo: ""` con `Invalid input: expected object, received undefined`.

---

### `PATCH /experiencia/:id`

- **Auth**: Bearer (solo `ADMIN_CORREO`)
- **Descripción**: actualiza un trabajo. Se mandan **solo los campos que cambian** (al menos uno). Cada campo enviado **reemplaza su valor completo**: para sumar un logro hay que mandar la lista `logros` entera, con el nuevo incluido.

**Parámetros de ruta**

| Parámetro | Reglas |
|---|---|
| `id` | id de MongoDB (24 caracteres hexadecimales) |

**Body**: los mismos campos y reglas que `POST`, todos opcionales. Para marcar que el trabajo terminó: `{ "hasta": "2026-09" }`. Para volver a marcarlo como actual: `{ "hasta": null }`.

La regla de fechas se valida contra lo guardado: si solo se manda `hasta`, se compara con el `desde` que ya tiene el trabajo (y al revés).

Ejemplo: cargar la fecha de fin y ocultar el trabajo inventado `Empresa Ejemplo SA`.

```json
{ "hasta": "2022-10", "publicado": false }
```

**Respuesta exitosa** (`200`): el trabajo completo, ya actualizado.

```json
{
  "ok": true,
  "data": {
    "experiencia": {
      "id": "6ae1c0a2b4d6e8f0a1b2c302",
      "empresa": "Empresa Ejemplo SA",
      "puesto": "Desarrollador Frontend",
      "desde": "2021-02",
      "hasta": "2022-10",
      "ubicacion": "Ciudad Ejemplo",
      "modalidad": "presencial",
      "descripcion": "",
      "logros": [],
      "tecnologias": ["React", "JavaScript"],
      "publicado": false,
      "createdAt": "2026-10-30T12:05:00.000Z",
      "updatedAt": "2026-10-30T12:10:00.000Z"
    }
  }
}
```

**Errores posibles**

| Código | Cuándo | `message` |
|---|---|---|
| 400 | Body vacío o sin ningún campo conocido | `Datos inválidos` (`details: [{ "campo": "", "mensaje": "Enviá al menos un campo para actualizar" }]`) |
| 400 | Algún campo no cumple las reglas | `Datos inválidos` (con `details`, mismos mensajes que en `POST`) |
| 400 | El `id` de la URL no es un id válido | `Datos inválidos` (`details: [{ "campo": "id", "mensaje": "Id inválido" }]`) |
| 400 | La fecha de fin queda anterior a la de inicio | `La fecha de fin no puede ser anterior a la de inicio` (sin `details`) |
| 400 | El body no es JSON válido | `JSON mal formado` |
| 401 | Sin token | `Falta el token de autenticación` |
| 401 | Token inválido o vencido | `Token inválido o expirado` |
| 403 | El usuario logueado no es `ADMIN_CORREO` | `Solo el administrador puede hacer esto` |
| 404 | No existe un trabajo con ese `id` | `Experiencia no encontrada` |
| 500 | Error inesperado del servidor | `Error interno del servidor` |

---

### `DELETE /experiencia/:id`

- **Auth**: Bearer (solo `ADMIN_CORREO`)
- **Descripción**: borra el trabajo **definitivamente**. Para sacarlo de los mini-portafolios sin perderlo, usar `PATCH` con `{ "publicado": false }`.

**Parámetros de ruta**

| Parámetro | Reglas |
|---|---|
| `id` | id de MongoDB (24 caracteres hexadecimales) |

**Body**: no lleva.

**Respuesta exitosa** (`200`)

```json
{
  "ok": true,
  "data": { "id": "6ae1c0a2b4d6e8f0a1b2c302" }
}
```

**Errores posibles**

| Código | Cuándo | `message` |
|---|---|---|
| 400 | El `id` de la URL no es un id válido | `Datos inválidos` (`details: [{ "campo": "id", "mensaje": "Id inválido" }]`) |
| 401 | Sin token | `Falta el token de autenticación` |
| 401 | Token inválido o vencido | `Token inválido o expirado` |
| 403 | El usuario logueado no es `ADMIN_CORREO` | `Solo el administrador puede hacer esto` |
| 404 | No existe un trabajo con ese `id` (o ya se borró) | `Experiencia no encontrada` |
| 500 | Error inesperado del servidor | `Error interno del servidor` |

Los errores `401`, `403` y `404` no traen `details`. El `500` trae además `stack` cuando el backend no corre en producción (solo para depurar; no mostrarlo al usuario).

## 4. Tipos TypeScript para el front

```ts
// Copiar tal cual al proyecto del front

/** Mes en formato AAAA-MM, ej. "2022-11" */
export type FechaMes = string;

export type Modalidad = "remoto" | "hibrido" | "presencial";

export interface Experiencia {
  id: string;
  empresa: string;
  puesto: string;
  desde: FechaMes;
  /** null = trabajo actual */
  hasta: FechaMes | null;
  /** "" si no se cargó */
  ubicacion: string;
  modalidad: Modalidad;
  /** "" si no se cargó. Texto plano: puede traer párrafos separados por "\n\n" */
  descripcion: string;
  logros: string[];
  tecnologias: string[];
  /** false = oculto. En la ruta pública siempre viene true */
  publicado: boolean;
  /** Fecha ISO */
  createdAt: string;
  /** Fecha ISO */
  updatedAt: string;
}

/** POST /experiencia */
export interface CrearExperienciaInput {
  empresa: string;
  puesto: string;
  desde: FechaMes;
  hasta?: FechaMes | null; // por defecto null
  ubicacion?: string; // por defecto ""
  modalidad: Modalidad;
  descripcion?: string; // por defecto ""
  logros?: string[]; // por defecto []
  tecnologias?: string[]; // por defecto []
  publicado?: boolean; // por defecto true
}

/** PATCH /experiencia/:id: solo lo que cambia (al menos un campo). Las listas se reemplazan completas */
export type ActualizarExperienciaInput = Partial<CrearExperienciaInput>;

/** Query de GET /experiencia/admin (la pública acepta solo page y limit) */
export interface FiltrosExperienciaAdmin {
  page?: number; // por defecto 1
  limit?: number; // por defecto 50, máximo 100
  publicado?: boolean; // sin valor: todos
}

export interface Paginacion {
  page: number;
  limit: number;
  total: number;
  paginas: number;
}

/** data de GET /experiencia y GET /experiencia/admin */
export interface ListaExperiencia {
  experiencia: Experiencia[];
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
  /** Solo en errores 500 y fuera de producción */
  stack?: string;
}

/** Etiquetas para mostrar (el valor guardado no lleva tilde) */
export const ETIQUETA_MODALIDAD: Record<Modalidad, string> = {
  remoto: "Remoto",
  hibrido: "Híbrido",
  presencial: "Presencial",
};
```

## 5. Ejemplo de uso en React

**Mini-portafolio** (público, sin token):

```ts
// portafolio/experiencia.ts
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000/api";

/** GET simple, sin headers: no dispara el preflight de CORS */
export async function getExperiencia(page = 1, limit = 50): Promise<ListaExperiencia> {
  const res = await fetch(`${API_URL}/experiencia?page=${page}&limit=${limit}`);
  const json: ApiSuccess<ListaExperiencia> | ApiFailure = await res.json();
  if (!json.ok) throw new Error(json.message);
  return json.data;
}
```

Helper para el rango de fechas. No usar `new Date("2022-11")`: el navegador lo interpreta en UTC y en Argentina (UTC-3) muestra el mes anterior.

```ts
// utils/fechas.ts
const MESES = ["ene.", "feb.", "mar.", "abr.", "may.", "jun.", "jul.", "ago.", "sept.", "oct.", "nov.", "dic."];

/** "2022-11" -> "nov. 2022" */
export function formatearMes(fecha: FechaMes): string {
  const [anio, mes] = fecha.split("-");
  return `${MESES[Number(mes) - 1]} ${anio}`;
}

/** ("2022-11", null) -> "nov. 2022 – actualidad" · ("2021-02", "2022-10") -> "feb. 2021 – oct. 2022" */
export function formatearRango(desde: FechaMes, hasta: FechaMes | null): string {
  return `${formatearMes(desde)} – ${hasta ? formatearMes(hasta) : "actualidad"}`;
}
```

```tsx
// portafolio/SeccionExperiencia.tsx
import { useEffect, useState } from "react";
import { getExperiencia } from "./experiencia";
import { formatearRango } from "../utils/fechas";

export function SeccionExperiencia() {
  const [trabajos, setTrabajos] = useState<Experiencia[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getExperiencia(1, 100)
      .then((d) => setTrabajos(d.experiencia))
      .catch((e: Error) => setError(e.message));
  }, []);

  if (error) return <p>No se pudo cargar la experiencia.</p>;

  return (
    <section>
      {trabajos.map((t) => (
        <article key={t.id}>
          <h3>
            {t.puesto} · {t.empresa}
          </h3>
          <p>
            {formatearRango(t.desde, t.hasta)} · {ETIQUETA_MODALIDAD[t.modalidad]}
            {t.ubicacion && ` · ${t.ubicacion}`}
          </p>
          {/* Texto plano: pre-line respeta los saltos de línea. Nunca usar dangerouslySetInnerHTML */}
          {t.descripcion && <p style={{ whiteSpace: "pre-line" }}>{t.descripcion}</p>}
          {t.logros.length > 0 && (
            <ul>
              {t.logros.map((l, i) => (
                <li key={i}>{l}</li>
              ))}
            </ul>
          )}
          <p>{t.tecnologias.join(" · ")}</p>
        </article>
      ))}
    </section>
  );
}
```

**Panel** (con token). Usa `apiFetch`, el cliente de [LOGIN.md](./LOGIN.md), sección 5. Si el proyecto todavía no lo tiene, esta versión mínima hace lo mismo:

```ts
// api/client.ts (versión mínima del cliente de LOGIN.md)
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
// api/experiencia.ts (panel)
import { apiFetch, ApiError } from "./client";

export function listarExperienciaAdmin(filtros: FiltrosExperienciaAdmin = {}) {
  const qs = new URLSearchParams();
  if (filtros.page) qs.set("page", String(filtros.page));
  if (filtros.limit) qs.set("limit", String(filtros.limit));
  if (filtros.publicado !== undefined) qs.set("publicado", String(filtros.publicado));
  const q = qs.toString();
  return apiFetch<ListaExperiencia>(`/experiencia/admin${q ? `?${q}` : ""}`);
}

export async function crearExperiencia(input: CrearExperienciaInput) {
  const data = await apiFetch<{ experiencia: Experiencia }>("/experiencia", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return data.experiencia;
}

export async function actualizarExperiencia(id: string, cambios: ActualizarExperienciaInput) {
  const data = await apiFetch<{ experiencia: Experiencia }>(`/experiencia/${id}`, {
    method: "PATCH",
    body: JSON.stringify(cambios),
  });
  return data.experiencia;
}

/** Ocultar (false) o volver a mostrar (true) sin borrar */
export function cambiarVisibilidad(id: string, publicado: boolean) {
  return actualizarExperiencia(id, { publicado });
}

export async function eliminarExperiencia(id: string) {
  const data = await apiFetch<{ id: string }>(`/experiencia/${id}`, { method: "DELETE" });
  return data.id;
}

/**
 * Convierte el error de un POST/PATCH en { campo: mensaje } para marcar los inputs del formulario.
 * El error de fechas no trae details: se asigna a "hasta". La clave "" es un error general.
 */
export function erroresDeFormulario(error: unknown): Record<string, string> {
  if (!(error instanceof ApiError)) return { "": "No se pudo conectar con el servidor" };
  if (Array.isArray(error.details)) {
    return Object.fromEntries(error.details.map((d) => [d.campo, d.mensaje]));
  }
  if (error.message === "La fecha de fin no puede ser anterior a la de inicio") return { hasta: error.message };
  return { "": error.message };
}
```

Uso típico en el panel: cargar con `listarExperienciaAdmin()`, mostrar una etiqueta "Oculto" en los que tienen `publicado: false` y reemplazar en el estado local el trabajo que devuelve cada `PATCH` (la respuesta ya trae el registro completo actualizado).

## 6. Reglas de negocio y notas

- **Solo el admin edita**: `GET /experiencia/admin`, `POST`, `PATCH` y `DELETE` exigen el token de un usuario cuyo correo sea `ADMIN_CORREO` (en el `.env` del backend). Cualquier otro usuario logueado recibe `403` con `Solo el administrador puede hacer esto`, aunque el registro esté abierto.
- **Ocultar sin borrar**: `publicado: false` saca el trabajo de `GET /experiencia` (y de todos los mini-portafolios) pero el panel lo sigue viendo y se puede volver a mostrar con `{ "publicado": true }`. `DELETE` lo borra para siempre.
- **La vista pública ya viene filtrada**: un mini-portafolio puede mostrar todo lo que recibe. No hay forma de pedir los ocultos sin ser admin.
- **PATCH reemplaza las listas completas**: `logros` y `tecnologias` no se combinan con lo guardado. Mandar `{ "tecnologias": ["React"] }` deja solo `React`. Para agregar, quitar o reordenar, mandar la lista final entera. Los campos que no se mandan no cambian.
- **Fechas**: formato `AAAA-MM`. `hasta: null` = trabajo actual. `hasta` no puede ser anterior a `desde` (el mismo mes sí está permitido), y en `PATCH` se compara contra lo guardado. El backend no controla que las fechas sean pasadas: si se carga un `hasta` futuro, se muestra tal cual.
- **Orden**: del más reciente al más viejo según `desde` (si dos empiezan el mismo mes, primero el que se cargó antes). Es solo por fecha de inicio: un trabajo actual que empezó antes aparece **debajo** de uno ya terminado que empezó después. Si el diseño quiere los actuales primero, reordenar en el front: `[...trabajos].sort((a, b) => Number(a.hasta !== null) - Number(b.hasta !== null))` (mantiene el orden por fecha dentro de cada grupo).
- **Modalidad**: el valor guardado es `hibrido` (sin tilde). Para mostrar, usar `ETIQUETA_MODALIDAD` de la sección 4.
- **Textos**: la `descripcion` es texto plano con saltos de línea (`\n\n` entre párrafos), no HTML. Mostrarla con `white-space: pre-line` o separando por `\n\n`.
- **URLs**: este servicio no guarda URLs. En el resto del portafolio (estudios, proyectos, perfil) todas tienen que empezar con `https://`.
- **Errores de validación (400)**: `details` es una lista `{ campo, mensaje }`. Usar `campo` para marcar el input (`logros.2` es el tercer logro; `""` es un error del body completo). El error de fechas (`La fecha de fin no puede ser anterior a la de inicio`) no trae `details`: conviene asignarlo al input de `hasta`. Validar también en el front que los obligatorios estén completos, porque los mensajes de campos faltantes vienen en inglés.
- **Orden de los chequeos**: JSON mal formado (`400`) → token (`401`) → admin (`403`) → body (`400`) → `id` (`400`) → existe (`404`) → fechas (`400`).
- **CORS**: el dominio de cada mini-portafolio (y el del panel) tiene que estar en `CORS_ORIGIN`, separado por coma. El `GET` público sin headers no dispara preflight; las llamadas del panel sí (por el `Authorization`). Si un mini-portafolio lee los datos desde su servidor (SSR o al compilar), CORS no aplica.
- **Sin límite de intentos** en estos endpoints. Los datos públicos cambian poco: un mini-portafolio puede cachearlos (por ejemplo, con React Query y un `staleTime` de unos minutos).
- **Auditoría**: cada llamada queda registrada en los logs del backend con las acciones `experiencia.listar`, `experiencia.listar_admin`, `experiencia.crear`, `experiencia.actualizar` y `experiencia.eliminar`, también las públicas. No se guarda ningún valor del body (ni siquiera la empresa), para que un trabajo oculto no quede nombrado en los logs. No cambia ninguna respuesta. Ver [LOGS.md](./LOGS.md).
- **No incluye**: "ver uno" público (`GET /experiencia/:id` responde `404` con `Ruta no encontrada: GET /api/experiencia/<id>`; el mini-portafolio usa la lista), campo de orden manual (el orden sale de `desde`), filtros por empresa o tecnología, ni borrado en lote.

## 7. Historial de cambios

| Fecha | Cambio |
|---|---|
| 2026-10-30 | Versión inicial: `GET /experiencia` (público), `GET /experiencia/admin`, `POST /experiencia`, `PATCH /experiencia/:id` y `DELETE /experiencia/:id` |
