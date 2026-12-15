# Arquitectura
Next App Router. El layout mantiene cabecera, efectos y pie. La ruta opcional de app resuelve el slug contra all, genera metadatos y rutas estáticas y devuelve notFound para el resto. app/data.ts contiene Entry y las colecciones. app/sources.json conserva el orden del rastreo. No reordenar sin actualizar los índices.

app/ui.tsx reúne las islas interactivas y Effects, con limpieza de ScrollTrigger al navegar. Tailwind y app/style.css componen la presentación. Para incorporar un CMS, resolver los registros a Entry durante el build, validar slugs únicos y relaciones por identificadores persistentes, migrar las imágenes con texto alternativo y regenerar al publicar.

El formulario no tiene endpoint, campos con nombre serializable ni persistencia. La cabecera form-action bloquea envíos nativos. No hay analítica.
## 3.0
app/features.tsx contiene los componentes de las siete secciones editoriales, con estilos en app/features.css. Las páginas de detalle mantienen la plantilla original. En Netlify se utiliza URL como origen de los metadatos cuando SITE_URL no está configurado.
