# PORTAFOLIO-RR — Reglas de trabajo

> Las reglas de este archivo tienen prioridad sobre cualquier skill.

## Rol
- Yo decido arquitectura y diseño. Vos implementás EXACTAMENTE lo que pido.
- No agregues features, archivos, dependencias ni pantallas que no pedí.
- No borres ni reemplaces archivos existentes sin preguntarme.
- Si falta información (colores, tamaños, textos, layout), PREGUNTÁ. No inventes.
- Antes de tocar más de 3 archivos, mostrame el plan y esperá mi OK.

## Stack
- Expo SDK 58, Expo Router, TypeScript estricto.
- Web = vista pública. Móvil = panel admin.

## Templates
- Cada template vive en themes/<nombre>/ con colores, fuentes y componentes EXCLUSIVOS.
- Un template nunca importa nada de otro template.
- Contrato común en themes/types.ts.
- Las pantallas de app/(public) no tienen estilos propios: solo usan el template activo.
- El panel admin tiene su propio tema, independiente de los templates.

## Responsive
- Breakpoints: mobile <768, tablet 768–1279, desktop ≥1280.

## Diseño (modo propuesta)
- Cuando pida ideas de diseño, proponé SIEMPRE exactamente 3 opciones distintas. NO implementes nada.
- Cada opción: nombre, paleta (hex), tipografía, layout y una animación sugerida.
- Las 3 opciones deben ser claramente diferentes entre sí (no variaciones de la misma idea).
- Evitá lo genérico de IA (gradientes violetas, cards todas iguales, Inter por defecto).
- Esperá a que yo elija una opción antes de escribir código.
- Si ninguna me convence, generá 3 opciones NUEVAS, distintas a todas las anteriores (no repitas paletas, tipografías ni layouts ya propuestos).
- Puedo combinar opciones (ej: "layout de la 1 con colores de la 3"): en ese caso, armá esa combinación y mostrámela antes de implementar.
- Al implementar, respetá exactamente la opción elegida.

## Estilo de respuesta
- Breve. Sin explicar lo básico. Solo el código y lo necesario.

## TypeScript obligatorio
- Este repo es 100% TypeScript. NUNCA crees archivos .js, .jsx, .mjs ni .cjs.
- Usá siempre .ts para lógica y .tsx para componentes.
- Archivos de configuración: preferí la versión .ts (ej: app.config.ts, metro.config.ts) si la herramienta lo soporta.
- Única excepción: eslint.config.js ya existente. No lo conviertas ni lo dupliques.
- Si una herramienta exige un archivo .js sí o sí, preguntame antes de crearlo.
- Nada de `any`: tipá todo. Si no sabés el tipo, preguntá.

## Colores
- Usar StyleSheet de React Native. NO usar Tailwind, NativeWind ni librerías de estilos.
- Cada template tiene sus colores en themes/<nombre>/colors.ts, exclusivos de ese template.
- Nunca escribir colores hex sueltos en componentes: siempre importarlos desde colors.ts del propio template.

## Estado y peticiones
- Estado global: Redux Toolkit (createSlice). NO usar Zustand, Context para estado global ni otras librerías.
- Peticiones al servidor: RTK Query (createApi). NO usar axios, fetch suelto ni React Query.
- Usar hooks tipados: useAppDispatch y useAppSelector (nunca useDispatch/useSelector directos).
- Estructura: src/store/ (store.ts, hooks.ts) y src/features/<nombre>/ (slice y api de cada feature).
