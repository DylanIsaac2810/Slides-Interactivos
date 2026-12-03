# Política de seguridad

## Cómo reportar una vulnerabilidad
Escribe a **seguridad@TU-DOMINIO** (completa este dato y `.well-known/security.txt`) con una descripción, pasos para reproducirla y, si puedes, un archivo de ejemplo. Responderemos en un máximo de 5 días hábiles. Por favor no publiques el problema hasta que esté corregido.

## Qué protege el proyecto
- **Código:** la herramienta no permite enlaces ni redirecciones a páginas externas (no hay acción de enlace, ni `window.open`, ni enlaces en los textos); los ids y datos de un `.itv.json` se validan y limitan; las imágenes se comprueban por su firma real (PNG, JPG, GIF, WebP; sin SVG); límites de tamaño, páginas y cantidad de elementos; pdf.js sin `eval` ni XFA; vista previa aislada con `sandbox`.
- **Navegador:** CSP, `Referrer-Policy`, `Permissions-Policy`, `nosniff`, HSTS, COOP/CORP (cabeceras en `.htaccess` y `servidor/*.conf`).
- **Operación:** ver `docs/DESPLIEGUE-SEGURO.md` y `docs/PLAN-RESPUESTA-INCIDENTES.md`.

## Antes de publicar
1. Ejecuta `node scripts/verificar-seguridad.js`.
2. Completa los marcadores `TU-DOMINIO` / `TU-MOODLE`.
3. Sigue la lista de `docs/DESPLIEGUE-SEGURO.md`.
