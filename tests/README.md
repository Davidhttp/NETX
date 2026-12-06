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

Comprueba búsqueda sin acentos, filtros combinados y por usuario, detalle con enlaces de contacto, progreso del formulario, cuota semanal, tema persistente, navegación móvil y movimiento reducido. Compara los fondos rojo/verde/amarillo antes y después de activar la hoja nueva: deben ser idénticos. Los tonos del texto pueden oscurecerse para garantizar legibilidad. Crea ejemplos ficticios con identificadores únicos. Las capturas sustituyen únicamente la respuesta GET del navegador de pruebas para mostrar esos ejemplos sin los sufijos técnicos; no modifican los registros de la página normal ni representan clientes reales.

## Contraste de texto

Instalar también `axe-core@4.10.3` junto a Playwright Core para evitar que npm quite la otra dependencia: `npm install --no-save --package-lock=false playwright-core@1.56.1 axe-core@4.10.3`.

```powershell
node tests/contraste.e2e.cjs
```

Usa las variables de conexión de las pruebas anteriores. No crea registros: revisa 19 vistas y diálogos con sesión de administrador, incluidos los indicadores de asistencia y membresía. Los casos con fondo de imagen, controles nativos o superposiciones se guardan para revisión manual cuando axe no puede determinar el fondo. El resultado es una comprobación de contraste de esas vistas, no una certificación completa de accesibilidad. Si se define `NETX_E2E_SCREENSHOTS`, guarda capturas y el informe JSON.

## Operación completa y diseño Cristal

Antes de iniciar la rama nueva ejecutar `php backend/scripts/migrate.php` sobre una BD previamente inicializada. Consultar `docs/FUNCIONALIDAD_ACTUAL.md` para el alcance y las limitaciones de verificación.

`node tests/operacion.e2e.cjs` comprueba con PHP/MySQL reales: permisos, exclusividad de giro, persistencia de miembros/perfil/reglas, programación de reuniones y ponentes, invitados, confirmación de asistencia, pitch, cierre de reunión, revocación de sesiones y totales/gráficas del panel. Usa las mismas variables `NETX_E2E_*` descritas arriba y requiere una base desechable. Crea registros y cambia reglas; no usar en una BD de uso real.

La suite nueva no se ejecutó en esta PC porque Windows bloqueó PHP. Sí pasó contra PHP/MySQL reales en GitHub Actions: ejecución 47002471036, commit d12a99664870e250bbc4ecb2c6f4ee18840b81fa. La comprobación de interfaz con API simulada se mantiene separada de esa aceptación técnica. David/PO conserva la aprobación final. El workflow `.github/workflows/integration.yml` prepara una base MySQL temporal y ejecuta ambas suites al publicar la rama o abrir un PR.

## Instalación y pruebas locales Windows

`NETX_E2E_DISPOSABLE=1 node tests/instalacion.cjs` crea una base aislada y comprueba instalación nueva, migraciones repetibles, diagnóstico, primera cuenta y conservación de contraseña. `NETX_TEST_PHP` permite indicar el ejecutable PHP. El entorno MySQL debe permitir crear esa base.

El 2 de diciembre de 2026 también pasaron `operacion.e2e.cjs` y `referidos.e2e.cjs` con PHP 8.3.37 y MySQL locales en esta PC, usando una base separada de la de uso. La limitación anterior de PHP bloqueado se resolvió instalando PHP 8.3 mediante WinGet sin modificar protecciones. Ver docs/INSTALACION_LOCAL.md.

## Teléfono funcional

Con las mismas variables NETX_E2E_* y una base desechable: `node tests/celular.e2e.cjs`. Comprueba autenticación dentro del iframe, seis pantallas, navegación móvil, tres dimensiones reales del viewport, alta en MySQL desde el teléfono (201), persistencia, alerta de duplicados (409), enlace del encabezado y permisos de miembro. Crea un referido de prueba; no ejecutar contra la base de uso. Pasó con PHP/MySQL locales el 2 de diciembre de 2026. El marco comparte sesión con el escritorio del mismo navegador.

## Historial de reuniones

Con las mismas variables NETX_E2E_* y una base desechable: `node tests/historial-reuniones.e2e.cjs`. Comprueba que el historial de `reuniones.html` muestra solo reuniones pasadas (finalizadas o con fecha anterior a hoy, sin las futuras), de la más reciente a la más antigua; los totales de asistencia, pitch y ponencias para la directiva; el resultado propio para un miembro (sin totales del capítulo); los filtros por estado y fecha; y que "Ver detalle" carga la reunión en el selector. Crea reuniones, asistencias y una ponencia realizada en 2026; ejecutarla **después** de `ponencias.e2e.cjs`, porque esa prueba cuenta las ponencias realizadas del año. Pasó con PHP/MySQL locales el 6 de diciembre de 2026, junto con la secuencia completa del CI sobre una base limpia.
