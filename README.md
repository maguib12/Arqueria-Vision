# ArqueryVision 🎯

App web de **análisis de técnica por visión artificial**, en el dispositivo (sin
servidor). Pensada para **arquería de competencia (recurvo y compuesto)** con
análisis disparo a disparo y aprendizaje adaptativo, más análisis de ejercicios.

## Qué hace

- **Arquería (recurvo / compuesto):** con la cámara analiza cada disparo, te pide el
  puntaje y **aprende tu técnica**: compara tu último tiro contra tu media y te dice
  qué cambió (mano de cuerda, encare, ojos/peep, brazo de arco, empuñadura) y qué
  sube tu puntaje. Sensibilidad de detección ajustable.
- **Ejercicios:** flexiones, dominadas, peso muerto, carrera y escalada
  (conteo, tiempos, ángulos, cadencia).

Todo corre con **MediaPipe Pose** en tu navegador. **Tus datos quedan solo en tu
dispositivo** (localStorage); nada se sube.

## Cómo usarla

- **En el celular:** abre la web en Chrome y usa *Entrenar con cámara* (ponte de
  perfil, trípode). Puedes instalarla como app (menú → *Instalar app*).
- **En un PC:** sirve la carpeta y abre `http://localhost:8765`
  (`python -m http.server 8765`). La cámara funciona en `localhost`.

> Nota: para hospedar en GitHub Pages gratis, el repositorio debe ser **público**
> (tus datos siguen siendo privados porque viven en tu dispositivo).

Documentación técnica para desarrollo: ver [`CLAUDE.md`](CLAUDE.md).

Basado en la metodología de [vision-demos](https://github.com/jeremyipark/vision-demos) · Licencia Apache-2.0.
