# Staging privado en Netlify
Preparación local únicamente. No se ha creado ni publicado un sitio remoto.

1. Con autorización, preparar un proyecto independiente del dominio y repositorio de producción. Mantener el despliegue automático desactivado durante la preparación.
2. Antes de compartir archivos habilitar la protección de visitantes en los controles de acceso del proyecto para todos los despliegues, incluidas las vistas previas. Usar contraseña compartida o acceso de equipo según el plan. Si no está disponible, mantener la demo local hasta disponer de una barrera autenticada. Comprobar en una ventana privada que la URL y los recursos directos piden acceso.
3. Configurar SITE_URL con el origen privado y NEXT_PUBLIC_REVIEW=true. Usar netlify.toml con Node 24 y el adaptador de Next de Netlify. Mantener desactivada la detección de formularios. No configurar DNS ni servicios de correo.
4. Verificar noindex en HTML y X-Robots-Tag en respuestas. Estos controles no restringen la lectura. Repetir pruebas de rutas, privacidad, dispositivos y rendimiento sobre el despliegue autorizado.

Para una futura producción, NEXT_PUBLIC_REVIEW=false solo oculta el panel tras recompilar. La indexación sigue bloqueada en layout, next.config.mjs y netlify.toml. Revisar por separado textos, derechos, autenticación, consentimiento, tratamiento de datos, formularios y estrategia de redirecciones antes de cualquier cambio.
