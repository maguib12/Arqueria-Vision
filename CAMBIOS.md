# Evolución de ArqueryVision — registro de cambios

Proyecto preservado: no se reescribió la app. Toda la lógica de visión (MediaPipe),
el análisis disparo a disparo, el aprendizaje por arquero, los analizadores de
ejercicios y la identidad visual se mantienen intactos.

## Entregable 1 — Multi-arquero + IndexedDB + PWA instalable

**Fases cubiertas:** 2 (perfiles de arqueros y separación de datos),
3 (IndexedDB con migración segura) y 4 (PWA instalable).

### Archivos modificados / nuevos
- `index.html` — modificado (cambios aditivos; backup del original conservado fuera del repo).
- `sw.js` — **nuevo**: Service Worker que cachea el shell de la app para uso sin conexión.
- `CAMBIOS.md` — **nuevo**: este documento.

### Qué quedó operativo (probado)
Verificado con Chromium headless (Playwright) sirviendo por HTTP local — 21/21 checks:

- **Capa de datos IndexedDB** (`AV` + stores `athletes`, `archery`, `meta`).
  Sin dependencias externas (no usa Dexie/CDN) para que funcione sin conexión.
  Caché en memoria con escritura *write-through*: las APIs existentes
  `archLoad / archSave / getSens / setSens` siguen siendo síncronas y el
  análisis no se tocó.
- **Migración segura** desde `localStorage` (`av_arch_recurve`, `av_arch_compound`,
  `av_arch_sens`) → crea un arquero «Perfil inicial» con tus tiros. **No borra**
  el `localStorage` original (respaldo). Se ejecuta una sola vez (`meta.migrated`).
- **Mis arqueros**: crear, editar, archivar, recuperar, exportar (JSON) y eliminar
  (con confirmación). Datos del perfil: nombre (único obligatorio), modalidad,
  mano dominante, categoría, nivel, años, apertura, equipamiento, fecha de
  nacimiento, foto opcional (reescalada) y observaciones.
- **Separación estricta de datos**: cada tiro se guarda bajo la clave
  `athleteId__bow`. Probado: Daniela (3 tiros) y Mateo (1 tiro) no se mezclan.
  El tipo de arco ya **no** identifica al deportista.
- **Selección de arquero activo**: la pantalla de arquería exige un arquero
  activo y muestra su nombre; al cambiarlo se cargan solo sus datos.
- **PWA instalable**: Service Worker registrado, shell cacheado, la app recarga
  **sin conexión**. Botón «Instalar» (Android/escritorio vía `beforeinstallprompt`)
  e instrucciones para iPhone/iPad (Safari → Compartir → Añadir a pantalla de
  inicio). Aviso de actualización cuando hay versión nueva.

### Qué NO se pudo probar aquí (requiere dispositivo real)
- Cámara en vivo (`getUserMedia`) en Android y iPhone/Safari.
- Carga del modelo de pose (MediaPipe por CDN) — el entorno de pruebas no tiene
  acceso a ese host; la ruta de análisis no se modificó.
- Instalación real de la PWA en un teléfono.

### Pendiente (próximas fases)
- Fase 5–6: detección de componentes del arco (YOLO), modelos de pose adicionales
  y reconocimiento temporal de fases.
- Fase 7–8: perfil de aprendizaje ampliado, biblioteca de arqueros profesionales.
- Fase 9: sesiones, dashboard por arquero, informes PDF/CSV.
- Nota: el nombre visible de marca se mantuvo como «ArqueryVision» para no alterar
  la identidad; si quieres «Arquería Visión» en el manifest/encabezado es un
  cambio menor aparte.
