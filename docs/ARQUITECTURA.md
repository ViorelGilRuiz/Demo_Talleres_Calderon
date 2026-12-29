# Arquitectura
Next App Router. `app/[[...path]]/page.tsx` resuelve la dirección contra `all` y genera páginas estáticas. Las direcciones de versiones anteriores se redirigen en `next.config.mjs`.

- `app/data.ts`: contacto, páginas, servicios, trabajos y clientes.
- `app/ui.tsx`: cabecera, portada, logotipos, galería, visor de servicios y formulario.
- `app/pasos.ts`: textos de cada paso de los modelos 3D.
- `app/3d/`: los nueve modelos, a escala real en metros.
  - `perfiles.ts`: secciones de catálogo (I, U, L, Z, tubo), chapas taladradas, tornillería, cordones de soldadura, rejillas y tubos curvados.
  - `materiales.ts`: materiales físicos con texturas generadas y sus equivalentes para la vista técnica.
  - `kit.ts`: monta un modelo pieza a pieza. Cada una indica cuándo entra (`at`), desde dónde (`from`, `over`) y cómo se separa (`boom`). Las piezas iguales se dibujan juntas.
  - `estudio.ts`: luces, sombras y suelo. En movimiento dibuja directo; al parar suma varias tomas para suavizar sombras y bordes.
  - `encuadre.ts`: distancia exacta para que el modelo quepa en cualquier pantalla.
  - `motor.ts`: tiempo, cámara, modos y dibujo bajo demanda. Quieto o fuera de pantalla no consume.
  - `puntos.ts`: explicaciones de las piezas, en el mismo orden que `tips` en cada modelo.
  - Un archivo por modelo. Son ilustrativos, sin valor de cálculo.
- `app/modelo.tsx`: visor y sus mandos. Three.js se descarga al acercarse a un modelo. Sin WebGL queda la imagen fija de `public/modelos`. `data-still="true"` indica que la imagen está terminada.
- `tools/render-modelos.mjs`: genera esas imágenes fijas y las capturas de revisión (`nombre:fase:modo:cámara`).

El formulario prepara un correo; no guarda ni envía datos. No hay analítica.
