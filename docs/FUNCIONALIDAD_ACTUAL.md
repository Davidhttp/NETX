# Funcionamiento local — rama feature/netx-funcional-cristal

Revisión: 2 de diciembre de 2026.

## Alcance implementado

| Módulo | Implementación en esta rama |
| --- | --- |
| Sesión y permisos | PHP/MySQL. Se revalidan rol y cuenta activa en cada endpoint protegido. |
| Miembros | Alta con cuenta y contraseña inicial, edición, suspensión/baja/reactivación, originador y exclusividad del giro en MySQL. La baja conserva el historial. |
| Perfil | Actualización de la ficha propia y de su usuario. El servidor no acepta cambios de rol desde el perfil. |
| Reglas | Parámetros numéricos y datos del capítulo persistidos en MySQL. Solo administrador puede modificarlos. |
| Reuniones | Crear, seleccionar y editar fecha, horario, sede, agenda, capacitación, estado y ponentes. Las finalizadas quedan cerradas. |
| Asistencia | Solicitud del socio, suplente con datos de contacto, confirmación/rechazo por directiva y registro del pitch. MySQL. |
| Invitados | Registro por directiva dentro de una reunión. MySQL. |
| Campana | Consulta de solicitudes de asistencia pendientes; actualización de la pantalla de reuniones cada 15 segundos. No son notificaciones push del sistema operativo. |
| Referidos | GET/POST/PATCH existentes, validación de duplicados activos y monto ganado. Cuota semanal leída de las reglas reales. |
| Dashboard | Totales desde registros reales, sesiones finalizadas, referidos desde el lunes, negocio ganado, oportunidades activas y gráficas. Sin sumas artificiales ni cifras de muestra. |
| Presentación | Diseño Cristal, gráficas horizontales y dona, recuadros rectangulares con contorno grafito. Colores de estados conservados. |

Las preferencias de tema, foto y menú son locales al navegador. Los módulos operativos dejaron de guardar sus registros en localStorage. Los datos antiguos de demostración del navegador no se importan automáticamente a MySQL.

## Estado de verificación: integración PHP/MySQL aprobada en GitHub Actions

- Pasó el análisis sintáctico de 19 archivos PHP con php-parser y de los scripts JavaScript.
- Se creó el esquema y la migración SQL en una base MySQL 8 aislada (`netx_operacion_schema_test`), sin tocar los datos de la base de uso.
- Pasaron pruebas de formularios de miembros, perfil, reglas, reuniones y ponentes con respuestas de API **simuladas**; no prueban la persistencia PHP/MySQL.
- Pasaron búsqueda, detalle, formulario de referidos, movimiento reducido, vistas móviles y auditoría automática de contraste en siete pantallas de la vista de diseño. Los fondos complejos y controles nativos mantienen revisión visual adicional.
- **La ejecución en esta PC continúa bloqueada:** Windows bloquea `C:\php\php.exe` mediante Control de aplicaciones. No se modificaron las protecciones del equipo.
- **Pasaron las suites reales** `tests/operacion.e2e.cjs` y `tests/referidos.e2e.cjs` con PHP 8.3, MySQL 8 y Chromium en GitHub Actions, ejecución [47002471036](https://github.com/Davidhttp/NETX/actions/runs/47002471036), commit `d12a99664870e250bbc4ecb2c6f4ee18840b81fa`. También pasó aplicar la migración dos veces. Se comprobó persistencia, permisos, exclusividad, perfil, reglas, reuniones, invitados, asistencia, pitch, gráficas y CP-12/CP-13.

La validación de integración está aprobada en el entorno de pruebas. Esto no significa que PHP esté funcionando en esta PC: su arranque local sigue pendiente. El PO/David conserva la aceptación final; no se cierran historias ni se fusiona main automáticamente.

## Ejecución cuando PHP esté disponible

Desde la raíz del repositorio, con PHP 8.3, pdo_mysql, mbstring y MySQL 8:

1. Configurar `.env` local con los parámetros de MySQL (ver `.env.example`). No publicar contraseñas.
2. En una base nueva, importar `database/NETX_DB.sql`. En una base existente, respaldarla y conservar sus registros.
3. Ejecutar `php backend/scripts/migrate.php`. Es incremental y puede repetirse; agrega estado de miembro, reuniones, asistencias y configuración.
4. Solo si se necesita una base de pruebas, ejecutar `php backend/scripts/seed_users.php`. Este seed actualiza cuentas de demostración y contraseñas: no usarlo para preparar datos reales existentes.
5. Ejecutar `.\iniciar-local.ps1` (o `php -S 127.0.0.1:8000 router.php`) y abrir `http://127.0.0.1:8000/frontend/login.html`.

La interfaz incluye Bootstrap 5.3.3, Bootstrap Icons 1.11.3 y Chart.js 4.4.1 en archivos locales con sus licencias. No requiere un hosting público. La fotografía de avatar remota opcional sí puede necesitar internet; subir una foto local evita esa dependencia.

La dirección 18067 sigue siendo exclusivamente una vista visual con datos ficticios, sin escrituras. No es la aplicación PHP.

## Fuera de esta entrega

La página independiente con marco de teléfono y su navegación especial sigue pospuesta por instrucción del usuario. Los controles de asistencia de la página actual se conectaron al servidor; no se creó esa página independiente.
