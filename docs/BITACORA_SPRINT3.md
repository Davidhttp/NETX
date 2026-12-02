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

1. Habilitar escritura de la conexión o publicar con un Git autenticado; revisar y fusionar PR con Diego/David.
2. Aceptación CP-12/CP-13 por el PO y revisión de la propuesta visual por el usuario.
3. Actualizar etiquetas, prioridad, estimación y tablero de #28/#29 según aceptación del equipo.
4. Completar el Daily Scrum Log histórico con participantes, fechas, impedimentos y acuerdos reales proporcionados por el equipo. Este registro técnico no inventa esas reuniones.
