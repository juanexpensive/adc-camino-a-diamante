# Contexto del proyecto

Documento de referencia para cualquier persona o agente que continúe el proyecto. Explica qué se hizo, por qué y qué queda pendiente.

## 1. Objetivo

Herramienta de consulta para jugar **ADC en League of Legends** y subir de Platino/Esmeralda a **Diamante**. Se usa en una segunda pantalla durante la clasificatoria y después de la partida. Estilo: blanco y negro, minimalista, con modo oscuro; sin backend; publicada en GitHub Pages.

URL: https://juanexpensive.github.io/adc-camino-a-diamante/

## 2. Perfil del jugador

- Nivel actual: Oro-Platino-Esmeralda. Pico en Esmeralda II hace unos 2-3 años. Mucho tiempo sin jugar.
- Problemas que describe:
  - Buen KDA pero poco daño: se mete poco en las peleas, llega tarde o tiene miedo.
  - Incomodidad en fase de líneas; pierde matchups que debería ganar.
  - Copia la build de OP.GG sin entender por qué.
- Diagnóstico de partida (sin analizar su historial ni VOD): **exceso de respeto al enemigo y falta de iniciativa**. Un buen ADC no es el que no muere, sino el que hace mucho daño sin morir innecesariamente.
- Lo que quiere: una forma consistente y estable de jugar, con un plan por campeón (voy ganando / igualado / perdiendo), reglas de oro, mentalidad, cómo afrontar composiciones (asesinos, tanques, poke) y recomendaciones de dúo.

## 3. Historia de versiones

| Versión | Qué era | Dónde está |
| --- | --- | --- |
| Conversación original | Guía de texto de ~9.000 palabras (30 secciones) con los tres campeones y todas las ideas | `archive/guia-original-conversacion.txt` |
| v0 · prototipo | HTML interactivo de 61 KB, "Road to Diamond" | `archive/v0-prototipo.html` |
| v1 · completa | 8 secciones (selector, campeón, línea, itemización, mid game, teamfights, entrenamiento, reglas). Retratos en base64 (345 KB) | `archive/v1-completa.html` (commit `5ef80aa`) |
| v3 · draft | Reescritura en torno a un formulario de 9 desplegables con la composición. Perdió el entrenamiento, el selector, el simulador de ascenso, el semáforo y la checklist | `archive/v3-final-draft.html` (commit `11ccf61`) |
| **v4 · actual** | Rehacer limpio: arquitectura en ficheros, diseño B/N, contenido podado y revisado | raíz del repo |

Los HTML archivados tienen las imágenes base64 sustituidas por `DATA_URI_REMOVED` para que sean legibles. El historial completo sigue en git.

### Por qué no gustó la v3

- Demasiada información que no sirve para decidir durante la partida.
- Obligaba a rellenar 9 desplegables antes de ver algo útil.
- Un solo `index.html` de 320 KB: el 90 % eran 3 imágenes en base64.
- Diseño dorado sobre gris, poco visual y lejos del B/N pedido.

## 4. Decisiones de la v4

### Poda de contenido

Criterio: solo está en la interfaz principal lo que ayuda a **decidir durante la partida o justo después**.

- Se queda: selector de campeón, plan por estado, matriz del 2v2, ciclo de mapa, semáforo de amenazas, asistente de compras, 20 reglas, checklist.
- Pasa a "Entrenar" (fuera de partida): CS/min, simulador de LP, plan de 60 partidas, revisión de partidas, tipos de muerte, mentalidad, recursos.
- Se elimina: prosa larga, el formulario de 9 selecciones (sustituido por 2 preguntas: composición rival y support), tablas duplicadas, retratos.

### Arquitectura

HTML + CSS + JS sin build ni dependencias. Los datos van en `data/data.js` como script clásico (`window.ADC`), **no** como JSON con `fetch` ni módulos ES: así la web también funciona abriendo `index.html` con doble clic (`file://`) y en GitHub Pages.

```
index.html      estructura de las 7 vistas
css/styles.css  tema B/N (variables CSS, modo oscuro/claro)
js/app.js       router por hash, estado en localStorage, render
data/data.js    campeones, matriz 2v2, objetos, reglas, checklist, plan
archive/        versiones anteriores
docs/           este documento
```

Estado persistente (`localStorage`, prefijo `adc:`): campeón, estado de partida, selector, tipo de línea, checklist, tema, vista.

### Diseño

- B/N con dos temas (oscuro por defecto o según el sistema; botón ◐).
- El semáforo usa formas (círculo lleno, mitad, vacío) en lugar de colores.
- Cabecera fija con campeón y estado siempre visibles: el plan cambia al instante en cualquier pestaña.
- Atajos de teclado `1`-`7` para cambiar de vista.

## 5. Análisis de los campeones (8 dic 2026, parche 26.23)

Fuentes: Skill-Capped, Lolalytics vía unplayed.gg, Lexu (Emerald y Diamond), previews de 26.24. Las fuentes difieren hasta ~1,5 puntos en un mismo campeón; no se deben mezclar en una misma comparación.

| Campeón | Emerald+ WR | Tier | Diamond | Notas |
| --- | --- | --- | --- | --- |
| Jinx | 51,1-52,8 % | S | 51,0 % (S+) | "El pick fuerte más seguro": farmear, pegar a la frontline, encadenar resets. Sin cambios en 26.24 |
| Xayah | 51,6-53,2 % | S / S+ | 52,0 % (S+) | Nerf en 26.24: crecimiento de AD base 3,5 → 3 (preview). Sigue fuerte |
| Miss Fortune | 51,1-51,5 % | S | 50,2 % (A) | Lane bully; sin cambios en 26.24 |
| Ashe | 50,1 % | B-A | 49,7 % (B) | La más débil del trío original |
| Jhin | 50,4-51,8 % | A-S | 50,7 % (S) | Mejor pick a ciegas según unplayed.gg |
| Kai'Sa | 49,6-51,5 % | A-D | 49,7 % | Más jugada; nerf en 26.24 |
| Caitlyn, Ezreal | 47-48 % | D | 47-48 % | Evitar |

### Decisión: Jinx + Miss Fortune + Xayah + Ashe (Jhin queda fuera)

- **Jinx (45 %)** se mantiene: está en S, es la opción más segura y obliga a trabajar posicionamiento y kiting.
- **Xayah (15 %)** se mantiene: top winrate tanto en Emerald como en Diamond, y cubre el hueco contra dive/asesinos. El nerf de 26.24 es pequeño.
- **Miss Fortune (20 %)** entra por el patrón básico → Q → básico, que enseña a castigar y retirarse (el problema del jugador), y tiene tier S.
- **Ashe (20 %)** se mantiene por petición del jugador, como pick de utilidad y control. Es la más débil estadísticamente (B, 50,1 % Emerald+, 49,7 % Diamond) y exige acertar la R, así que el selector la sube solo con supports de engage, peel o poke y le resta contra dive. Build y runas de Skill-Capped 26.23.
- **Jhin** (mejor pick a ciegas según unplayed.gg, 50,4-51,8 %) se descartó por decisión del jugador y por su cadencia de disparo, que no trabaja el daño sostenido ni el kiting.
- Riesgo de MF según Skill-Capped: matchups difíciles contra Zeri (47,6 %), Twitch y Smolder. Se indica en la ficha del campeón.

## 6. Correcciones de contenido respecto a la v1/v3

- Se eliminó la afirmación "Limpiar no elimina supresiones, Fajín de mercurio sí": las páginas de lockit.gg (26.23) describen Quicksilver Sash y Mercurial Scimitar como "elimina todo el CC excepto lo que te lanza por los aires", sin distinguir supresiones. Ahora el texto dice eso y remite a la wiki para un CC concreto.
- Se añadió Miss Fortune junto a Jinx, Xayah y Ashe en el selector, las composiciones, el plan de 60 partidas y las reglas.
- Se actualizaron costes y estadísticas de objetos con lockit.gg (26.23). **Conflicto resuelto**: Infinity Edge cuesta 3.500 g con 75 AD y 30 % de daño crítico en 26.23 (el artículo de dodge.gg de marzo daba 3.400 g / 70 AD; está desactualizado).
- Builds actualizadas a Skill-Capped 26.23: Hexoptics C44, Essence Reaver, Navori de 4.º en Xayah, The Collector en MF, etc.

## 7. Pendiente y límites

- 26.24 sale el 9 de dic 2026: revisar notas oficiales (la preview solo cambia a Xayah, Kai'Sa y Vayne entre los ADC, y Iceborn Gauntlet entre los objetos).
- Los nombres en español de objetos nuevos (Hexoptics C44, Essence Reaver...) no están verificados; se muestran en inglés. Los de objetos clásicos están en español.
- No confirmado: cooldown de Ángel de la guarda, daño de Terminus, y si la misión de rol de botlane de la 26.1 sigue vigente (no la menciona la 26.23).
- Soportes recomendados por campeón: heurística por sinergia de habilidades, no estadística del parche (Skill-Capped aún recogía datos de dúos).
- Las cifras de CS y de ascenso son objetivos de entrenamiento, no requisitos oficiales.
- No se analizó el historial del jugador ni VODs: el diagnóstico es provisional.
- Ideas futuras: modo compacto para segunda pantalla, matchups específicos de botlane (4 campeones), datos por parche en JSON versionado.
