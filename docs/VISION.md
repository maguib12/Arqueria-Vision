# Visión artificial y biomecánica — arquitectura y qué falta (Fases 5-6)

Este documento describe la **estructura técnica** dejada en la app para evolucionar
la visión artificial sin romper lo que ya funciona, y **qué falta** para activar
cada pieza. No contiene benchmarks: deben medirse en dispositivo real.

> Principio: MediaPipe Pose Landmarker (lite) se **conserva** como motor por
> defecto y alternativa ligera. Ningún modelo nuevo se activa solo por ser más
> moderno; hay que compararlo con el actual (precisión y FPS) antes de migrar.

## 1. Componentes de la arquitectura (ya en el código)

En `index.html`, sección «VISIÓN ARTIFICIAL»:

- `visionCaps()` — detecta capacidades del dispositivo: WebGPU, WebGL, WebAssembly,
  WASM SIMD, núcleos de CPU y memoria. Se muestran en la pantalla `#vision`.
- `VISION` — registro de motores de pose. Hoy solo `mediapipe-lite` está **activo**;
  el resto (`mediapipe-full`, `movenet`, `rtmpose`, `vitpose`, `wholebody`) quedan
  **declarados** con su backend previsto y estado (`planeado` / `investigación`).
  `VISION.recordInfer(ms)` mide el FPS real de inferencia (se alimenta desde
  `processMedia`).
- `bowDetector` — interfaz para la **detección de componentes del arco** (arco,
  cuerda, flecha, visor, clicker, disparador, manos, referencias de anclaje).
  Por defecto `available=false` y `detect()` devuelve `null`.
- `recognizePhases(sig, {bow,fps})` — **reconocedor de fases** del tiro. Hoy es una
  **línea base heurística** sobre la señal de cercanía mano-cara; devuelve
  `[{phase, from, to}]`. Un modelo temporal puede sustituirla con la misma firma.

Pantalla `#vision` (tarjeta «Visión artificial» en inicio): muestra motor actual,
FPS, capacidades, motores candidatos, estado de la detección del arco y una
demostración del reconocedor de fases.

## 2. Motores de pose adicionales — qué falta

Candidatos a evaluar frente a MediaPipe: **MoveNet**, **RTMPose**, **ViTPose**,
**WholeBody (133 kp)**, MediaPipe full/heavy.

Ruta de integración (sin servidor, en el dispositivo):

1. Exportar el modelo a **ONNX** (o TF.js para MoveNet).
2. Cargarlo con **ONNX Runtime Web**, backend **WebGPU** si está disponible y
   **WASM (SIMD)** como respaldo (ver `visionCaps()`).
3. Implementar un adaptador que devuelva keypoints en el mismo formato que usa la
   app (índices estilo BlazePose de 33 puntos, o un mapeo si el modelo usa COCO-17
   / WholeBody-133) y registrarlo como nuevo motor en `VISION.engines`.
4. Añadir un selector de motor y, por defecto, elegir según `visionCaps()`.

Qué falta: los archivos de modelo (.onnx), el adaptador de keypoints, y el
empaquetado/caché de esos binarios (no se sirven por CDN para no romper el modo
sin conexión).

## 3. Detección de componentes del arco (YOLO) — qué falta

Los modelos de pose **no** detectan el equipo. Hace falta un detector de objetos
propio:

- Un dataset anotado (arco, cuerda, flecha, visor, clicker, disparador) desde la
  vista de perfil habitual de entrenamiento.
- Entrenar/afinar un **YOLO** (p. ej. YOLOv8/n) y exportarlo a **ONNX**.
- Implementar `bowDetector.detect(frame)` con ONNX Runtime Web y fusionar sus
  cajas con los keypoints de pose para medir, p. ej., alineación cuerda-visor o
  estado del clicker.

Qué falta: dataset etiquetado, pesos entrenados y la inferencia ONNX en el cliente.

## 4. Reconocimiento temporal de fases — qué falta

La línea base heurística (`recognizePhases`) ya segmenta: preparación, apertura,
anclaje/expansión (o apuntado en compuesto), suelta y follow-through.

Para un modelo aprendido (**Bi-GRU**, **TCN** o **Transformer**):

- Secuencias por tiro etiquetadas por fase (entidad `PoseSequences` prevista en el
  modelo de datos; hoy se guardan características agregadas por tiro, no la
  secuencia cuadro a cuadro: habría que capturarla y almacenarla de forma
  compacta).
- Entrenar el modelo y exportarlo a ONNX; sustituir `recognizePhases` respetando
  la firma.

Qué falta: captura/almacenamiento de secuencias por cuadro, datos etiquetados y el
modelo entrenado.

## 5. Protocolo de evaluación (para no inventar benchmarks)

Antes de activar cualquier modelo nuevo, medir **en el dispositivo objetivo**:

- **Precisión**: error de keypoints sobre un conjunto de cuadros etiquetados
  (p. ej. PCK / MPJPE), comparado con MediaPipe sobre los mismos cuadros.
- **Rendimiento**: FPS de inferencia real (`VISION.recordInfer`) y latencia por
  cuadro, en gama baja y alta.
- **Estabilidad**: jitter de los keypoints entre cuadros en reposo.

Solo migrar si el candidato mejora de forma clara sin degradar el FPS en móvil.

## 6. Datos y licencias

- Trabajo de referencia: *A Modular Approach to Automated Archery Coaching…*
  (MDPI, Information 2024) — dataset **AAV** y metodología **SEMA**. Revisar su
  **licencia y disponibilidad** antes de reutilizar dato o método.
- Los videos de arqueros profesionales requieren **autorización**; no se asumen
  como patrones universales (ver biblioteca profesional en la app).

## 7. Resumen de estado

| Pieza | Estado | Qué falta |
|---|---|---|
| Capacidades del dispositivo | ✅ implementado | — |
| Registro de motores | ✅ estructura | adaptadores + binarios ONNX |
| FPS de inferencia | ✅ implementado | — |
| Detección del arco (YOLO) | 🧩 interfaz | dataset + pesos + ONNX en cliente |
| Reconocimiento de fases | ✅ heurística | datos etiquetados + modelo temporal |
| Evaluación | ✅ protocolo | ejecutar en dispositivos reales |
