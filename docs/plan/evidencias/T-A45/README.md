# T-A45 · El recorrido y React Bits

15 de diciembre de 2026 · [Comparar antes y después](./comparar.html) · [Mediciones y enlaces de estado](./muestras.json)

**El mayor cambio está al salir de AGNT.** El archivo presentaba dos proyectos con tarjetas, texto recortado y etiquetas técnicas. Para descubrir los otros tres había que expandir la página. Ahora se pueden comparar cinco productos en el mismo espacio, leer qué resuelve cada uno y abrir su ficha. En 390 × 844, el bloque pasó de 1.463 a 893 px de altura antes de cualquier interacción, un 39 % menos. En 1440 × 900 pasó de 1.133 a 903 px.

**El segundo cambio es la orientación.** La home original medía 40.028 px en escritorio y 38.152 px en móvil. El recorrido sigue siendo largo por diseño. El índice permite elegir una escena en dos acciones. La lista de proyectos sigue ofreciendo los doce casos sin recorrer los mundos.

## Recorrido observado y decisiones

Se contrastó la versión de partida `a7ff3e2` con el build local. Se siguió el orden que realmente montan `src/pages/index.astro` y el registro. Hay diez capítulos, cinco escenas activas, cinco proyectos de archivo y dos casos adicionales en la lista. El plan histórico también menciona viñetas de Starbene y Cielo y Mar. En el código actual ambos están en el archivo. App Etiquetas y Web Landing siguen disponibles en Proyectos. No se alteraron los niveles ni se dieron por terminadas tareas anteriores del tablero.

| Tramo | Hallazgo | Intervención y criterio |
| --- | --- | --- |
| Cabecera e índice | El índice existía sin montar. Al compactarse la barra solo quedaban las acciones de lista y contacto. | **Line Sidebar** con posición actual, marcadores de color y línea que se extiende por proximidad. En móvil, icono de lista ramificada. La hoja conserva foco, Escape y enlaces. Salta directamente al destino para evitar cargar escenas intermedias. |
| Portada | El nombre aparecía dos veces, el retrato rozaba el nombre en móvil y cinco chips repetían la oferta. La acción parecía una línea decorativa. | Presentación breve con oficio, arco graduado alrededor del retrato, acción clara hacia el manifiesto y **Gradient Text** sobre el titular completo. Se conservaron el texto principal, el retrato triangular y su magnetismo. El titular permanece en HTML desde el primer render. |
| Cómo pienso | Las tres frases ya tienen una entrada por palabras que se deshace al retroceder. | Conservar el SplitText de GSAP y el recorrido pausado. Duplicar el efecto con Scroll Reveal, Blur Text o True Focus dificultaría leer las tres ideas a la vez. El contador da contexto. |
| Vibo | La cámara y los datos del golpe concentran la atención. El nombre y el botón ocupaban dos filas en móvil. | Se reúne el acceso en una fila. Las detecciones, los planos y la temporización se conservan. En la ficha se puede consultar por qué se priorizaron cobertura y golpes. |
| Pirp | Al 30 % las noticias pasan por detrás del título y al 70 % la interfaz del teléfono compite con el subtítulo. | Degradado local detrás de la lectura y título más alto en móvil. Se mantiene el área que permite tocar y clasificar noticias. La ficha separa diagnóstico y estrategia. La simulación de escena no constituye evidencia de impacto del producto. |
| Naturalis | La protección del texto también ocultaba «Naturalis» y «Ver proyecto». Al final dos métricas se perdían sobre el piso. | Se liberó el contexto de apilado de main. La leyenda queda por encima del velo de la escena y debajo de la cabecera. Las cifras móviles reciben una base clara. Se mantienen la pausa, el sonido opcional y los datos originales. |
| Banner 2.0 | Los clips ya se mueven. El tamaño del despliegue quedaba oculto en el contenido. | Conservar una sola composición. La ficha distingue +800 equipos en Banner 2.0 de ≈10.000 activos en Banner Director. No animar ambas cifras como si fueran la misma población. |
| AGNT | La pizarra, los traspasos y las interfaces ya guían la mirada. | Compactar el acceso a la ficha en móvil y dejar el centro libre. Conservar el ritmo del grafo y el cambio de plano. |
| Archivo | Un visitante podía irse sin ver Forme, Venta Duplex y Arcor demo. | **Accordion Gallery** con capturas reales, expansión, desplazamiento suave y rótulos persistentes. En escritorio, pasar el puntero o usar flechas. En táctil, elegir un panel y tocar «Ver proyecto». En teclado, Intro abre el panel seleccionado. |
| Lista y ficha | La lista es útil para ir directo a un proyecto. La ficha relegaba la posición de la captura al extremo de una tira y omitía las decisiones documentadas. | Mantener la lista y usar **Carousel** en ambas entradas a la ficha. Miniaturas, flechas, Inicio, Fin, arrastre horizontal, posición anunciada y desplazamiento vertical libre. Después del problema se despliegan los motivos y se destacan resultados en los cuatro casos con esos campos. Los demás conservan su descripción. Las tecnologías cierran la lectura. |
| Quién soy | El hilo brillante cruzaba el cuerpo de un párrafo largo. | Título a la izquierda y relato en dos párrafos a la derecha. En teléfono se apilan. El acento cálido retoma el color del hilo. Los perfiles sociales quedan junto a la presentación personal. |
| Contacto y pie | El cierre repetía rótulos y enlaces, y la dirección carecía de protagonismo. La acción de copiar anunciaba éxito antes de recibir confirmación. | **Gradient Text** retoma la apertura. La dirección abre el correo, el botón confirma la copia o indica cómo hacerla manualmente. «Volver al inicio» completa el ciclo. El diálogo rápido mantiene las redes. |

## Selección del catálogo

Se leyeron las 221 descripciones de `ai-tools/mcp/ui/referencias/hibrido/componentes.js`. Se eligió por utilidad durante la visita, legibilidad, equivalencia táctil, reversibilidad, coste y compatibilidad con el único escenario WebGL. Se probaron en la home las cuatro adaptaciones seleccionadas. El resto se evaluó a partir del catálogo y, en la preselección, del código fuente.

| Familia | Cantidad | Alternativas relevantes y motivo |
| --- | ---: | --- |
| Text Animations | 33 | Gradient Text permite que toda la frase se lea al instante. Masked Heading y Particle Text disputarían el primer plano al montaje del retrato. Rotating Text escondería parte de la promesa. Count Up queda reservado para cifras cuya progresión tenga significado. |
| Animations | 39 | Magnet y Swarm Cursor duplicarían el retrato y el hilo. Gradual Blur inspiró la protección de lectura en Pirp, resuelta con color translúcido sin aplicar desenfoque por cuadro. Scroll Expand y Pixel Transition añadirían otra transición a las cámaras existentes. |
| Components | 48 | Line Sidebar admite diez destinos. Pill Nav y Dock necesitan más ancho. Accordion Gallery permite ver el conjunto donde Stack y Depth Carousel superponen piezas. Carousel da control sobre capturas que requieren tiempo de lectura. Animated List se descartó porque la lista rápida debe abrirse lista para usar. Spotlight Card, Profile Card y Magic Bento volverían a encuadrar el contenido en tarjetas. |
| Micro | 34 | Para copiar el correo alcanza con confirmación accesible. Fuse Button, Hold Button y Slide Commit encajan mejor en acciones con consecuencias. Thought Line, Call Chip y Status Mark solo tendrían sentido con estados reales del guía, fuera de esta revisión. |
| Backgrounds | 67 | Threads, Web Threads, Floating Lines, Soft Aurora y Particles son afines al concepto, pero el recorrido ya tiene una línea o un enjambre y la iluminación pertenece a cada mundo. Se preserva el fondo existente. |

### Implementación y procedencia

- [Line Sidebar](https://github.com/DavidHDev/react-bits/tree/main/src/content/Components/LineSidebar) adaptado en `JourneyIndex.tsx`. Conserva la caída suave con la distancia. CSS interpola la longitud y el estado activo viene del recorrido.
- [Accordion Gallery](https://github.com/DavidHDev/react-bits/tree/main/src/content/Components/AccordionGallery) en `AccordionGallery.tsx`. Conserva el cálculo de expansión relativa y paralaje. Las transiciones CSS reemplazan la línea temporal independiente. La isla recibe únicamente los datos de portada.
- [Carousel](https://github.com/DavidHDev/react-bits/tree/main/src/content/Components/Carousel) en `ProjectDetailBody.tsx`. Versión reducida con índice acotado y captura de puntero, sin rotación automática, física ni librería de iconos adicional.
- [Gradient Text](https://github.com/DavidHDev/react-bits/tree/main/src/content/TextAnimations/GradientText) en `gradientText.css`. Adaptación CSS de la variante lineal para Astro. El barrido responde al puntero y queda fijo con movimiento reducido. Con colores forzados se respeta el texto del sistema.

[Licencia y atribución](../../React-Bits-LICENSE.md). No se agregaron dependencias, contextos WebGL ni modelos. Se editaron los textos de presentación y contacto. Las cifras y las decisiones proceden de las colecciones del proyecto.

## Cómo verificar

Abrir [comparar.html](./comparar.html) localmente con su carpeta de capturas. Se puede alternar entre escritorio y móvil y ampliar cada imagen. En «Decisiones», la segunda captura muestra el contenido inferior de la ficha. Las partículas, clips y datos en movimiento pueden estar en fases diferentes.

Para inspeccionar el sitio, ejecutar `npm run dev` y añadir al origen local la ruta `link` de [muestras.json](./muestras.json). Por ejemplo, `/?chapter=naturalis&progress=0.50&quality=medium`. En el navegador, la acción Proyectos abre la lista y el icono de lista ramificada abre el índice. Pruebas en `tests/journey.spec.ts` y `tests/smoke.spec.ts`.

## Validación del build

Chrome 158 en Windows, mediante Playwright. Se recorrieron 24 posiciones por tamaño de pantalla, con una muestra por cada momento de las cinco escenas, más índice, lista, ficha y decisión abierta. Las 48 entradas de `muestras.json` incluyen la ruta, la captura, el nivel observado, progreso y contadores del panel de diagnóstico. Las 24 imágenes anteriores se guardan en `antes/`. El comparador muestra 14 pares por tamaño.

| Capítulo | FPS escritorio / móvil, mínimo observado | Máx. llamadas de dibujo, escritorio / móvil | Máx. triángulos, escritorio / móvil |
| --- | --- | --- | --- |
| Portada | 60,7 / 59,9 | 1 / 2 | 0 / 480 |
| Manifiesto | 59,6 / 60,4 | 1 / 2 | 0 / 480 |
| Vibo | 60,1 / 58,9 | 21 / 20 | 48.618 / 31.490 |
| Pirp | 60,4 / 60,2 | 6 / 5 | 3.264 / 1.704 |
| Naturalis | 60,3 / 59,0 | 24 / 18 | 26.223 / 14.182 |
| Banner 2.0 | 61,1 / 59,6 | 28 / 19 | 4.706 / 3.318 |
| AGNT | 60,1 / 59,5 | 33 / 34 | 28.994 / 19.826 |
| Archivo | 60,8 / 60,3 | 1 / 2 | 0 / 480 |
| Quién soy | 60,6 / 60,1 | 1 / 2 | 0 / 480 |
| Contacto | 60,6 / 61,0 | 1 / 2 | 0 / 480 |

Los FPS son estimaciones de `requestAnimationFrame` en ventanas de unos 850 ms tras estabilizar la vista. Pueden superar ligeramente los 60 por el límite temporal de la muestra. Escritorio a 1440 × 900 en `high` y móvil emulado a 390 × 844 en `medium` con CPU ×4. Se volvieron a medir Pirp, el final de Naturalis y el archivo tras los últimos ajustes. Se observaron como máximo dos escenas montadas. Al llegar a Contacto quedaron cero escenas, dos texturas y una geometría en escritorio o dos en móvil. La medición puntual no demuestra ausencia de fugas ni fluidez sostenida al desplazarse.

- **Verificación automática**. Pasaron `npm run check`, las cinco pruebas Playwright con Chrome instalado y `git diff --check`. El verificador de assets cubre ocho combinaciones. Vibo registró 106/106/88 KiB y Naturalis 290/211/195 KiB en high/medium/low. Para Banner y Pirp el verificador solo informó high, 363 y 102 KiB respectivamente. No hay dato del verificador para AGNT.
- **Interacciones**. Se comprobó el foco al saltar del índice a Naturalis, abrir y cerrar el caso, desplegar el motivo y volver al inicio. Se corrigió la llegada interrumpida a `/#archive`. Se verificaron selección por flechas, navegación de imágenes, arrastre táctil con movimiento reducido, reinicio del diálogo y confirmación de copiado. Comprobación puntual en `low` y revisión de ancho de documento a 320, 360, 375, 390, 430, 640, 768, 820, 1024 y 1440 px.
- **Límites**. El servidor local devuelve 404 para el script de analítica de Vercel, igual que en la versión inicial. Aparecen avisos de Three sobre Clock y precisión de shader, y avisos de build sobre directivas MDX y tamaño de chunks. Faltan validación de arte, teléfonos físicos, otros motores de navegador y métricas de usuarios reales. Las capturas miden la presentación y la legibilidad. Para evaluar si más visitantes abren casos o contactan harían falta datos de uso.
