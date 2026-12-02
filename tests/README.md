# Pruebas del Sprint 3

## Requisitos

- PHP 8 con `pdo_mysql` y `mbstring` (`php -m`). Si mbstring está instalado pero deshabilitado, se puede usar `php -d extension=mbstring` para esta ejecución.
- MySQL 8 y una base **desechable** con `database/NETX_DB.sql` y `backend/scripts/seed_users.php` cargados. Importar el SQL con `mysql --default-character-set=utf8mb4` para conservar los estados con acentos.
- `.env` local apuntando a esa base; no usar datos reales. El seed crea o actualiza usuarios de prueba.
- Node.js y Chrome/Chromium. Instalar la dependencia de pruebas: `npm install --no-save --package-lock=false playwright-core@1.56.1`.

Arrancar desde la raíz del repositorio:

```powershell
php -d extension=mbstring -S 127.0.0.1:8000 router.php
```

En otra terminal PowerShell:

```powershell
$env:NETX_E2E_BASE_URL = 'http://127.0.0.1:8000'
$env:NETX_E2E_EMAIL = 'admin@netx.com'
$env:NETX_E2E_PASSWORD = '<contraseña del seed de tu BD de pruebas>'
$env:NETX_E2E_DISPOSABLE = '1'
$env:NETX_E2E_CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
node tests/referidos.e2e.cjs
```

La prueba agrega registros con nombres únicos; no borra ni reinicia bases. Ejecutarla exclusivamente contra una base desechable. Si no se especifica `NETX_E2E_CHROME`, Playwright debe tener un Chromium instalado. `NETX_E2E_SCREENSHOTS` permite guardar una captura en un directorio existente.

## Cobertura

- CP-12: alta desde el formulario real, HTTP 201, estado inicial Referido y recuperación por GET al recargar; permite correo sin teléfono.
- CP-13: HTTP 409 real, mensaje del backend dentro del formulario, datos conservados y ausencia de inserciones duplicadas; nombre O empresa, los cinco estados activos y otro receptor.
- Validación de espacios y contacto obligatorio, datos escapados sin ejecución de HTML.
- Casos con respuestas **simuladas**, separados de la aceptación MySQL: recuperación después de HTTP 500, validación HTTP 422 por campo, bloqueo de doble envío, lista sin receptores y redirección por HTTP 401.

Estas pruebas técnicas no sustituyen la aprobación del Product Owner.

## Diseño Océano e interacciones

Con las mismas variables y una BD desechable con el seed de tres usuarios:

```powershell
node tests/diseno-oceano.e2e.cjs
```

Comprueba búsqueda sin acentos, filtros combinados y por usuario, detalle con enlaces de contacto, progreso del formulario, cuota semanal, tema persistente, navegación móvil y movimiento reducido. Compara los colores rojo/verde/amarillo antes y después de activar la hoja nueva: deben ser idénticos. Crea ejemplos ficticios con identificadores únicos. Las capturas sustituyen únicamente la respuesta GET del navegador de pruebas para mostrar esos ejemplos sin los sufijos técnicos; no modifican los registros de la página normal ni representan clientes reales.
