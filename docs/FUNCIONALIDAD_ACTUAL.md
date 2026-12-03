# Funcionamiento local — rama feature/netx-funcional-cristal

Revisión: 2 de diciembre de 2026.

**Ampliación posterior autorizada:** también se implementaron finanzas, sanciones, invitados con cupo/conversión, roles adicionales, avisos/buzón local, reportes e índice y auditoría. Consulta [RETO_FUNCIONAL.md](RETO_FUNCIONAL.md) para uso, contratos y límites. Se mantiene ejecución local y correo local por elección del usuario. No se modificaron los documentos originales. La aceptación formal sigue a cargo del PO/profesor.

**Negocio ganado:** en Referidos, el botón Registrar negocio ganado permite al receptor o administrador cerrar un referido con monto real. Ver desglose explica qué registros suman el total. El Dashboard enlaza a este historial. Sin ventas cerradas el total permanece en cero; no se generan ingresos ficticios.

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
| Finanzas | Catálogo vigente, cargos únicos por periodo, abonos con centavos, saldo, vencidos, anulaciones y estado de cuenta por socio. |
| Cumplimiento | Propuestas calculadas con evidencia, umbrales configurables, resolución/ratificación por directiva, suspensión/baja y revocación con historial. |
| Invitados | Socios invitan con cupo transaccional; cuentas visitantes limitadas, asistencia separada, prospectos y conversión a miembro conservando usuario y originador. |
| Avisos y correo | Notificaciones internas y preferencias por categoría; buzón local y descarga MIME. SMTP disponible mediante configuración privada; pruebas solo en receptor local. |
| Reportes y roles | Roles adicionales, indicadores por alcance, índice configurable y CSV; historial de capacitación y pitch/asistencia. |
| Auditoría | Consulta/verificación de cadena SHA-256 y triggers MySQL de solo anexado. |

Las preferencias de tema, foto y menú son locales al navegador. Los módulos operativos dejaron de guardar sus registros en localStorage. Los datos antiguos de demostración del navegador no se importan automáticamente a MySQL.

## Estado de verificación: integración PHP/MySQL aprobada en GitHub Actions

- Pasó el análisis sintáctico de 19 archivos PHP con php-parser y de los scripts JavaScript.
- Se creó el esquema y la migración SQL en una base MySQL 8 aislada (`netx_operacion_schema_test`), sin tocar los datos de la base de uso.
- Pasaron pruebas de formularios de miembros, perfil, reglas, reuniones y ponentes con respuestas de API **simuladas**; no prueban la persistencia PHP/MySQL.
- Pasaron búsqueda, detalle, formulario de referidos, movimiento reducido, vistas móviles y auditoría automática de contraste en siete pantallas de la vista de diseño. Los fondos complejos y controles nativos mantienen revisión visual adicional.
- **Arranque local resuelto:** PHP 8.3.37 instalado desde WinGet funciona con pdo_mysql y mbstring. La aplicación real está en http://127.0.0.1:8000, conectada a MySQL. El PHP anterior no se borró y no se desactivaron protecciones de Windows.
- **Pasaron las suites reales** `tests/operacion.e2e.cjs` y `tests/referidos.e2e.cjs` con PHP 8.3, MySQL 8 y Chromium en GitHub Actions, ejecución [47002471036](https://github.com/Davidhttp/NETX/actions/runs/47002471036), commit `d12a99664870e250bbc4ecb2c6f4ee18840b81fa`. También pasó aplicar la migración dos veces. Se comprobó persistencia, permisos, exclusividad, perfil, reglas, reuniones, invitados, asistencia, pitch, gráficas y CP-12/CP-13.

La validación de integración está aprobada tanto en GitHub Actions como en esta PC, donde pasaron ambas suites con PHP/MySQL locales y una base separada de la de uso. También pasó la instalación sobre una base nueva y la conservación de cuentas al repetirla. El PO/David conserva la aceptación final; no se cierran historias ni se fusiona main automáticamente.

## Arranque local y otra computadora

Abre `ABRIR-NETX.cmd` para iniciar la instalación existente. En otra PC con PHP 8.3 y MySQL 8, abre primero `PREPARAR-NETX.cmd`: configura la conexión privada, prepara tablas y solicita la primera cuenta si no hay administrador. Se conservan los datos y las cuentas existentes. Sigue [INSTALACION_LOCAL.md](INSTALACION_LOCAL.md) para los pasos y el diagnóstico. Los accesos usan PHP directamente y no necesitan habilitar archivos PowerShell.

La interfaz incluye Bootstrap 5.3.3, Bootstrap Icons 1.11.3 y Chart.js 4.4.1 en archivos locales con sus licencias. No requiere un hosting público. La fotografía de avatar remota opcional sí puede necesitar internet; subir una foto local evita esa dependencia.

La dirección 18067 sigue siendo exclusivamente una vista visual con datos ficticios, sin escrituras. No es la aplicación PHP.

## Vista celular

Por autorización posterior del usuario se agregó `frontend/celular.html`: un teléfono con la aplicación real dentro de un iframe del mismo origen. Se abre con el botón Vista celular del encabezado de escritorio o en http://127.0.0.1:8000/frontend/celular.html. Incluye tres tamaños, selección de pantalla, inicio y recarga. El inicio y cierre de sesión ocurren dentro del teléfono y se comparten con el escritorio del mismo navegador. Los datos se guardan en la misma base. Los controles muestran las pantallas permitidas para el rol; los permisos siguen en el servidor. No se duplica la lógica de los módulos. La pantalla exterior no contiene datos privados y permite llegar al login del iframe sin sesión. Se verificaron las seis pantallas, la navegación móvil, alta 201, persistencia, duplicados 409, sesiones y permisos con PHP/MySQL locales en una base aislada.
