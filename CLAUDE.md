# ArqueryVision — Guía del proyecto (para cualquier sesión de Claude)

> **SINCRONIZACIÓN (regla del usuario):** este proyecto vive en
> `C:\Users\PC-\Documents\proy vision para arqueria` y además se mantiene una copia
> en Google Drive en **`G:\Mi unidad\ArqueryVision`**. **Después de CUALQUIER cambio
> a los archivos, copia los archivos modificados también a esa carpeta de Drive** para
> que ambas copias queden iguales (no uses "G:\Otros ordenadores", es solo lectura).

> **ACTUALIZACIÓN (evolución):** desde esta rama, los datos se guardan en
> **IndexedDB** (multi-arquero, sesiones, recomendaciones, biblioteca profesional,
> aprendizaje con DTW) y la PWA tiene **Service Worker** (`sw.js`). La migración
> importa automáticamente los datos de las versiones anteriores en localStorage
> (`av_arch_*`, `av_athletes`). Detalle en `CAMBIOS.md`; estructura de visión
> ampliable en `docs/VISION.md`. Lo descrito abajo es la base original.


App web **de un solo archivo** que analiza técnica deportiva con visión artificial
**en el dispositivo** (sin servidor, sin API key). Enfocada en **arquería de
competencia (recurvo y compuesto)** con entrenamiento disparo a disparo y
aprendizaje adaptativo, más análisis de ejercicios. Interfaz en español, móvil.

> Si vas a hacer cambios: edita `index.html` (toda la app está ahí). Luego prueba
> en `http://localhost:8765` (ver "Cómo ejecutar"). No rompas los analizadores ya
> validados.

---

## 1. Qué es y de dónde viene

- Basado en la metodología del repo `github.com/jeremyipark/vision-demos` (Python +
  pose COCO-17). Aquí está **reimplementado en el navegador** con **MediaPipe Pose
  Landmarker (BlazePose, 33 puntos)** vía CDN.
- Patrón común de todos los análisis (igual que el repo original):
  señal 1D → suavizado (mediana + media) → línea base por percentil → amplitud
  robusta (mediana de picos) → **conteo por histéresis** → tiempos por velocidad →
  calificación por umbrales.

## 2. Archivos del proyecto

| Archivo | Para qué |
|---|---|
| `index.html` | **Toda la app** (HTML+CSS+JS en un archivo). Es lo único que se edita. |
| `manifest.json` | PWA (app instalable en el celular). |
| `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` | Íconos de la PWA (blanco de tiro cian/dorado). |
| `README.md` | Descripción corta (para GitHub). |
| `CLAUDE.md` | Este documento. |

El **modelo de pose** NO está en el repo: la app lo descarga de
`https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task`
(5,5 MB). En `index.html` hay un marcador `__POSE_MODEL_B64__`: si se reemplaza por
el modelo en base64, la app usa el modelo **incrustado** (necesario para el
artefacto de claude.ai, donde no se puede hacer `fetch` externo); si queda el
marcador, descarga del CDN (modo normal para hosting y local).

## 3. Dónde está publicada / hospedada

- **Artefacto claude.ai (privado del usuario):** https://claude.ai/artifact/UrHvoZpEAgsh1DHSqk8Ar8
  (slug `e1889ede-0cf1-4f94-8eaa-7c21e0f0a86d`). En el artefacto la **cámara en vivo
  NO funciona** (sandbox); sí funciona subir video y el perfil/aprendizaje.
- **Repo GitHub del usuario:** `github.com/maguib12/Arqueria-Vision` (lo puso
  privado; recuerda: **GitHub Pages NO sirve repos privados en plan gratis**, por eso
  daba 404). Para hospedar gratis el repo debe ser público (los datos del usuario
  igual son privados porque viven en localStorage).
- **Local en el PC del usuario:** `http://localhost:8765` (Python http.server sobre
  la carpeta del proyecto). La cámara funciona en localhost (contexto seguro).

## 4. Cómo ejecutar / probar (importante para validar cambios)

```powershell
# servidor local (la cámara funciona en localhost; file:// NO)
python -m http.server 8765 --bind 127.0.0.1   # desde la carpeta del proyecto
# luego abrir http://localhost:8765
```

El modelo + WASM de MediaPipe cargan desde CDN (necesita internet):
- módulo: `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/vision_bundle.mjs`
- wasm: `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm`

**Para validar la lógica numérica sin video real:** temporalmente exponer funciones
en `window.__AV = {...}` al final del `<script>`, servir en localhost y, desde la
consola del navegador, construir cuadros sintéticos (arrays de 33 landmarks
`{x,y,v}`) y llamar a los analizadores. Quitar el `window.__AV` antes de publicar.

## 5. Estructura de `index.html` (mapa del código)

Todo el JS está en un único `<script type="module">`. Secciones, en orden:

1. **Carga del modelo:** `getLandmarker()` (usa `modelAssetBuffer` si hay base64
   incrustado, si no `modelAssetPath` del CDN; GPU con fallback a CPU).
2. **Índices BlazePose:** objeto `P` (p. ej. `P.lsho`, `P.rwri`, `P.nose`), `CONNECTIONS`, `COL`.
3. **Utilidades numéricas:** `median, mean, std, percentile, fillGaps, medianFilter,
   boxFilter, smooth, gradient, robustAmplitude, countReps` (histéresis),
   `onsetIndex/offsetIndex` (caminata por velocidad), `angle, dist`.
4. **Captura de cuadros:** `processMedia({video,mode,...})` — modo `file` recorre por
   *seeking* a ~15 fps; modo `camera` devuelve control para rAF. `drawPose()` dibuja
   el esqueleto.
5. **Analizadores de ejercicio (validados):** `analyzePushups`, `analyzeChinups`,
   `analyzeDeadlift`, `analyzeRunning`, `analyzeClimbing(data, is3d)`. Cada uno
   devuelve `{kind, big[], table?, feedback[]}`.
6. **Arquería (lo principal):**
   - `extractArchFeatures(holdFrames, aspect)` → `{drawLeft, facing, f:{...}, valid}`.
     Calcula el **vector de características interpretables** del anclaje.
   - `ARCH_FEATS` → lista de características con `{k,label,color,unit,pos,neg}`.
     Colores (según pidió el usuario): azul `#38bdf8` = mano de cuerda; rojo
     `#f87171` = anclaje/encare; amarillo `#fde047` = ojos/peep; naranja `#fb923c` =
     brazo de arco; magenta `#e879f9` = empuñadura.
   - `drawArchOverlay(canvas, video, lm, aspect)` → dibuja esos puntos de color.
   - **Perfil persistente (localStorage):** `archLoad/archSave` con claves
     `av_arch_recurve` y `av_arch_compound` = `{shots:[{f,score,drawLeft,ts}]}`.
   - **Aprendizaje:** `meanRef` (media general), `weightedRef` (ponderada por
     puntaje², = "tus buenos tiros"), `compareToRef(last,ref,shots)` (qué cambió,
     ordenado por z-score), `archCorrelations(shots)` (Pearson característica↔puntaje,
     requiere ≥8 tiros) = "lo que sube tu puntaje".
   - `SW_CM=38` → ancho de hombros asumido para expresar magnitudes en cm aprox.
7. **UI / pantallas:** `renderHome`, `renderAnalysis` (ejercicios), `renderArchery`
   (arquería: perfil + cómo grabar + **control de sensibilidad** + cámara/video +
   panel de aprendizaje). `ANALYSES` = registro de cada módulo.
8. **Entrenador en vivo de arquería:** objeto de estado `arch`; `archStartCamera`,
   `archOpenStream` (cámara frontal/trasera + espejo en frontal), `archFlip`,
   `archLoop` (rAF + detección), `archStep` (**máquina de estados** del disparo),
   `archLiveDev` (desviación en vivo vs tus buenos tiros), `archCapture` (al soltar),
   UI de **puntaje** (botones X,10..1,M), `saveShot`, `renderArchResults`,
   `runArcheryFile` (modo video) + `detectArcheryShots`.
9. **Router:** por hash (`#inicio`, `#recurve`, `#compound`, `#pushups`, `#chinups`,
   `#deadlift`, `#running`, `#climbing`, `#climbing3d`).

## 6. Arquería: detección de disparo y sensibilidad

- **Señal:** cercanía de la mano de cuerda a la nariz, `d = dist(muñeca_cuerda, nariz)/ancho_hombros`.
  Pequeña en el anclaje (mano en la cara), grande en reposo.
- **Máquina de estados** (`archStep`): `idle` → `anchoring` (d < `anchorT`, sostiene
  `sustain` s) → `anchored` → al soltar (d > `releaseT`) → `archCapture`.
- **Control de sensibilidad** (slider Baja↔Alta, `getSens/setSens`, clave
  `av_arch_sens`, 0..1). En `archStep` los umbrales se derivan de `s`:
  `anchorT=0.90+0.25*s`, `releaseT=anchorT+(0.30-0.12*s)`, `resetT=releaseT+0.2`,
  `sustain=0.50-0.30*s`. Más sensibilidad = detecta disparos más fácil. **Si el
  usuario dice que cuenta tiros de más o de menos, ajusta estos valores.**
- Tras cada disparo se pide el **puntaje**; con varios tiros se muestra "último vs
  media" y, con ≥8, "lo que sube tu puntaje" (correlaciones).

## 7. Cómo republicar / hospedar tras un cambio

- **Artefacto claude.ai:** generar `index.html` con el modelo incrustado
  (reemplazar `__POSE_MODEL_B64__` por `base64(pose_lite.task)`) y publicar los 5
  archivos (index + manifest + 3 iconos) al slug `e1889ede-0cf1-4f94-8eaa-7c21e0f0a86d`
  con `publish_files` (base_version = la versión viva). El index incrustado pesa ~7,4 MB (límite 16 MB).
- **GitHub Pages:** subir `index.html` + `manifest.json` + los 3 iconos al repo
  (público) y Settings → Pages → branch `main` / `/(root)`. URL:
  `https://maguib12.github.io/Arqueria-Vision/`. PWA instalable desde Chrome.

## 8. Limitaciones honestas (no presumir de más)

- Arquería: biomecánica **2D** de técnica, no mide el puntaje en la diana; las
  características son aproximadas pero **consistentes** (sirven para detectar cambios
  del propio arquero vs su media). Mejor de perfil y con trípode.
- Peso muerto: el juicio de espalda es aproximación 2D (el repo original usa un LLM).
- Escalada 3D: sin LiDAR en web → es el mismo análisis 2D de movimiento.
- Carrera: 2D, solo cadencia/apoyos/rodilla; sin tipo de pisada.
- Dentro del artefacto de claude.ai la **cámara en vivo no funciona** (sandbox); usar
  hosting (GitHub Pages) o localhost.

## 9. Privacidad

Todo corre en el dispositivo. El perfil del arquero (tiros, puntajes, aprendizaje)
se guarda **solo en localStorage del navegador del usuario**; nada se sube. El código
es público si se hospeda en GitHub Pages, pero los datos no.

## 10. Cambios v2 (2026-12-17) — hechos y validados

- **`sw.js` (Service Worker):** registrado desde `index.html`. App shell *network-first*,
  modelo+WASM (jsdelivr/storage.googleapis) *cache-first*. Corrige "no carga el modelo"
  en el celular y da offline tras la 1ª carga. No corre en el sandbox de claude.ai (normal).
- **Fix de timestamps:** `mpTs(sec)` = contador monotónico GLOBAL para `detectForVideo`
  (el landmarker es único y recuerda el último ts entre cámara→video). Resolvió el error
  "Packet timestamp mismatch".
- **Precisión/estabilidad:** filtro **One-Euro** (`makeOneEuro`, `smoothPose`,
  `resetPoseSmoother`) aplicado a los landmarks en vivo (cámara). Ajustar `minCutoff`/`beta`
  en `makeOneEuro` si hay mucho lag o temblor.
- **Dedos:** `drawArchOverlay` ahora dibuja índice/pulgar/meñique de la mano de arco
  (tono magenta claro) y del disparador (azul claro), ambas modalidades.
- **Múltiples arqueros ("Mis arqueros", `#arqueros`):** `athAll/athCreate/athUpdate/
  athDelete/athSetActive/athActive`; lista en `av_athletes`, activo en `av_active_athlete`.
  **Datos separados por arquero:** `archKey(bow)` = `av_arch_<athleteId>_<bow>`.
  `migrateProfiles()` mueve datos antiguos globales a un perfil "Mi perfil" (se ejecuta en `route()`).
- **Sesiones + evolución:** cada tiro guarda `session`. `sessionStats(shots)` agrupa por sesión;
  `renderArchResults` muestra "Evolución por sesiones" (media y consistencia/desviación por sesión,
  tendencia ↑/→/↓) cuando hay ≥2 sesiones.

### Pendiente (fases siguientes, documentadas, NO implementadas)
Del plan profesional del usuario (pasted spec): IndexedDB/Dexie (migrar de localStorage),
detección del arco/cuerda/visor/clicker con **grounded-sam-2** y pose con **ViTPose/RTMPose/MMPose**
(requieren servidor o ONNX/WebGPU pesado — NO corren bien en el teléfono; el repo original
usaba el gateway de VLM Run para eso), modelos temporales (Bi-GRU/TCN/Transformers) y **DTW**
para fases y secuencia, biblioteca de arqueros profesionales (dataset AAV / método SEMA,
mdpi 17/5/511), informes PDF/CSV, campos extra del perfil (foto, categoría, apertura, equipo).
Al tocar estos temas: implementar y validar la alternativa antes de migrar; no romper lo que ya funciona.
