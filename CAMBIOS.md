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

## Entregable 2 — Sesiones + Historial/Dashboard por arquero + export CSV/PDF

**Fases cubiertas:** parte de 9 (historial, informes) y 12 (dashboard por arquero).

### Archivos modificados
- `index.html` — añadido módulo de historial/dashboard y concepto de sesión.

### Qué quedó operativo (probado — 15/15 checks nuevos, 21/21 previos sin regresión)
- **Sesiones**: cada tiro nuevo se etiqueta con `session`/`sessionTs` (una sesión
  por entrenamiento con cámara y una por lote de video). Los tiros antiguos sin
  sesión se agrupan por día como «anteriores».
- **Historial/Dashboard por arquero** (`#historial`, solo del arquero activo):
  resumen (tiros, sesiones, media, mejor, consistencia = desviación del puntaje),
  **distribución de puntajes** (barras), **evolución** (media por sesión),
  **mejores tiros**, tabla de **sesiones** y **comparador de dos sesiones**
  (principales cambios técnicos entre ambas).
- **Exportación**: **CSV** (una fila por tiro con fecha, sesión, modalidad,
  puntaje y las 10 características) e **informe PDF** (vista imprimible →
  «Guardar como PDF» del navegador).
- Accesos: tarjetas «Historial» y «Mis arqueros» en la pantalla de inicio y
  botón «Ver historial» en la pantalla de arquería.

### No probado aquí
- La generación del PDF depende del diálogo de impresión del navegador/dispositivo
  (la vista del informe sí se genera); el CSV sí se probó de extremo a extremo.

## Entregable 3 — Recomendaciones automáticas + objetivos

**Fases cubiertas:** 10 (recomendaciones) y la entidad de objetivos (TrainingGoals).

### Cambios
- `index.html` — motor de recomendaciones, pantalla `#recomendaciones` y objetivos.
- IndexedDB subió a versión 2 (nuevos stores `recostate` y `goals`; los datos
  existentes se conservan).

### Qué quedó operativo (probado — 12/12 checks)
- **Motor de recomendaciones** por arquero a partir de sus tiros: prioriza
  **1–2 aspectos**. Cada recomendación explica: qué se detectó, en qué **fase**
  (diferenciada por gesto), qué **medición** lo respalda (variabilidad y
  correlación r con el puntaje), comparación con el **propio patrón** (mejores
  tiros vs habitual), comparación con **referencias profesionales**
  (marcada *pendiente* hasta la Fase 8), **confianza** (alta/media/baja según
  nº de tiros y fuerza de la señal), **aspecto a trabajar** y **evolución**
  (primeros vs últimos tiros). Lenguaje de «asociación», no de causa.
- **Guardrail**: si hay menos de 8 tiros con buena detección, no produce
  recomendaciones y lo indica.
- **Gestión del entrenador**: aceptar, editar o descartar cada recomendación
  (se persiste la decisión), y convertir una recomendación en objetivo.
- **Objetivos (TrainingGoals)** por arquero: añadir, marcar como cumplido y
  eliminar; se guardan en IndexedDB.
- Accesos: tarjeta «Recomendaciones» en inicio y botón en la pantalla de arquería.

### Nota
- La comparación con profesionales queda como campo visible marcado pendiente;
  se activará con la biblioteca profesional (Fase 8).

## Entregable 4 — Biblioteca de arqueros profesionales

**Fases cubiertas:** 8 (biblioteca profesional) y activación de la comparación
«vs profesionales» en las recomendaciones (Fase 10).

### Cambios
- `index.html` — módulo de biblioteca profesional, pantalla `#pros` y conexión
  con el motor de recomendaciones.
- IndexedDB subió a versión 3 (nuevo store `prorefs`; datos existentes intactos).

### Qué quedó operativo (probado — 9/9 checks)
- **Biblioteca de referencias profesionales**: ficha con nombre, modalidad,
  fuente/video autorizado, vista de cámara y anotaciones. Métricas en el mismo
  espacio de características que la app (comparables).
- **Tres formas de crear una referencia**:
  - *Desde un arquero*: usa el patrón de sus mejores tiros (probado).
  - *Analizar video* autorizado en el dispositivo: reutiliza el pipeline de pose
    existente (implementado; no probado aquí porque requiere el modelo/cámara).
  - *Importar JSON* (export de referencia o de arquero) (probado).
- **Comparación** del arquero activo con una referencia (diferencias por
  característica, con aviso si las modalidades no coinciden).
- **«Vs profesionales» activado** en las recomendaciones: cuando hay una
  referencia de la misma modalidad, la recomendación muestra el valor de la
  referencia frente al habitual del arquero. Siempre marcado como orientativo:
  «no es un patrón universal».
- Editar, exportar y eliminar referencias (con confirmación).
- Acceso: tarjeta «Profesionales» en la pantalla de inicio.

## Entregable 5 — Diferenciación por modalidad (recurvo vs compuesto)

**Fases cubiertas:** 11 (ponderaciones y fases distintas por modalidad).

### Cambios
- `index.html` — pesos y fases por modalidad en el motor de recomendaciones.

### Qué quedó operativo (probado — 5/5 checks)
- **No hay una «técnica ideal» única**: cada modalidad pondera distinto las
  características.
  - *Recurvo*: prioriza apertura/expansión, anclaje y uso de espalda.
  - *Compuesto*: prioriza la estabilidad de apuntado (consistencia), el anclaje
    y el visor/peep.
- **Fases nombradas por modalidad** en cada recomendación (p. ej. «Apertura /
  expansión» en recurvo vs «Apuntado / visor» en compuesto).
- La pantalla de recomendaciones muestra el **énfasis** de la modalidad activa.
- Comprobado: con la **misma** técnica, el arquero recurvo y el compuesto
  reciben la recomendación prioritaria **distinta**.

## Entregable 6 — Perfil de aprendizaje individual (DTW)

**Fases cubiertas:** 7/8 (perfil de aprendizaje individual ampliado).

### Cambios
- `index.html` — módulo de aprendizaje, pantalla `#aprendizaje` e implementación
  de DTW.

### Qué quedó operativo (probado — 11/11 checks)
- **Confianza del modelo** (según nº de tiros y consistencia). El patrón ideal se
  construye con muchos tiros ponderados por puntaje; no cambia por un disparo.
- **Tres conjuntos**:
  1. *Mejores disparos validados* (por puntaje y menor desviación respecto al patrón).
  2. *Patrón habitual*: tabla con **mediana, media, desviación y variabilidad (CV)**
     por característica.
  3. *Patrones que requieren mejora*: ranking por desviación desde los mejores tiros
     y variabilidad, **ponderado por modalidad**.
- **Tendencias temporales** por característica (acercándose/alejándose de tus
  mejores tiros).
- **DTW (Dynamic Time Warping)**: similitud entre sesiones comparando la secuencia
  de tiros (técnica, no puntaje), con interpretación (muy similares / parecidas /
  diferentes). Probado: sesiones idénticas → distancia 0; distintas → mayor.
- Acceso: tarjeta «Aprendizaje» en la pantalla de inicio.

## Entregable 7 — Estructura de visión artificial y biomecánica

**Fases cubiertas:** 5-6 (estructura técnica; la activación de modelos queda
documentada).

### Cambios
- `index.html` — módulo de visión (capacidades, registro de motores, interfaz de
  detección del arco, reconocedor de fases heurístico, medición de FPS) y pantalla
  `#vision`.
- `docs/VISION.md` — **nuevo**: arquitectura, ruta de integración, protocolo de
  evaluación, datos/licencias y qué falta para activar cada pieza.

### Qué quedó operativo (probado — 9/9 checks)
- **Capacidades del dispositivo**: detección de WebGPU, WebGL, WASM, SIMD, núcleos
  y memoria (decide qué modelos puede ejecutar el teléfono).
- **Registro de motores de pose**: MediaPipe (lite) activo y por defecto; MoveNet,
  RTMPose, ViTPose, WholeBody y MediaPipe full declarados con su backend y estado,
  **sin benchmarks inventados** (protocolo de medición en `docs/VISION.md`).
- **FPS de inferencia** real medido durante el análisis.
- **Interfaz de detección de componentes del arco** (arco, cuerda, flecha, visor,
  clicker, disparador, manos, anclaje): los modelos de pose no los detectan; queda
  la interfaz lista para un detector YOLO→ONNX (no cargado).
- **Reconocedor de fases** del tiro: línea base **heurística** (preparación,
  apertura, anclaje/expansión o apuntado, suelta, follow-through) con la misma
  firma que un futuro modelo temporal (Bi-GRU/TCN/Transformer). Demostración
  verificable en la pantalla.
- Pantalla `#vision` (tarjeta «Visión artificial» en inicio) con todo lo anterior.

### Qué falta (documentado)
- Binarios de modelos (ONNX/TF.js) y adaptadores de keypoints; dataset etiquetado
  y pesos para el detector del arco; captura/almacenamiento de secuencias por
  cuadro y datos etiquetados para el modelo temporal; ejecutar el protocolo de
  evaluación en dispositivos reales. (Requiere modelos/datos no entrenables en
  este entorno.)

## Pendiente (próximas fases)
- Activar los modelos de visión descritos en `docs/VISION.md` (requiere binarios,
  datasets y medición en dispositivo).
- Nota: el nombre visible de marca se mantuvo como «ArqueryVision» para no alterar
  la identidad; si quieres «Arquería Visión» en el manifest/encabezado es un
  cambio menor aparte.

## Entregable 8 — Arreglo de video y reconciliación con `main`

- **Arreglo del análisis de video/cámara** (error MediaPipe «ROI width/height must
  be > 0»): se espera a que el vídeo tenga dimensiones y a que el cuadro esté
  decodificado tras cada salto; se protege contra cuadros de tamaño 0 y se envuelve
  la inferencia en try/catch (un cuadro malo ya no aborta todo el análisis).
- **Timestamp global `mpTs`** para `detectForVideo` (evita «Packet timestamp
  mismatch» al alternar cámara/video) y **suavizado One-Euro** del esqueleto en
  vivo. (Mejoras tomadas de la versión de `main`.)
- **Service Worker de `main`**: cache-first del modelo de pose y el WASM
  (jsdelivr/storage.googleapis) → tras la primera carga, el modelo queda cacheado
  y la app funciona offline y carga más rápido (corrige «no carga el modelo»).
- **Migración ampliada**: importa también los arqueros de la versión de `main`
  (`av_athletes` + `av_arch_<id>_<bow>`), sin perder datos.
- **Overlay mejorado** (dedos de ambas manos) y documentos `CLAUDE.md`/`README.md`
  traídos de `main`.

Verificado con Chromium headless: 90 checks (incluida la migración del formato de
`main`), sin errores.
