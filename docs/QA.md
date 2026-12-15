# Control de calidad · 1.0.0
Windows, Node 24.19.0, instalación npm con lockfile. Compilación de producción Next 16.5.1 con webpack, TypeScript estricto y ESLint superados. Servidor local en 127.0.0.1:3410.

## Reproducción
Con el servidor activo ejecutar `npx playwright install chromium webkit`, `npm test` y luego `node tests/metrics.mjs`. Para análisis estático usar `npm run lint` y `npx tsc --noEmit`.

Dos pruebas superadas. Chromium recorrió 41 rutas a 1440 y 390 px, comprobó enlaces internos, encabezado principal, noindex, desbordamiento, errores de consola y recursos HTTP. Se probó 404, menú móvil, filtro EDAR, visor y Escape, validación y simulación con adjunto ficticio sin solicitudes durante el envío. WebKit comprobó ancho a 320 px en inicio, servicios, trabajos y presupuesto. No se ensayaron dispositivos físicos ni Safari real.

Axe WCAG 2 A/AA y 2.1 AA en siete vistas por tamaño sin violaciones detectadas tras reforzar contraste de TC. 14 capturas en screenshots con movimiento reducido. Revisión visual de portada, galería y formulario. Prueba adicional con movimiento activo en Chromium a 1280 px, cambio de diapositiva, desplazamiento a empresa y navegación a las veinte fichas. Sin errores observados.

## Lighthouse móvil
Una ejecución local de la versión final en portada. Rendimiento 97, accesibilidad 100, buenas prácticas 100, SEO 63 con indexación bloqueada intencionalmente. LCP 2,56 s frente a 3,46 s en la primera medición. CLS 0,046 y TBT 12 ms. Ver lighthouse.json. LCP aún excede 2,5 s. INP de campo sin medir. Revisar carga de JS, fuentes, ajuste entre etiquetas visibles y nombres accesibles e imágenes con material definitivo. Repetir varias veces en alojamiento real. Los resultados automáticos no acreditan conformidad integral.
## 1.1 · Azul y blanco
Compilación y dos pruebas Playwright superadas con la nueva paleta. Capturas actualizadas. Las cifras de Lighthouse anteriores corresponden a la versión 1.0.
## 1.2 · Cabecera y vídeos
Compilación, TypeScript, ESLint y las tres pruebas de Playwright superadas. Se verificó la reproducción de las dos muestras en Chromium, la pausa al cerrar y el directorio de trabajos. Las capturas videos y procesos incluyen movimiento activo. Sin nueva medición de Lighthouse.
## 2.0 · Experiencia interactiva
Build, TypeScript, ESLint y cuatro pruebas Playwright superados. Verificación adicional de reproducción en modo normal y de portada estática con movimiento reducido. Lighthouse 13.8 móvil local, una ejecución en inicio, rendimiento 97, accesibilidad 100, prácticas 100, SEO 63 con noindex. LCP 1,51 s, CLS 0,0002 y TBT 209 ms. INP de campo pendiente. El JSON corresponde a esta versión.
## 2.1
Compilación, TypeScript, lint y cuatro pruebas Playwright superados. Se dejó terminar la precarga de rutas antes de comprobar que la simulación no origina peticiones. Se verificaron reproducción, pausa, cambio de fase y mapa, y en Chromium se comprobó también la pantalla completa. Capturas portada, portada-movil y mapa. La medición Lighthouse disponible es de la versión 2.0.
## 2.2 · Composición y alineación
Compilación, TypeScript, ESLint y cinco pruebas de Playwright superados. Medición de márgenes y centrado en seis rutas a 320, 375, 430, 768, 801, 1024, 1121, 1280, 1440 y 1920 px, con verificación de una misma fila para las cifras de inicio. Se comprobaron las 41 rutas a 390 y 1440 px, el formulario sin tráfico al simular el envío y la navegación. Capturas actualizadas. Sin nueva medición de Lighthouse.
## 3.0
Compilación, TypeScript, ESLint y seis pruebas Playwright superados. Se revisaron las siete páginas en escritorio y móvil. La prueba interactiva cubre fases de calidad, selección de sector, filtro por año, catálogo, zonas del taller, acceso al mapa y control de pausa del vídeo. Se comprobó el diseño en diez anchuras. No se repitió Lighthouse para esta versión.
