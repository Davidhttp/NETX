# NETX: módulos del reto y operación local

Actualización: 2 de diciembre de 2026. Rama `feature/netx-funcional-cristal`, PR #31. Esta ampliación fue solicitada después del cierre de jornada para implementar los pendientes identificados en el PowerPoint del profesor. No se modifican los PDF, Word ni PowerPoint entregados, no se firma aceptación del PO y no se fusiona main.

## Cómo entrar a los nuevos módulos

Abre `ABRIR-NETX.cmd` y entra a http://127.0.0.1:8000. El arranque aplica las migraciones incrementales. Usa el menú lateral; en una ventana estrecha se abre con el botón del encabezado. El marco de `celular.html` incluye también estas pantallas y conserva los permisos de la aplicación.

### Cuotas y estado de cuenta

1. Un administrador abre **Cuotas y Estado de Cuenta → Crear o editar concepto**. Captura nombre, periodicidad, importe y vigencia.
2. En **Asignar cargo**, selecciona concepto, socio, periodo y vencimiento. Periodos: mensual `2026-12`, anual `2026`, semanal `2026-W49`, eventual una clave del evento. No se emiten automáticamente cargos periódicos: la directiva confirma cada asignación.
3. En **Registrar abono o pago**, elige un cargo con saldo, importe, fecha, efectivo/transferencia y referencia del recibo. Se admiten abonos; el importe no puede superar el saldo. La clave de cada envío evita contabilizar dos veces un reintento.
4. Las tablas muestran cargos, pagos, vencimientos, saldo y anulaciones. Anular requiere motivo y conserva el registro. No se anula un cargo con pagos vigentes. El mismo concepto/socio/periodo no se vuelve a emitir: evita una doble facturación accidental, incluso si se anula; una corrección requiere otro concepto documentado.
5. El socio consulta únicamente sus propios movimientos y puede descargar su estado de cuenta CSV. Administración ve el capítulo; presidencia consulta agregados del capítulo desde Reportes.

Importes financieros almacenados en centavos enteros MXN. Se conservan nombre e importe del concepto en el cargo: editar el catálogo no cambia deudas anteriores. No hay pasarela ni transferencias bancarias reales: son registros manuales de dinero recibido. Las cuotas no se suman a Negocio ganado.

### Cumplimiento y sanciones

El motor evalúa faltas sin asistencia/suplencia confirmada en sesiones finalizadas de últimos doce meses y días de adeudo vencido. Los avisos generan propuestas automáticamente al procesar recordatorios; la directiva puede ejecutar **Evaluar cumplimiento** en cualquier momento. Se deduplican por socio, regla, nivel y mes.

Los umbrales iniciales de faltas comienzan después de las dos permitidas: 3 advertencia, 4 sanción, 5 suspensión y 6 baja propuesta. Para deuda: 1, 15, 30 y 60 días. El administrador puede configurar las escaleras. La evaluación no aplica automáticamente restricciones de acceso.

Administración o presidencia puede abrir una incidencia manual con regla, motivo y evidencia, y resolver con justificación. **Aplicar** una suspensión/baja cambia estatus y acceso; el formulario solicita ratificación. **Revocar** permite reactivar si no quedan otras suspensiones/bajas aplicadas, el giro está libre y existe cupo para socios activos en las reuniones abiertas. **Resuelta** cierra el expediente; no revoca una restricción previamente aplicada. La bitácora conserva fecha, responsable, evidencia, estado y resolución. Un socio solo ve sus propias incidencias. Nadie puede desactivar su propia cuenta por este flujo.

### Invitados y prospectos

Cualquier socio invita desde **Invitados y Prospectos**: reunión, nombre, empresa, giro, correo y teléfono. El anfitrión se fija al socio autenticado; solo directiva puede elegir otro. El cupo total de la sede reserva un lugar por socio activo elegible y descuenta invitados. No se añade lista de espera: si se llena, el servidor rechaza la inscripción con HTTP 409. Cancelar libera el lugar. Se conserva la compatibilidad con invitados históricos de la pantalla anterior y se contabilizan en el cupo; las nuevas invitaciones usan el formulario completo.

La directiva confirma, registra asistencia, identifica prospectos y administra el seguimiento. Asistencia y estatus de incorporación se conservan por separado. **Incorporar como socio** abre el alta con datos del visitante; el administrador elige un giro libre y contraseña. Si había cuenta de invitado/prospecto, se reutiliza su usuario y se conserva al anfitrión como originador. Una persona convertida en socio no ocupa dos lugares en la misma reunión. Incorporaciones/reactivaciones no pueden sobrepasar el cupo de reuniones abiertas.

Usuarios invitados/prospectos entran con una cuenta limitada: registran su propia visita con anfitrión, consultan su seguimiento, cuenta y avisos. No tienen acceso a referidos, finanzas, reglas ni datos privados del padrón.

### Avisos y buzón local

Por elección del usuario, `MAIL_TRANSPORT=local`: los correos se guardan en MySQL y se leen en **Avisos y Buzón**; no se envían a Internet. Cada mensaje puede descargarse como `.eml`. El socio ve su buzón; administración puede revisar el del capítulo. Se pueden marcar avisos leídos y activar/desactivar aviso interno y correo por categoría.

Hay avisos de asistencia y validación, referidos/ventas, invitados, cargos/pagos e incidencias. El procesador agrega recordatorios de reunión, ponencia, cuota de referidos y vencimientos. **Reglas → Días de anticipación** configura la ventana de reuniones. Las páginas abiertas solicitan recordatorios periódicamente; con la aplicación cerrada ejecuta `PROCESAR-NOTIFICACIONES.cmd`. Para automatizar sin navegador puede programarse ese archivo en el Programador de tareas de Windows o ejecutarse `php backend/scripts/notifications.php` desde cron. No se instaló una tarea programada permanente en esta PC.

SMTP está implementado con [PHPMailer 7.2.0](https://github.com/PHPMailer/PHPMailer/tree/v7.2.0), distribuido con su licencia. Para correo externo se necesitan valores privados `MAIL_TRANSPORT=smtp`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_ENCRYPTION=tls` o `ssl`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM` y `MAIL_FROM_NAME` en `.env`. Requiere OpenSSL para TLS. No se almacenan credenciales en Git ni se desactiva validación de certificados. El procesador intenta un máximo de cinco entregas por mensaje y muestra errores de entrega. Los correos de pruebas SMTP se entregaron exclusivamente a 127.0.0.1.

### Reportes y desempeño

Filtros de fecha, exportación CSV, estado de cuenta y datos reales de asistencia, referidos, invitados, GNC, presentaciones y nuevos socios. Incluye historial de capacitación con duración/material y de pitch/asistencia con puntualidad, causa y observaciones. El CSV neutraliza fórmulas de hoja de cálculo en textos de origen de usuario.

Índice orientativo de 0 a 100: cada componente se limita al cumplimiento de su meta y se multiplica por su peso. Pesos iniciales del PowerPoint: asistencia 20%, referidos 25%, invitados 15%, negocios 25%, presentaciones 10%, crecimiento 5%. Administración configura pesos (suman 100) y metas del periodo. La meta monetaria inicial de 10,000 MXN es una **meta configurable**, no ingreso de muestra. No tener sesiones da cero en asistencia. Referidos usa la cuota por semanas de siete días del periodo; invitados, negocios y ponencias usan sus metas; crecimiento usa últimos doce meses. El índice no determina sanciones.

Administración/presidencia ve resultados del capítulo. Socio/coordinador ve su reporte personal; coordinación conserva la operación general de reuniones e invitados en sus pantallas correspondientes. El Dashboard incorpora enlaces e indicadores según el rol. La administración general corresponde al capítulo instalado: no se implementó un sistema multiempresa.

### Usuarios, permisos y auditoría

Administración crea/edita cuentas en **Usuarios y Permisos**: administrador general, administrador del capítulo, presidente/director, coordinador, miembro, invitado y prospecto. Los socios se crean en Gestión de Miembros porque requieren giro y ficha comercial. No se permite convertirse a un rol más privilegiado editando el perfil propio.

| Acción | Admin. general / capítulo | Presidencia | Coordinación | Miembro | Invitado / prospecto |
| --- | --- | --- | --- | --- | --- |
| Usuarios, padrón y reglas | Administrar | No | No | No | No |
| Reuniones y ponencias | Administrar | Consultar | Administrar | Consultar / asistencia propia | Visitas propias |
| Referidos | Capítulo; cierre permitido | Consultar capítulo; cierre propio si es receptor | Propios | Propios | No |
| Finanzas | Administrar | Estado propio y agregados en reporte | Estado propio | Estado propio | No |
| Incidencias | Evaluar y resolver | Evaluar y resolver | Propias | Propias | No |
| Invitados | Administrar y convertir | Seguimiento | Seguimiento | Invitar / cancelar propios | Registro y consulta propios |
| Avisos y correo | Propios; buzón del capítulo | Propios | Propios | Propios | Propios |
| Auditoría | Consultar / verificar | Consultar / verificar | No | No | No |

**Reportes → Consultar y verificar auditoría** revisa una cadena SHA-256 de operaciones. Las tablas tienen triggers que rechazan UPDATE y DELETE de la auditoría; la API solo permite consulta. Contraseñas y credenciales SMTP no se incluyen en los eventos. Esto da evidencia de alteraciones, no protege frente a un administrador de MySQL que modifique esquema, triggers y aplicación. La auditoría general de las API se registra después de la operación; movimientos financieros y decisiones disciplinarias incluyen además registro dentro de su transacción.

## API y migraciones

- `finance.php`: GET según alcance; POST `concepto`, `cargo`, `pago`, `anularPago`, `anularCargo` (administración).
- `compliance.php`: GET propio/directiva; POST `evaluar`, `crear`, `resolver` (directiva) y `politica` (administración).
- `guests.php`: GET propio/directiva y cupos; POST alta; POST/PATCH `{id,estado}` para confirmación, asistencia, prospecto o cancelación.
- `users.php`: GET/POST/PUT administración; PUT `action=perfil` para cuenta propia sin ficha.
- `notifications.php`: GET avisos, buzón y preferencias; GET `eml=ID`; POST `leer`, `preferencias`, `recordatorios`, `procesarCorreo`.
- `reports.php`: GET filtros `desde`, `hasta`; CSV con `formato=csv`, `tipo=cuentas`; POST pesos/metas (administración).
- `audit.php`: GET directiva, verifica cadena y devuelve últimas 200 operaciones.
- `003_gestion.sql`: nuevas tablas financieras, visitas, incidencias, notificaciones/correo, auditoría y roles. `migrate.php` instala protección de auditoría; el usuario MySQL de instalación necesita permiso TRIGGER.
- `004_asistencia.sql`: puntualidad, causa y observaciones. `005_visitas.sql`: asistencia del invitado independiente de su incorporación. Todas incrementales y repetibles; no eliminan datos existentes.

## Verificación y límites de entrega

Pruebas automatizadas contra PHP 8.3/MySQL 8 en base separada: instalación nueva/migraciones repetidas, operación, referidos CP-12/13, teléfono, GNC, ponencias/crecimiento, nuevos módulos y SMTP local. Se comprueban centavos, permisos, privacidad, abonos, concurrencia e idempotencia, cupo, conversión, sanciones con ratificación/revocación, avisos, CSV, índice y protección de la auditoría. Diez consultas HTTP concurrentes recibieron respuesta correcta; esto no sustituye una prueba de carga de producción. Revisión visual de finanzas en la aplicación real sin registros monetarios de prueba.

No hay hosting público: se mantiene la instrucción de operar localmente. Las diapositivas 24 y 33 solicitan Internet, por lo que queda pendiente acordar esa modalidad con el profesor o preparar un despliegue autorizado. La elección de buzón local no acredita envío a destinatarios externos. Aceptación del profesor/PO, revisión de David y fusión siguen pendientes del equipo; estas pruebas no las sustituyen.
