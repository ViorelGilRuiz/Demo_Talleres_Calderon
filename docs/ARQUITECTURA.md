# Arquitectura
Next App Router. `app/[[...path]]/page.tsx` resuelve la dirección contra `all` y genera páginas estáticas. Las direcciones de versiones anteriores se redirigen en `next.config.mjs`.

- `app/data.ts`: contacto, páginas, servicios, trabajos y clientes.
- `app/ui.tsx`: cabecera, portada, logotipos, galería, visor de servicios y formulario.
- `app/pasos.ts`: textos de cada paso de los modelos 3D.
- `app/modelos.ts`: geometría y animación de los modelos, con Three.js. Cada pieza indica en qué paso entra (`at`) y desde dónde.
- `app/modelo.tsx`: visor. Three.js se descarga al acercarse a un modelo. Sin WebGL queda la imagen fija de `public/modelos`.
- `tools/render-modelos.mjs`: genera esas imágenes fijas.

El formulario prepara un correo; no guarda ni envía datos. No hay analítica.
