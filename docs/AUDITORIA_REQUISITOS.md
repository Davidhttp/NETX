# Auditoría de alcance y Negocio ganado

Revisión: 2 de diciembre de 2026. Esta revisión corrige la afirmación demasiado amplia de que todo el proyecto estaba terminado. Una prueba aprobada de un módulo no acredita todos los requisitos de los documentos ni sustituye la aceptación del PO.

**Ampliación solicitada después de esta revisión:** se implementaron los módulos antes pendientes. Estado y operación actual en [RETO_FUNCIONAL.md](RETO_FUNCIONAL.md). La distinción de alcance del plan se conserva como evidencia del documento entregado; no se usa para excluir funciones que el usuario autorizó completar posteriormente.

## Fuentes revisadas

Se contrastaron los seis archivos proporcionados: NETX_ERSL.pdf (22 páginas), las dos versiones Word NETX_ERSL.docx y NETX_ERSL (1).docx, Planeacion_NETX_Corregida_12oct2026.pdf (35 páginas), NETX_Reto_Ingenieria_de_Software.pptx (40 diapositivas) y NETX_Business_Model_Canvas_Resuelto.pdf (4 páginas). No se modificaron estos originales.

El ERS PDF, página 7, RF-09, exige cerrar el referido como Ganado/Perdido, monto positivo para Ganado y conservación del generador. Las versiones Word también incluyen ese requisito. La presentación, diapositiva 16, describe un registro comercial más amplio. El Canvas contiene objetivos y supuestos comerciales; sus porcentajes y proyecciones no son resultados medidos de la aplicación.

La planeación corregida distingue **20 historias MVP (91 puntos)** de **10 historias diferidas (49 puntos)**. En sus páginas 11–12, HU-20 (pipeline), HU-21 (monto GNC) y HU-22 (cuota semanal) aparecen como ampliación; están contempladas en el alcance general, aunque no en las 20 historias MVP. La numeración de esa planeación no coincide completamente con los nombres usados en las primeras tareas del equipo: debe compararse por descripción, no solo por número.

## Cómo se registra Negocio ganado

1. En Referidos se crea el referido con receptor, prospecto, empresa, contacto y necesidad. Crear el referido no representa una venta ni añade dinero al total.
2. El receptor de ese referido o el administrador abre **Registrar negocio ganado**. También puede pasar su tarjeta a Ganado.
3. Selecciona el referido e introduce el monto real de la venta en MXN, por ejemplo 35000.50. El servidor admite desde 0.01, con dos decimales como máximo.
4. El servidor conserva el generador original y guarda estado, monto y fecha de actualización del cierre. El cierre no puede repetirse ni sobrescribirse mediante este flujo.
5. **Ver desglose** muestra los registros que suman el total: folio, prospecto/empresa, generador, receptor, cierre y monto. El Dashboard enlaza directamente a este desglose. El perfil suma los negocios recibidos por ese socio.

Sin ventas cerradas, el total correcto es **$0.00**. No se añadieron ventas de ejemplo a la base de uso. Los importes del Canvas y las cuotas de membresía de NETX no se suman como negocios ganados entre socios.

Se corrigió un fallo real: el campo anterior tenía min=1 y step=100, que hacía inválidos importes normales como 35000.50. Ahora admite centavos; el backend rechaza cero, negativos, valores fuera de rango y más de dos decimales. También se agregó el botón visible y el historial para que el total pueda comprobarse.

## De dónde salen los datos

| Dato | Origen y límite |
| --- | --- |
| Socios activos | Miembros con estatus Activo en MySQL. Las cuentas iniciales son datos de instalación, no actividad comercial. |
| Sesiones realizadas | Reuniones guardadas con estado Finalizada. |
| Referidos semanales | Referidos registrados desde el lunes de la semana. |
| Negocio ganado | Suma en centavos de monto_ganado, únicamente de registros con estado Ganado. |
| Oportunidades activas | Referidos aún abiertos; la columna Registro muestra su fecha, no un monto supuesto. |
| Categorías de referidos | Cinco giros con más referidos recibidos del historial completo. No mide ingresos por giro. |
| Asistencia | Registros y socios activos de la última reunión En curso/Finalizada cuya fecha no sea futura. Las Programadas no sustituyen esa sesión. Si no existe, muestra un estado vacío. |
| Campana y buzón | Avisos persistentes de reuniones, asistencia, referidos, negocios, invitados, cuotas y cumplimiento; preferencias y buzón local. El procesador CLI permite ejecución sin navegador. |

La vista antigua del puerto 18067 es una maqueta con datos ficticios y sin guardado. La aplicación real es PHP/MySQL en el puerto 8000.

## Qué está y qué falta

| Área | Evidencia / estado |
| --- | --- |
| Acceso, roles, miembros, perfil y reglas | Implementados con API y persistencia; pruebas de integración. No equivale a certificar todos los requisitos no funcionales. |
| Referidos HU-18/HU-19 | Registro, consulta y bloqueo de duplicados activos implementados; pruebas reales de persistencia y HTTP 409. |
| Negocio ganado / RF-09 | Cierre con monto, permisos, generador conservado, desglose y sumas implementados. Prueba adicional de formulario, API, recarga, Dashboard, perfil y vista celular. |
| Reuniones, asistencia y suplentes | Flujos implementados. Aceptación final del equipo pendiente. |
| HU-16 de la planeación corregida: rotación de dos ponentes | Implementada: cola de socios activos, priorizando quienes aún no tienen turno y después la asignación más antigua. Completa dos turnos con reglas iniciales, diez minutos por presentación. Incluye previsualización y asignación serializada en servidor. El administrador puede ajustar las reglas y hacer una asignación manual. |
| HU-17 de la planeación corregida: historial anual de presentaciones | Implementada en Reuniones: filtros por año, ponente y estado; distingue realizadas de programadas. Reprogramar intercambia dos turnos entre reuniones abiertas, conserva temas y registra el movimiento. No permite alterar reuniones finalizadas. |
| Seguimiento de originadores y meta anual | Implementado: conserva el originador y calcula ingresos originados en últimos doce meses contra la meta configurada. Visible en detalle del miembro y perfil. Se mantiene también el conteo del año calendario en la API. |
| RF-10 / HU-23, HU-24, HU-25 | Implementados: conceptos, cargos, pagos/abonos, saldos, vencidos, anulaciones y estado de cuenta propio. Se completaron por ampliación posterior aunque el plan los difiere. |
| RF-11 / HU-26, HU-27 | Implementados: propuestas por faltas/adeudos, escalera configurable, evidencia, ratificación, suspensión/baja y revocación por directiva con historial. |
| RF-12 / HU-29, HU-30 | Implementados: avisos generales, preferencias, buzón local, soporte SMTP y auditoría verificable de solo anexado. Envío externo no configurado por elección de buzón local. |
| Aceptación y entrega | David/PO/profesor deben revisar y aceptar. Pasaron diez consultas concurrentes; no se certifica con eso toda carga de producción ni todos los requisitos no funcionales. La demostración por Internet aún requiere acuerdo/despliegue autorizado. |

La presentación menciona acceso por Internet para demostración; el usuario eligió ejecución local. No se hizo despliegue público. Si la evaluación exige acceso remoto, debe acordarse ese cambio de alcance con el PO/docente.

## Verificación y siguiente entrega

La nueva prueba `tests/negocio-ganado.e2e.cjs` usa una base MySQL aislada: crea un referido, bloquea montos inválidos y usuarios sin permiso, cierra por 35000.50, conserva el generador, impide un segundo cierre y verifica persistencia, desglose y sumas en Dashboard/perfil y consulta dentro del teléfono. Ese monto es exclusivamente un caso de prueba, no un ingreso real del capítulo.

Se completaron los huecos del MVP y después los módulos adicionales detectados al comparar el reto. La aceptación formal de los criterios y el DoD corresponde al PO/equipo: no se reemplaza con esta revisión. La rama y el PR son una entrega para revisión, no una aprobación ni una fusión en main. Internet, correo externo y revisión formal conservan los límites descritos en RETO_FUNCIONAL.md.

## Contratos añadidos sin modificar los documentos entregados

- `GET backend/api/meetings.php?action=rotation&exclude=ID`: devuelve próximos ponentes activos; `exclude` permite recalcular la reunión editada.
- `POST/PATCH backend/api/meetings.php`: `rotacionAutomatica: true` calcula la asignación dentro de una transacción. Con asignación manual se validan socios activos, unicidad y se completan vacantes por rotación. Si no hay suficientes socios, responde 422.
- `POST backend/api/presentations.php`: `{id, destinoId, miembroId, reemplazoId}` intercambia turnos y temas en una transacción; administración/coordinación solamente. Responde 409 si una reunión está cerrada o el cambio produciría duplicados. El historial de reprogramaciones queda en `reuniones.datos`.
- `GET backend/api/state.php`: agrega `reunionAsistencia`, y por miembro `ingresosOriginadosAnio`, `anioMeta`, `ingresosOriginados12Meses`. El conteo de faltas usa reuniones finalizadas de los últimos doce meses desde el ingreso; sin asistencia presencial/suplente confirmada cuenta como falta. No cuenta reuniones futuras. El tope configurable de inasistencias es 2, como indica la planeación.
- La prueba `tests/planeacion.e2e.cjs` cubre rotación, historial, intercambio desde formulario, permisos, protección del cierre, crecimiento y exclusión de futuras en la gráfica. No requiere migración adicional: se reutiliza la columna JSON existente de reuniones.
