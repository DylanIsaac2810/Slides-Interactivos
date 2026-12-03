# Lista de despliegue seguro

Marca cada punto cuando esté hecho. Lo que depende del servidor o de otros servicios no puede resolverse desde el código.

## Dominios y certificados
- [ ] Dos dominios: `editor.TU-DOMINIO` (solo docentes) e `interactivos.TU-DOMINIO` (publicados). Usa `.htaccess` + `preview/.htaccess` en el primero y `servidor/interactivos.htaccess` en el segundo (o los `.conf` de Nginx).
- [ ] Certificado TLS válido y renovación automática (Let's Encrypt o institucional).
- [ ] HTTPS forzado y HSTS activos; después de probar, valorar `preload`.
- [ ] En `interactivos`, `frame-ancestors` apunta solo al dominio de Moodle.
- [ ] DNSSEC activado y bloqueo de transferencia del dominio en el registrador.

## Cuentas y acceso
- [ ] Verificación en dos pasos en hosting, repositorio, DNS/registrador y correo de seguridad.
- [ ] Acceso al editor limitado a docentes (SSO institucional o autenticación básica del `.htaccess`).
- [ ] Contraseñas y llaves fuera del repositorio (`.gitignore`); nada de secretos en el código.
- [ ] CI/CD con permisos mínimos (ya configurado en `.github/workflows/seguridad.yml`).

## Servidor
- [ ] Sistema operativo y servidor web con actualizaciones de seguridad automáticas.
- [ ] `ServerTokens Prod` y `TraceEnable off` (Apache, en la configuración global) o `server_tokens off` (Nginx).
- [ ] Listado de directorios apagado y `.git`, `.env`, respaldos y `*.md` sin publicar (ya en los archivos de configuración; verifica con una petición real).
- [ ] CDN o WAF delante del sitio (protección DDoS, reglas OWASP) y limitación de peticiones (`servidor/nginx-editor.conf` trae un ejemplo).
- [ ] Copia local de pdf.js 4.2.67 o posterior en `vendor/pdfjs/` (ver `vendor/pdfjs/LEEME.txt`). La CSP ya no permite cargar nada desde CDN externos.

## Monitoreo y continuidad
- [ ] Registros de acceso y de errores guardados (mínimo 90 días) y revisados.
- [ ] Alertas por caída del sitio y por cambios inesperados en archivos (servicio de monitoreo o `auditd`/FIM).
- [ ] Respaldo automático del código y del sitio, con prueba de restauración cada trimestre.
- [ ] Revisión de dependencias: Dependabot y CodeQL (ya en `.github/`).
- [ ] Prueba de seguridad (pentest) antes de abrir al público y al menos una vez al año.

## Verificación rápida tras publicar
- `curl -I https://editor.TU-DOMINIO/` → debe mostrar CSP, HSTS, nosniff, Referrer-Policy.
- `curl -I https://editor.TU-DOMINIO/.git/config` → debe dar 403 o 404.
- Probar en https://securityheaders.com y https://observatory.mozilla.org.
