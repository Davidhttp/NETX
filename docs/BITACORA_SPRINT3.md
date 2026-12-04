# Bitácora de trabajo · Sprint 3

Fecha de las intervenciones registradas: **1 de diciembre de 2026** (America/Mexico_City).

Esta bitácora registra trabajo efectivamente realizado durante la asistencia a Brayan. No reconstruye reuniones Daily anteriores ni atribuye aprobaciones a integrantes que no participaron en esta sesión. Brayan indicó que recibió visto bueno para modificar el diseño y solicitó documentar los cambios.

## 1. Revisión e integración funcional de referidos

**Base:** rama `feature/beto-sprint3`, commit `5aa2f0c`, de Alberto. Se encontraron implementados el esquema SQL, la API de referidos, los miembros activos y una primera integración del frontend. Los issues HU-18 y HU-19 ya existían como #28 y #29.

**Cambios completados para la parte de Brayan** (commit `187bca9`):

- Validación de nombre, empresa y necesidad después de quitar espacios.
- Teléfono o correo como requisito de contacto; ya no se exige teléfono cuando hay correo válido.
- Longitudes máximas iguales a las aceptadas por PHP: nombre/empresa/correo 150, teléfono 20, necesidad 500.
- Mensajes del backend dentro del formulario, con errores 422 asociados a los campos y aviso 409 que conserva lo capturado.
- Aviso accesible con texto seguro, sin interpretar el mensaje del servidor como HTML.
- Protección ante doble envío y bloqueo del botón mientras se cargan socios.
- Actualización de receptores activos al abrir el formulario; exclusión del miembro actual y manejo de listas vacías/fallos de carga.
- Estado de carga de referidos, reintento y mensajes en columnas vacías.
- Pruebas reproducibles y documento de estado del sprint.

**Integración local:** commit `5aece3b`, combinación de main y la rama de Brayan, que contiene el trabajo de Alberto. Se resolvió un conflicto en `database/NETX_DB.sql`, conservando el esquema de miembros y agregando referidos. Se preservaron los archivos de configuración/conexión anteriores de main, además de la nueva conexión usada por la API.

**Verificación:** CP-12 (201, persistencia y recarga), CP-13 (409 sin inserción), comparación por nombre O empresa en cinco estados activos, otro receptor, presentación segura del texto y sintaxis PHP. Casos de 500/422/401 y doble envío se probaron con respuestas simuladas donde corresponde. MySQL de pruebas separado del habitual.

**Entrega:** carpeta local `NETX-Sprint3`, ventana adicional de VS Code, ZIP, bundle Git, base de demostración separada e iniciador `INICIAR-NETX.ps1`. No se modificó la copia anterior de `Documents/ProyectosGitHub/NETX`.

**Impedimento:** GitHub devolvió HTTP 403 “Resource not accessible by integration” al intentar escribir. Git push no pudo autenticarse. No se publicó ni se fusionó ningún cambio en el GitHub remoto.

## 2. Rediseño autorizado · Identidad Océano

**Solicitud:** sustituir la propuesta petróleo/cobre por una identidad azul marino, azul, aqua, cian y blanco. Mantener los colores existentes de los estados, especialmente rojo, verde y amarillo. Añadir interacciones útiles y una presentación más visual.

**Rama:** `design/oceano-referidos`, creada desde la integración local, sin sustituir la rama main ni la copia anterior.

### Identidad y estilos compartidos

- Nueva hoja `frontend/assets/css/oceano.css`, cargada después de la hoja existente en login, dashboard, miembros, perfil, referidos, reglas y reuniones.
- Azul marino `#102B46` / `#092035`, azul `#1459CB`, aqua `#087F8C`, cian `#22D3EE` y acento aqua claro `#2DD4BF`. Fondo azul muy claro `#F3F8FC`, superficies blancas y bordes suaves.
- Navegación con fondo marino, selección lateral con acento aqua, botones de esquinas moderadas, jerarquía de títulos, sombras discretas y foco visible.
- Monograma original en SVG: una N formada por conexiones y nodos. Integrado en encabezado, menú móvil y login; no requiere una imagen raster ni servicios externos.
- Ilustración decorativa del login ajustada a aqua/cian; no son indicadores de estado. Cabecera del menú móvil ajustada para mantener contraste del logotipo y del botón de cierre.
- Selector de acento limitado a Azul NETX, Azul marino, Aqua y Cian profundo, con persistencia independiente del tema anterior. Deriva los tonos de hover y de Bootstrap del acento elegido.
- Conservados los colores semánticos existentes (`success`, `warning`, `danger`) y los indicadores de las fases. No se sustituyeron rojo, verde ni amarillo por colores de marca.
- Se mantienen permisos por rol, navegación, formularios y estructura del embudo. El estilo compartido no implica migrar a MySQL los demás módulos que siguen usando el store existente.

### Interacciones de Referidos

- Búsqueda inmediata por empresa, prospecto, generador o receptor, sin distinguir mayúsculas ni acentos.
- Filtros Todos, Recibidos, Enviados y Urgentes, combinables con la fase; los urgentes excluyen referidos cerrados.
- Contador de resultados, estado sin coincidencias y botón para limpiar filtros.
- Desplazamiento horizontal con botones anterior/siguiente que se deshabilitan al llegar a los extremos. Al filtrar, se muestra la primera columna con coincidencias.
- Ficha lateral con nombre, empresa, necesidad completa, teléfono/correo, generador, receptor, fecha y giro; enlaces de llamada/correo y monto cuando está ganado. Los textos se escapan y no se permite insertar HTML.
- Meta semanal visible: cuenta los referidos emitidos por el miembro conectado desde el lunes hasta la fecha local actual, usando los datos devueltos por PHP/MySQL; barra limitada visualmente a la meta de 2, conservando el conteo real.
- Formulario con guía visual y progreso de los cinco datos esenciales. Se mantienen las validaciones y la respuesta 409 del backend.
- Tarjetas con iniciales de empresa, separación de necesidad/contacto y acciones explícitas de detalle. Se conserva el selector de fase y su control de permisos.
- Animación breve de entrada y respuesta al hover; opción `prefers-reduced-motion` respetada. Revisión y ajuste de la franja de cuota en pantallas de 390 px.
- JavaScript de referidos extraído del HTML a `frontend/assets/js/referidos.js` para mantener el código separado y revisable.

### Verificación del rediseño

- `tests/referidos.e2e.cjs`: regresión de CP-12, CP-13 y manejo de errores, usando PHP/MySQL reales para la aceptación técnica.
- `tests/diseno-oceano.e2e.cjs`: búsqueda, combinación de filtros, recibidos/enviados por miembro, urgentes, cuota, detalle/enlaces de contacto, progreso de captura, persistencia de tema, navegación móvil y reducción de movimiento.
- Comparación de estilos calculados antes/después de habilitar Océano: los colores rojo, verde y amarillo de texto/badges no cambian.
- Smoke test del login y las seis páginas protegidas: hoja de estilo y logotipo cargan, sin errores de JavaScript. Apertura/cierre del menú móvil verificados.
- Capturas con ejemplos ficticios de pruebas, sin presentarlos como prospectos reales. Esos ejemplos no se añadieron a la base habitual ni a la base normal de demostración del usuario.

## Pendientes para el cierre formal

### Revisión visual adicional: contraste y diseño minimalista (propuesta local)

Solicitud del usuario: corregir letras blancas ilegibles, revisar la legibilidad de todos los textos, simplificar la presentación, agregar imágenes discretas y verificar qué está conectado a MySQL. **El usuario indicó expresamente que esta revisión debe quedar solo como vista previa: sin publicar, fusionar ni crear un commit hasta que la revise.** Los cambios siguientes están sin commit en `design/minimal-contraste`, sobre el commit anterior `b9fbccd`.

- Causa corregida: `badge-presente`, `badge-suplente`, `badge-inasistencia`, `badge-activo`, `badge-suspendido` y `badge-baja` se usaban sin definición. Se agregaron fondos y texto contrastante para asistencia y membresía.
- Se mantienen las familias y fondos de estado verde, rojo y amarillo. Se oscurecen los textos tenues sobre fondos claros, incluidos amarillo, cian, gris y verde; se corrige la legibilidad de botones de contorno, avatares, placeholders y textos secundarios sobre azul marino.
- Se verifica el contraste de texto con axe-core 4.10.3 en 19 vistas/diálogos, además de revisión visual. Referencia: [W3C, contraste mínimo](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), 4.5:1 para texto normal y 3:1 para texto grande. No se declara una certificación integral WCAG ni una garantía para todas las condiciones de uso.
- Minimalismo: fondo neutro, encabezado marino sólido, eliminación de gradientes decorativos, sombras reducidas, cuota semanal blanca más compacta y textos más directos. La navegación y las seis fases se mantienen.
- Se mantienen animaciones cortas de desplazamiento, sin desvanecer el texto ni usar pulsaciones continuas. Se respeta movimiento reducido.
- Imagen generada con ImageGen: espacio genérico de reunión, integrada localmente en el acceso y como miniatura en Reuniones. No es la fotografía de la sede del capítulo; la miniatura se identifica como ilustrativa. No lleva texto encima. Archivo `frontend/assets/img/espacio-reunion.png`, con texto alternativo y dimensiones de reserva.
- Verificación de persistencia documentada en [FUNCIONALIDAD_ACTUAL.md](FUNCIONALIDAD_ACTUAL.md): autenticación y referidos usan servidor/MySQL. Los demás módulos siguen siendo prototipos locales o ejemplos; no se ha realizado una migración de todo el sistema.
- Avisos discretos de demostración en los módulos locales para no confundirlos con datos guardados en servidor. El Dashboard identifica sus cifras como ejemplos.
- Se deshabilita “Programar reunión” porque apuntaba a un modal que no existe en esta rama, y se marca “En preparación”. Se retira del perfil el selector de cambio de rol de demo que llamaba una función inexistente. Los permisos reales siguen dependiendo de PHP.
- Se conservan los archivos ZIP/bundle de entregas previas. Esta revisión no se incorpora a esos paquetes ni a un commit mientras esté pendiente la decisión del usuario.
- Resultado final de esta revisión: prueba de contraste sin fallos automáticos en 19 vistas/diálogos, CP-12 y CP-13 aprobados contra MySQL de pruebas y prueba de interacciones/móvil aprobada. Los elementos que axe no puede resolver automáticamente constan en el informe para revisión manual. Se confirmó que no hay archivos preparados para commit y que el último commit sigue siendo `b9fbccd`; no hubo push ni fusión.

### Cierre de equipo pendiente

### Autorización de publicación experimental · 2 de diciembre de 2026

El usuario autorizó subir la versión actual exclusivamente como una rama experimental, y prohibió expresamente fusionarla con `main`. El nombre solicitado fue “VERSION EXPERMIENTAL”; como Git no admite espacios en una rama, se usa `VERSION-EXPERMIENTAL`, conservando la escritura solicitada. Esta autorización reemplaza la restricción anterior de mantener esta revisión sin commit. Se incluye el frontend actual, sus pruebas, la imagen ilustrativa y la documentación, excluyendo `.env`, credenciales y datos de las bases locales. La creación de un commit o rama local no implica que la publicación remota haya terminado; se confirma después por el ref remoto.

### Pendientes formales del equipo

1. Habilitar escritura de la conexión o publicar con un Git autenticado; revisar y fusionar PR con Diego/David.
2. Aceptación CP-12/CP-13 por el PO y revisión de la propuesta visual por el usuario.
3. Actualizar etiquetas, prioridad, estimación y tablero de #28/#29 según aceptación del equipo.
4. Completar el Daily Scrum Log histórico con participantes, fechas, impedimentos y acuerdos reales proporcionados por el equipo. Este registro técnico no inventa esas reuniones.

### 2 de diciembre de 2026 — Propuesta visual Cristal
Se preparó una propuesta local para las siete pantallas con grafito, marfil, gris y dorado, paneles de cristal, botones redondeados y animación de pulsación. Se conservaron los colores de estados y se revisó contraste y adaptación móvil. Detalles y límites de validación en PROPUESTA_CRISTAL.md. Vista independiente con datos ficticios y sin guardado porque Windows bloqueó PHP. El flujo de asistencia desde teléfono queda pendiente. Sin commit, subida ni fusión de esta propuesta.

### 2 de diciembre de 2026 — Ampliación funcional para revisión de David
El usuario autorizó completar los módulos operativos, conservar Cristal y subir una rama para revisión sin fusionar main. Se creó localmente feature/netx-funcional-cristal. Se agregaron endpoints y migración incremental para miembros/perfil, reglas, reuniones, invitados y asistencias; la campana consulta pendientes reales. Se sustituyó el store de datos de demostración por lectura y escritura del servidor. Se cambiaron las gráficas a datos consultados, barras horizontales y dona, con contorno grafito rectangular. Se conservaron los colores semánticos y se incorporaron bibliotecas locales con licencias. Se agregaron pruebas de integración y workflow. Pasaron las comprobaciones de sintaxis, esquema SQL aislado e interfaz simulada. La validación PHP/MySQL está pendiente: Control de aplicaciones bloquea PHP. No se deshabilitó seguridad, no se ejecutaron cambios contra la base de uso y no se cerraron historias ni se aprobó una fusión. El estado remoto se informa únicamente tras comprobar la publicación. La página independiente de teléfono sigue fuera de alcance.

### 2 de diciembre de 2026 — Publicación y validación de integración
Se publicó feature/netx-funcional-cristal y se abrió https://github.com/Davidhttp/NETX/pull/31. El main remoto conserva cf0e93a98c0c72f929288e0f9756c97f667542ee; no hubo fusión. La primera ejecución encontró un entorno Ubuntu incompatible con la versión fijada de Playwright: se fijó Ubuntu 24.04. La siguiente prueba detectó que recargar después de crear una reunión retomaba el id anterior de la URL: se conservó la selección en la dirección. También se fijaron fechas PHP/MySQL en horario de Ciudad de México, se eliminó la mezcla con identidades de demostración y se agregó iniciar-local.ps1. Las suites operacion.e2e.cjs y referidos.e2e.cjs pasaron con PHP 8.3/MySQL 8 reales en la ejecución https://github.com/Davidhttp/NETX/actions/runs/47002471036 sobre d12a99664870e250bbc4ecb2c6f4ee18840b81fa. La migración también pasó dos ejecuciones consecutivas. El bloqueo de PHP en Windows sigue impidiendo arrancar la aplicación real en esta PC; la vista 18067 es ficticia y sin guardado. La aceptación de David/PO y la página independiente de teléfono siguen pendientes.

### 2 de diciembre de 2026 — Arranque real Windows y preparación para otra PC
Se identificó en CodeIntegrity que Smart App Control bloqueaba el PHP 8.4.27 sin firma en C:/php. Se instaló PHP.PHP.8.3 (8.3.37) mediante WinGet, con descarga oficial y hash verificado, y Windows permitió ejecutarlo. Se activaron pdo_mysql y mbstring y se configuraron sesiones locales. Se creó un respaldo privado antes de migrar la base existente. La base se conservó con sus tres cuentas y sin referidos ni reuniones ficticios. NETX real inició en 127.0.0.1:8000 y se verificó login y lectura por API. Pasaron las dos suites completas con PHP/MySQL locales en una base aislada. Se agregaron instalador CLI incremental, diagnóstico y creación segura de la primera cuenta, con prueba de instalación nueva y no restablecimiento de contraseñas. Se agregaron PREPARAR-NETX.cmd y ABRIR-NETX.cmd con lanzador PHP; no requieren habilitar archivos PowerShell. Se comprobó arranque de la instancia MySQL local al estar detenida. Las variantes PowerShell quedaron disponibles para entornos que permiten scripts. Se documentó la instalación en otra PC y la separación de bases locales. No se desactivaron Smart App Control, Defender, firewall ni políticas de PowerShell. No se modificó el servicio MySQL80 de la computadora ni se copiaron credenciales a GitHub. Los cambios continúan en feature/netx-funcional-cristal, pendientes de David; main no se fusionó.

### 2 de diciembre de 2026 — Aplicación dentro de un teléfono
El usuario autorizó la página independiente con marco de celular. Se creó frontend/celular.html con marco grafito, isla superior, indicadores decorativos y tamaños 360x740, 390x780 y 430x844. Un iframe de origen local reutiliza las pantallas, formularios y API reales; no hay copias de datos ni módulos duplicados. Se agregó el botón Vista celular en los encabezados de escritorio, oculto dentro del marco para evitar abrir teléfonos anidados. Se incluyeron selector de pantalla según rol, inicio, recarga, salida sin marco y ajuste del teléfono al espacio disponible. El marco es público y sin datos propios; el contenido conserva autenticación y permisos del servidor. Login y logout funcionan dentro del teléfono y comparten la sesión con el escritorio. Pasó tests/celular.e2e.cjs contra PHP/MySQL locales: seis pantallas, menú móvil, tres tamaños, alta real 201 desde el iframe, persistencia al recargar, duplicado 409, apertura desde escritorio y permisos del miembro. Se usó una base aislada: no se insertaron datos de prueba en la base de uso. Se agregaron las pruebas al workflow. Los cambios continúan en feature/netx-funcional-cristal y PR #31 para David; no se fusionó main.

### 2 de diciembre de 2026 — Cierre GNC y cumplimiento de la planeación entregada
Se revisaron los seis originales PDF/Word/PPT proporcionados sin modificarlos. El usuario aclaró que el producto debía ajustarse a la planeación ya entregada. Se corrigió el paso de 100 del importe de venta que impedía capturar valores normales, se validaron centavos en servidor y se agregaron Registrar negocio ganado, selector del referido, desglose trazable y acceso desde Dashboard. Los totales suman únicamente ventas cerradas como Ganado, conservando generador y receptor. No se agregaron ingresos ficticios a la base de uso.
Se completaron rotación automática de ponentes activos, asignación serializada y llenado de turnos conforme a las reglas, historial anual con filtros y reprogramación por intercambio de turnos entre reuniones abiertas. Se conserva el tema y se registra el movimiento sin modificar reuniones finalizadas. Se añadió seguimiento de ingresos originados en últimos doce meses en perfil/detalle. Se corrigió la gráfica para excluir reuniones futuras/programadas, el cómputo de faltas sin asistencia confirmada en sesiones finalizadas y el máximo configurable de dos faltas. Se corrigió además un cierre de modal demasiado rápido durante su animación y la pérdida del primer clic al cambiar el año del historial.
Se añadieron tests/negocio-ganado.e2e.cjs y tests/planeacion.e2e.cjs con PHP/MySQL reales y base desechable; documentación técnica en AUDITORIA_REQUISITOS.md. Los documentos entregados no se sustituyen ni se ajustan para justificar faltantes. El alcance comprometido es el MVP de veinte historias del plan, más las ampliaciones GNC/pipeline/cuota ya implementadas; los módulos marcados como evolución futura en dicho plan no se declaran completados. No se firma aceptación del PO ni se fusiona main.

Verificación adicional: se comprobó que los seis originales conservan sus hashes SHA-256. Las pruebas detectaron y corrigieron que el originadorId explícito se ignoraba si el nombre anterior decía Fundador, y que ordenar la rotación por fecha de sesión podía repetir ponentes al programar fuera de orden. La cola ahora usa la antigüedad del turno asignado. El seguimiento anual se probó con un originador real, no con una comparación de ceros.

Validación final local: pasaron consecutivamente las cinco suites operacion, referidos (CP-12/CP-13), celular, negocio-ganado y planeacion con PHP 8.3/MySQL 8 reales. Se reinició exclusivamente la base desechable netx_operacion_schema_test para evitar agotar giros con registros de ejecuciones anteriores. La base de uso no recibió esas pruebas. Pasaron sintaxis PHP/JavaScript y git diff --check.

### 2 de diciembre de 2026 — Respaldo del avance y cierre de jornada
Por instrucción del usuario se conserva el avance en feature/netx-funcional-cristal y PR #31, pendiente de revisión de David, sin fusionar main. La descripción del PR reúne el diseño Cristal, conexión PHP/MySQL, módulos operativos, arranque en Windows/otra PC, vista celular, Negocio ganado, ponencias, crecimiento, correcciones y pruebas realizadas.
Aclaración de alcance tras revisar el PowerPoint del profesor: no se declara terminado el producto completo. Quedan pendientes cuotas/cargos/pagos/estados de cuenta, flujo completo de sanciones e historial, notificaciones generales y correo, funciones y tableros para los roles adicionales, registro de invitados por miembros y revisión del alcance restante de invitados/capacidad/reportes. Falta contrastar exhaustivamente cada requisito, validar criterios con el PO y resolver si el profesor acepta demostración local, pues su presentación solicita acceso por Internet. La planeación del equipo difiere parte de ese alcance; no se supone que el profesor haya aprobado esa exclusión. Los documentos originales permanecen intactos. Se detiene el desarrollo de nuevas funciones por hoy y se respalda lo implementado.

### 2 de diciembre de 2026 — Ampliación de los pendientes del PowerPoint
El usuario solicitó completar los módulos faltantes y eligió buzón de correo local. Se incorporaron seis pantallas con el diseño Cristal: Cuotas y Estado de Cuenta, Cumplimiento, Invitados y Prospectos, Avisos y Buzón, Reportes y Desempeño, y Usuarios y Permisos. Se amplió el menú y la selección de páginas del teléfono; se conservaron sesión, datos compartidos y colores existentes.
Se agregaron migraciones incrementales 003_gestion, 004_asistencia y 005_visitas, sin reiniciar datos de uso. Finanzas conserva importes en centavos, conceptos por periodicidad/vigencia, cargos únicos por socio/concepto/periodo, abonos parciales, clave idempotente, control transaccional de sobrepago, saldo/vencidos, anulaciones con motivo y CSV propio. No se implementó pasarela bancaria: el registro es manual, como permite el reto.
Cumplimiento evalúa faltas y adeudos, propone niveles con evidencia y umbrales configurables, y permite resolución por administración/presidencia. Suspensión/baja requieren ratificación; revocar respeta otras sanciones, giro y cupo. Se conserva responsable, fecha, regla, motivo y resolución. La auditoría tiene cadena SHA-256, consulta/verificación y triggers MySQL contra UPDATE/DELETE; no registra contraseñas.
Se agregaron administración general, presidencia, invitado y prospecto con matriz RBAC. Los visitantes tienen portal limitado y registro de su visita; los socios pueden invitar con cupo. Se controla capacidad total incluyendo socios e invitados, sin doble reserva al convertir a socio. La incorporación reutiliza la cuenta visitante, conserva al anfitrión como originador y permite elegir giro disponible. Se mantiene asistencia separada del estatus de incorporación. Altas/reactivaciones no sobrepasan cupo de reuniones abiertas. El historial de visitas sigue accesible al socio convertido aunque actualice su correo.
Se agregaron puntualidad, causa y observaciones de asistencia; capacidad y minutos por actividad de agenda; duración/material de capacitación. Reportes incluye indicadores por periodo y rol, historial de capacitación y pitch/asistencia, exportaciones y un índice configurable con pesos que suman 100. Las metas se muestran como metas, no como ingresos de ejemplo. Los socios no consultan finanzas, incidencias, correo ni referidos ajenos fuera de sus permisos.
Los avisos cubren reuniones, ponentes, asistencia, referidos, GNC, invitados, cuotas y cumplimiento. Hay preferencias y lectura, buzón local con archivo .eml y procesador CLI para recordatorios sin navegador; no se instaló una tarea permanente. Se incluyó PHPMailer 7.2.0 desde su repositorio oficial con licencia para SMTP configurable mediante .env privado. La prueba SMTP se entregó únicamente hacia un receptor en 127.0.0.1. No se envió correo a Internet.
Pasaron ocho suites locales con PHP 8.3/MySQL 8 reales: instalación nueva/migración repetida, operación, referidos, teléfono, GNC, planeación, gestión ampliada y SMTP/auditoría. Se probaron formularios, permisos, privacidad, centavos, reintentos, pagos concurrentes, cupo, conversión, suspensión/revocación, buzón, índice, CSV y triggers. Diez consultas concurrentes respondieron correctamente en 218 ms totales en esta PC; no es una certificación de carga de producción. También se revisaron doce pantallas en Edge sin errores JS y rutas privadas protegidas. Se corrigieron colisión de nombre id en formularios y desbordamiento móvil de mensajes largos. Pasaron sintaxis PHP/JS y diff --check.
Se creó respaldo privado antes de migrar la base de uso y se conservaron sus registros; cargos, pagos, conceptos y visitas de prueba se crearon solo en una base aislada. Se revisó visualmente la pantalla real de finanzas con importes cero. Se añadió RETO_FUNCIONAL.md y se actualizó la documentación técnica; los originales PDF/Word/PPT permanecen intactos. Se mantiene operación local/buzón local: no se publicó hosting, no se enviaron correos externos ni se aprobó/fusionó main. La revisión final corresponde a David, PO y profesor.
