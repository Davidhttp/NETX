# Bitácora de Ceremonias Diarias (Daily Scrum Log) — Sprint 1

**Instituto Tecnológico de Morelia**  
**Tecnológico Nacional de México (TecNM)** · Departamento de Sistemas y Computación · Ingeniería de Software  

**Proyecto:** NETX — Plataforma de Gestión de Networking Empresarial  
**Registro:** Registro Oficial de Inspección, Sincronización y Remoción de Impedimentos  
**Ciclo:** Agosto – Diciembre 2026 | **Sprint 1:** 12 al 25 de octubre de 2026 | **Emisión:** 25 de octubre de 2026  
**Docente Titular y Evaluador:** Dr. Claudio Ernesto Florián Arenas  

**Equipo Scrum (100% Asistencia):**
- **David Heredia Tapia** — Scrum Master
- **Diego Uriel Méndez Rodríguez** — Product Owner
- **Alberto Montoya Arriaga** — Developer (Backend & BD)
- **Brayan Ramiro Reyes Cárdenas** — Developer (Frontend & UI)

---

## 1. Resumen Ejecutivo y Gobernanza del Sprint 1

### 1.1 Propósito de la Bitácora Oficial
El presente documento constituye el registro de auditoría metodológica y evidencia empírica de las **9 sesiones de Daily Scrum** ejecutadas durante el **Sprint 1** del proyecto **NETX — Plataforma de Gestión de Networking Empresarial (Versión 1.0)**. Su objetivo es demostrar la aplicación rigurosa del marco de trabajo Scrum por parte de los cuatro integrantes del equipo, documentando la inspección diaria del progreso hacia el *Sprint Goal*, la trazabilidad de las **10 tareas técnicas fundacionales (`T-03` a `T-12`)** y las **9 Historias de Usuario comprometidas (`HU-01` a `HU-09`)**, así como las decisiones arquitectónicas y de desbloqueo tomadas en tiempo real.

> **Meta del Sprint 1 (Sprint Goal):** "Entregar un incremento funcional operativo que permita la autenticación segura por roles, la configuración paramétrica de las reglas operativas del capítulo y el registro integral de miembros con validación estricta de exclusividad de giros comerciales, respaldado por una base de datos relacional normalizada y una interfaz web responsive estructurada en Bootstrap 5."

### 1.2 Tabla de Cifras Clave y Métricas de Ejecución del Sprint 1

| Parámetro / Indicador del Sprint 1 | Valor Oficial Registrado | Observaciones y Evidencia Verificable |
|---|---|---|
| **Ventana Temporal del Sprint 1** | 12 al 25 de octubre de 2026 | 2 semanas académicas completas (14 días calendario). |
| **Sesiones de Daily Scrum Realizadas** | 9 sesiones formales (Dailies 1 a 9) | Celebradas de martes 13 a viernes 23 de octubre (`09:00` a `09:15 hrs`). |
| **Índice de Asistencia y Puntualidad** | 100% (4 de 4 integrantes) | Participación activa de Scrum Master, Product Owner y Developers. |
| **Alcance Funcional Comprometido** | 32 Story Points (9 HUs) | M1 Acceso y Reglas (`HU-01` a `HU-05`: 16 pts) y M2 Membresía (`HU-06` a `HU-09`: 16 pts). |
| **Tareas Técnicas Ejecutadas** | 10 Tareas (`T-03` a `T-12`) | 82 horas hombre de ingeniería (Git, SQL DDL, Bootstrap 5, Figma, Backend PDO). |
| **Evidencia Tangible en Ejecución Local** | `http://127.0.0.1:5500/frontend/index.html` | Esqueleto responsivo Bootstrap 5, paleta azul TecNM, Header "Capítulo Morelia", Sidebar, tarjetas de acceso rápido y footer institucional. |
| **Repositorio Oficial y Gobernanza** | `https://github.com/Davidhttp/NETX` | Rama `main` protegida, flujo Feature Branching y revisión de PRs al 100%. |

### 1.3 Metodología del Daily Scrum y Protocolo de Remoción de Impedimentos
Todas las sesiones se rigieron bajo un bloque de tiempo estricto (*time-box*) de **15 minutos**, moderadas por el Scrum Master **David Heredia Tapia**. La dinámica operativa aplicó tres pilares obligatorios:

1. **Inspección Estructurada por las 3 Preguntas Clave:** Cada integrante expuso de manera concreta y verificable: (1) *¿Qué logré ayer para acercarnos al Sprint Goal?*, (2) *¿Qué haré hoy para impulsar el incremento?* y (3) *¿Qué impedimentos técnicos o metodológicos bloquean mi avance?*
2. **Sincronización en Vivo del Tablero Kanban (GitHub Projects):** Al cierre de las intervenciones, el Scrum Master actualizó el flujo de tarjetas a través de las columnas `Backlog → Ready for Sprint → In Progress → In Review / QA → Done`, cuidando que ningún desarrollador excediera el límite WIP de 2 tareas simultáneas.
3. **Protocolo de Remoción Inmediata de Impedimentos:** Cuando se detectó una duda de diseño relacional, ruta de archivos o conflicto en Git, el Scrum Master agendó micro-sesiones técnicas posteriores al Daily (de 15 a 30 minutos) entre los involucrados directos, garantizando que ningún bloqueo permaneciera activo por más de 24 horas.

---

## 2. Registro Cronológico Oficial de los 9 Daily Scrums

### 2.1 Daily Scrum #1 — Martes 13 de octubre de 2026
- **Horario (Time-box):** `09:00 - 09:15 hrs` (15 min) · **Moderador:** David Heredia Tapia · **Asistencia:** `100% (4/4)`
- **Objetivo del Día y Foco del Sprint Goal:** Configuración de gobernanza en GitHub, inicio del modelado físico SQL DDL, homologación de entornos locales y arranque de wireframes en Figma.

| Integrante y Rol | 1. ¿Qué logré ayer? | 2. ¿Qué haré hoy? | 3. ¿Qué impedimentos tengo? |
|---|---|---|---|
| **David Heredia Tapia** *(Scrum Master)* | Concluí la ceremonia de Sprint Planning 1 del lunes 12 de octubre, congelando el Sprint Backlog en 32 puntos. Ejecuté y cerré la tarea técnica `T-03` enviando las invitaciones oficiales de colaboración en el repositorio `https://github.com/Davidhttp/NETX` a Diego, Alberto y Brayan, verificando sus permisos de escritura y llaves SSH. | Redactaré íntegramente el manual colaborativo y estándar de codificación en el archivo raíz `CONTRIBUTING.md` (`T-04`), definiendo la política de ramas `feature/*` y el formato de Conventional Commits. | Ningún impedimento en la configuración de GitHub; únicamente requiero que todos acepten la invitación antes del mediodía para activar las reglas de protección de la rama `main`. |
| **Diego Uriel Méndez Rodríguez** *(Product Owner)* | Formalicé en el tablero de GitHub Projects las tarjetas de las 9 Historias de Usuario (`HU-01` a `HU-09`) con sus respectivos criterios de aceptación en formato Gherkin validados durante el Sprint Planning. | Iniciaré el diseño de los wireframes de alta fidelidad en Figma (`T-10`), priorizando la vista de inicio de sesión (`HU-01`, `HU-02`) y el layout maestro del panel de administración para entregar especificaciones visuales tempranas a Brayan. | Necesito confirmar con Alberto los campos exactos de la tabla de miembros y reglas del capítulo para que los formularios de Figma coincidan bit a bit con el esquema SQL. |
| **Alberto Montoya Arriaga** *(Developer BD/BE)* | Analicé el modelo entidad-relación preliminar de la ERS v1.1 e identifiqué las llaves primarias, foráneas y restricciones de integridad necesarias para soportar los módulos M1 (Acceso y Reglas) y M2 (Membresía). | Arrancaré la codificación del script DDL SQL `database/01_schema_ddl.sql` (`T-05`), definiendo las tablas fundacionales: `roles`, `usuarios`, `reglas_capitulo`, `categorias_giros` y `miembros` con motor InnoDB y juego de caracteres `utf8mb4`. | Tengo dudas puntuales sobre el tipo de dato óptimo para almacenar los parámetros del cronómetro de pitch en `reglas_capitulo` y cómo estructurar el índice `UNIQUE` para que la exclusividad de giros (`HU-07`) solo aplique a miembros con estatus `'Activo'`. |
| **Brayan Ramiro Reyes Cárdenas** *(Developer FE/UI)* | Participé en la descomposición técnica del Sprint Backlog y preparé mi estación de trabajo instalando Visual Studio Code, la extensión Live Server (puerto 5500) y las herramientas de inspección móvil de navegador. | Ejecutaré la tarea `T-06` homologando mi entorno local junto con el equipo y revisaré a detalle los requerimientos de maquetación responsiva con Bootstrap 5 para preparar la estructura de carpetas de `frontend/`. | A la espera de que Diego defina los códigos hexadecimales exactos de la paleta corporativa en Figma para no usar colores provisionales en las hojas de estilo. |

- **Tablero Kanban al cierre:** `Ready`: 15 tarjetas (`HU-01`–`HU-09`, `T-06`–`T-09`, `T-11`, `T-12`) | `In Progress`: 3 tarjetas (`T-04`, `T-05`, `T-10`) | `In Review / QA`: 0 tarjetas | `Done`: 1 tarjeta (`T-03` Invitaciones GitHub).
- **Acuerdos y Acciones de Remoción de Impedimentos (Scrum Master):** El Scrum Master agendó una micro-sesión técnica a las `11:30 hrs` entre Diego y Alberto para acordar que los tiempos de pitch y ponencias se almacenen como enteros expresados en segundos/minutos en `reglas_capitulo`, y que la exclusividad de giros se valide mediante índice compuesto y verificación transaccional en el servicio de dominio.

---

### 2.2 Daily Scrum #2 — Miércoles 14 de octubre de 2026
- **Horario (Time-box):** `09:00 - 09:15 hrs` (15 min) · **Moderador:** David Heredia Tapia · **Asistencia:** `100% (4/4)`
- **Objetivo del Día y Foco del Sprint Goal:** Cierre del estándar `CONTRIBUTING.md`, conclusión del esquema SQL relacional (`T-05`) y arranque del esqueleto HTML5 con Bootstrap 5 (`T-07`).

| Integrante y Rol | 1. ¿Qué logré ayer? | 2. ¿Qué haré hoy? | 3. ¿Qué impedimentos tengo? |
|---|---|---|---|
| **David Heredia Tapia** *(Scrum Master)* | Concluí la redacción del archivo oficial `CONTRIBUTING.md` (`T-04`) e hice el merge inicial en la rama `main`. Además, apoyé en la homologación de clientes Git y credenciales locales en las máquinas de los cuatro integrantes (`T-06`). | Verificaré la correcta importación del script SQL de Alberto en los motores locales MySQL/MariaDB del equipo y configuraré las plantillas de Pull Request en `.github/pull_request_template.md`. | Sin bloqueos operativos; todas las cuentas de GitHub están sincronizadas. |
| **Diego Uriel Méndez Rodríguez** *(Product Owner)* | Cerré los wireframes de alta fidelidad en Figma para la pantalla de Login (escritorio y móvil) y la estructura del contenedor principal (Header + Sidebar + Área de trabajo), avanzando un 60% en la tarea `T-10`. | Entregaré a Brayan la especificación oficial de la paleta de colores institucionales (azul primario `#1F4E79`, gris de fondo `#F4F6F9`, acentos semánticos) y concluiré los wireframes de las vistas de Gestión de Miembros y Configuración de Reglas. | Ningún impedimento; la alineación de campos con el modelo SQL de Alberto quedó resuelta ayer. |
| **Alberto Montoya Arriaga** *(Developer BD/BE)* | Terminé la codificación y prueba local del script `database/01_schema_ddl.sql` y el catálogo semilla `database/02_seed_catalogs.sql` (`T-05`), dejando creadas las tablas `roles`, `usuarios`, `reglas_capitulo`, `categorias_giros` y `miembros` sin errores de sintaxis ni de llaves foráneas. | Iniciaré la tarea `T-11` construyendo la arquitectura base del backend en `backend/config/database.php` mediante una clase singleton con PDO y manejo de excepciones para asegurar conexiones limpias a MySQL. | Ninguno en base de datos; únicamente requiero acordar con Brayan la estructura JSON de respuesta para las peticiones del frontend. |
| **Brayan Ramiro Reyes Cárdenas** *(Developer FE/UI)* | Completé la configuración y homologación de mi entorno local de desarrollo (`T-06`), verificando el servidor Live Server en el puerto 5500 y la estructura inicial del directorio `frontend/`. | Arrancaré formalmente la tarea `T-07` creando el archivo maestro `frontend/index.html` con HTML5 semántico e integrando Bootstrap 5.3 para estructurar el contenedor principal responsivo. | Detecté un detalle menor con las rutas relativas de los archivos estáticos (`assets/css/` y `assets/js/`) cuando se abre el proyecto desde la raíz frente a cuando se sirve desde la subcarpeta `frontend/` en Live Server. |

- **Tablero Kanban al cierre:** `Ready`: 11 tarjetas (`HU-01`–`HU-09`, `T-08`, `T-09`, `T-12`) | `In Progress`: 3 tarjetas (`T-07`, `T-10`, `T-11`) | `In Review / QA`: 1 tarjeta (`T-05` en validación SQL) | `Done`: 4 tarjetas (`T-03`, `T-04`, `T-06`).
- **Acuerdos y Acciones de Remoción de Impedimentos (Scrum Master):** El Scrum Master y Brayan estandarizaron la configuración del workspace de VS Code para que Live Server apunte de forma consistente a la raíz del repositorio y se utilicen rutas relativas limpias desde `frontend/index.html` (`http://127.0.0.1:5500/frontend/index.html`). Asimismo, David validó la ejecución del script `01_schema_ddl.sql` moviendo `T-05` a Done al final de la mañana.

---

### 2.3 Daily Scrum #3 — Jueves 15 de octubre de 2026
- **Horario (Time-box):** `09:00 - 09:15 hrs` (15 min) · **Moderador:** David Heredia Tapia · **Asistencia:** `100% (4/4)`
- **Objetivo del Día y Foco del Sprint Goal:** Definición de la hoja de estilos corporativa (`T-08`), construcción del Header institucional, cierre de wireframes Figma (`T-10`) y primer commit en ramas personales (`T-12`).

| Integrante y Rol | 1. ¿Qué logré ayer? | 2. ¿Qué haré hoy? | 3. ¿Qué impedimentos tengo? |
|---|---|---|---|
| **David Heredia Tapia** *(Scrum Master)* | Validé en las cuatro estaciones de trabajo la importación exitosa de `01_schema_ddl.sql` y `02_seed_catalogs.sql`, dando por cerrada la tarea `T-05`. Configuré las etiquetas (`labels`) por módulo y prioridad en GitHub Projects. | Supervisaré la ejecución de la tarea colectiva `T-12`, verificando que cada integrante cree su rama siguiendo el estándar `feature/HU-XX-descripcion` y realice su primer commit bajo Conventional Commits. | Ningún impedimento; el flujo de trabajo en Git opera sin contratiempos. |
| **Diego Uriel Méndez Rodríguez** *(Product Owner)* | Concluí al 100% los wireframes finales en Figma (`T-10`) incluyendo el modal de alta de miembros, los filtros por giro/estatus y la pantalla de parámetros del capítulo. | Realizaré una revisión visual temprana junto a Brayan sobre el encabezado y menú lateral en construcción para validar que respeten las proporciones y la jerarquía tipográfica del diseño. | Sin bloqueos; los diseños de las 9 historias del Sprint 1 están listos y publicados. |
| **Alberto Montoya Arriaga** *(Developer BD/BE)* | Implementé la clase de conexión `backend/config/database.php` con PDO y parámetros seguros (`ATTR_ERRMODE => ERRMODE_EXCEPTION`, `ATTR_DEFAULT_FETCH_MODE => FETCH_ASSOC`), avanzando un 70% en la tarea `T-11`. | Concluiré `T-11` creando la estructura base de controladores y modelos (`User.php`), y subiré mi primer commit formal en la rama `feature/T-11-backend-core` para cumplir con `T-12`. | Ningún impedimento técnico; las pruebas de conexión local a MySQL responden en menos de 15 ms. |
| **Brayan Ramiro Reyes Cárdenas** *(Developer FE/UI)* | Concluí la estructura base de `frontend/index.html` con la rejilla de Bootstrap 5 (`T-07`) y corregí definitivamente las rutas de archivos estáticos en Live Server. | Ejecutaré la tarea `T-08` creando `frontend/assets/css/styles.css` con variables CSS para la paleta corporativa (azul institucional `#1F4E79`, secundario `#2E75B6`, fondo claro y tipografía homogénea), e iniciaré `T-09` construyendo el Header superior con el identificador `'Capítulo Morelia'` y el selector de perfil de usuario. | Ninguno bloqueante; entorno local homologado al 100%. |

- **Tablero Kanban al cierre:** `Ready`: 9 tarjetas (`HU-01`–`HU-09`) | `In Progress`: 4 tarjetas (`T-08`, `T-09`, `T-11`, `T-12`) | `In Review / QA`: 0 tarjetas | `Done`: 6 tarjetas (`T-03`, `T-04`, `T-05`, `T-06`, `T-07`, `T-10`).
- **Acuerdos y Acciones de Remoción de Impedimentos (Scrum Master):** Al no presentarse impedimentos bloqueantes, se acordó realizar el corte de commits de `T-12` a las `18:00 hrs` para dejar verificada la trazabilidad de ramas personales en el repositorio remoto antes del viernes.

---

### 2.4 Daily Scrum #4 — Viernes 16 de octubre de 2026
- **Horario (Time-box):** `09:00 - 09:15 hrs` (15 min) · **Moderador:** David Heredia Tapia · **Asistencia:** `100% (4/4)`
- **Objetivo del Día y Foco del Sprint Goal:** Cierre de componentes maestros de navegación Header/Sidebar (`T-09`), validación de la vista principal en Live Server y arranque de autenticación (`HU-01` y `HU-02`).

| Integrante y Rol | 1. ¿Qué logré ayer? | 2. ¿Qué haré hoy? | 3. ¿Qué impedimentos tengo? |
|---|---|---|---|
| **David Heredia Tapia** *(Scrum Master)* | Audité el repositorio remoto confirmando que los cuatro integrantes crearon sus ramas de trabajo y registraron sus commits iniciales conforme al estándar, cerrando exitosamente las tareas `T-08`, `T-11` y `T-12`. | Revisaré y fusionaré el Pull Request de Brayan correspondiente al esqueleto visual completo del frontend (`T-09`) hacia la rama `main` tras el visto bueno del Product Owner. | Ningún impedimento reportado. |
| **Diego Uriel Méndez Rodríguez** *(Product Owner)* | Validé los estilos aplicados en `styles.css` (`T-08`), comprobando que el contraste cromático y los tamaños de fuente cumplen con los criterios de legibilidad de la ERS. | Inspeccionaré en vivo desde el navegador local (`http://127.0.0.1:5500/frontend/index.html`) el incremento visual terminado por Brayan (Header, Sidebar, tarjetas de acceso y footer) para aprobar el cierre de las tareas de infraestructura UI. | Ningún bloqueo; todo listo para iniciar la validación funcional de las historias de usuario de acceso. |
| **Alberto Montoya Arriaga** *(Developer BD/BE)* | Cerré la tarea `T-11` dejando operativa la arquitectura MVC modular del backend y la conexión PDO probada. | Iniciaré el desarrollo de `HU-01` (Login con correo y contraseña) y `HU-02` (Rechazo de credenciales inválidas) en la rama `feature/HU-01-02-autenticacion`, implementando `AuthController.php`, verificación de contraseñas con `password_verify()` (bcrypt) y manejo de variables de sesión por rol. | Sin impedimentos; tengo listos los usuarios semilla con hashes bcrypt en `03_seed_test_data.sql` para probar todos los roles. |
| **Brayan Ramiro Reyes Cárdenas** *(Developer FE/UI)* | Finalicé la hoja de estilos `assets/css/styles.css` (`T-08`) y avancé un 85% en el desarrollo del Header y Sidebar colapsable (`T-09`). | Concluiré al 100% la tarea `T-09` en `frontend/index.html` integrando el menú lateral con los accesos a *Panel, Miembros, Reglas, Reuniones y Referidos*, el banner informativo de enlace de métricas hacia el Sprint 4 (`HU-28`), las tarjetas de acceso rápido a `'Miembros'` y `'Reglas del capítulo'`, y el pie de página institucional `NETX · Instituto Tecnológico de Morelia · 2026`. Además, maquetaré el formulario de `views/login.php`. | Ninguno; abriré el Pull Request del layout base hoy mismo al mediodía. |

- **Tablero Kanban al cierre:** `Ready`: 7 tarjetas (`HU-03`–`HU-09`) | `In Progress`: 2 tarjetas (`HU-01`, `HU-02`) | `In Review / QA`: 1 tarjeta (`T-09` en revisión final PO) | `Done`: 9 tarjetas (`T-03`–`T-08`, `T-10`–`T-12`).
- **Acuerdos y Acciones de Remoción de Impedimentos (Scrum Master):** Diego verificó en `http://127.0.0.1:5500/frontend/index.html` el layout responsivo completo y aprobó `T-09`, con lo cual las **10 tareas técnicas fundacionales (`T-03` a `T-12`)** quedaron completadas al 100%. Se acordó una sincronización asíncrona el sábado 17 de octubre entre Alberto y Brayan para conectar la vista de Login con `AuthController.php`.

---

### 2.5 Daily Scrum #5 — Lunes 19 de octubre de 2026
- **Horario (Time-box):** `09:00 - 09:15 hrs` (15 min) · **Moderador:** David Heredia Tapia · **Asistencia:** `100% (4/4)`
- **Objetivo del Día y Foco del Sprint Goal:** Validación y cierre de autenticación (`HU-01` y `HU-02`) y arranque del módulo de configuración paramétrica de reglas del capítulo (`HU-03`, `HU-04` y `HU-05`).

| Integrante y Rol | 1. ¿Qué logré ayer? | 2. ¿Qué haré hoy? | 3. ¿Qué impedimentos tengo? |
|---|---|---|---|
| **David Heredia Tapia** *(Scrum Master)* | Durante el fin de semana supervisé la integración entre la vista de login y el backend de autenticación, revisando el Pull Request en GitHub y verificando que no existieran conflictos con la rama `main`. | Coordinaré la sesión de validación de `HU-01` y `HU-02` con el Product Owner para mover ambas tarjetas a `'Done'` (sumando los primeros 8 Story Points) y habilitaré el paso a `'In Progress'` de `HU-03`, `HU-04` y `HU-05`. | Ningún impedimento; la velocidad del equipo va alineada al plan. |
| **Diego Uriel Méndez Rodríguez** *(Product Owner)* | Revisé preliminarmente el comportamiento del formulario de login en dispositivos móviles y escritorio, comprobando que los mensajes de alerta de error no revelan si el fallo fue en el correo o en la contraseña. | Ejecutaré hoy las pruebas formales de aceptación Gherkin sobre `HU-01` (acceso válido por rol Administrador, Coordinador y Miembro) y `HU-02` (bloqueo de credenciales inválidas y usuarios inactivos) para firmar su Definition of Done. | Sin bloqueos. |
| **Alberto Montoya Arriaga** *(Developer BD/BE)* | Concluí al 100% los endpoints de `AuthController.php` y el modelo `User.php` para `HU-01` y `HU-02`, incluyendo regeneración de ID de sesión por seguridad y cierre de sesión limpio. | Iniciaré el desarrollo de backend para `HU-03` (Configurar mínimo de referidos), `HU-04` (Configurar inasistencias permitidas) y `HU-05` (Configurar duración de pitch y presentaciones), creando `ChapterRule.php` y `RulesController.php` para leer y actualizar la tabla `reglas_capitulo`. | Ningún impedimento técnico; las validaciones de rangos numéricos enteros positivos están claras. |
| **Brayan Ramiro Reyes Cárdenas** *(Developer FE/UI)* | Completé la conexión del formulario en `frontend/views/login.php` con el backend de Alberto, mostrando alertas estilizadas con Bootstrap 5 ante intentos fallidos (`HU-02`) y redirigiendo al panel principal tras un acceso exitoso (`HU-01`). | Maquetaré la vista `frontend/views/config/rules.php` conectada desde la tarjeta de acceso rápido `'Reglas del capítulo'` y el Sidebar, disponiendo controles numéricos con validación cliente para `HU-03`, `HU-04` y `HU-05`. | Ningún impedimento. |

- **Tablero Kanban al cierre:** `Ready`: 4 tarjetas (`HU-06`–`HU-09`) | `In Progress`: 3 tarjetas (`HU-03`, `HU-04`, `HU-05`) | `In Review / QA`: 2 tarjetas (`HU-01`, `HU-02` en QA/PO) | `Done`: 10 tarjetas técnicas (`T-03` a `T-12`).
- **Acuerdos y Acciones de Remoción de Impedimentos (Scrum Master):** A las `10:30 hrs`, Diego certificó el cumplimiento del 100% de los criterios de aceptación de `HU-01` (5 pts) y `HU-02` (3 pts); David fusionó el PR a `main` y movió ambas historias a la columna `Done`.

---

### 2.6 Daily Scrum #6 — Martes 20 de octubre de 2026
- **Horario (Time-box):** `09:00 - 09:15 hrs` (15 min) · **Moderador:** David Heredia Tapia · **Asistencia:** `100% (4/4)`
- **Objetivo del Día y Foco del Sprint Goal:** Cierre e integración de reglas del capítulo (`HU-03`, `HU-04` y `HU-05`) y arranque del padrón de miembros y exclusividad de giros (`HU-06` y `HU-07`).

| Integrante y Rol | 1. ¿Qué logré ayer? | 2. ¿Qué haré hoy? | 3. ¿Qué impedimentos tengo? |
|---|---|---|---|
| **David Heredia Tapia** *(Scrum Master)* | Consolidé en `main` el módulo de autenticación y actualicé las métricas de avance del Sprint (8 de 32 puntos completados). Verifiqué el cumplimiento de los estándares de comentarios en `AuthController.php`. | Revisaré el Pull Request conjunto de las historias `HU-03`, `HU-04` y `HU-05` y facilitaré la sesión de programación en pares entre Alberto y Brayan para abordar la regla crítica de exclusividad de giros (`HU-07`). | Ningún impedimento. |
| **Diego Uriel Méndez Rodríguez** *(Product Owner)* | Aprobé formalmente `HU-01` y `HU-02`. Además, preparé los casos de prueba para validar la persistencia de los parámetros del capítulo (mínimo 2 referidos semanales, máximo 2 faltas sin suplente, 2 minutos de pitch y 10 minutos de presentación central). | Validaré hoy mismo en el entorno local la vista de Configuración de Reglas (`HU-03`, `HU-04`, `HU-05`) comprobando que solo el rol Administrador pueda modificar los parámetros y que los cambios queden guardados en MySQL. | Sin bloqueos. |
| **Alberto Montoya Arriaga** *(Developer BD/BE)* | Terminé la codificación de `RulesController.php` y `ChapterRule.php`, implementando la lectura y actualización transaccional de los parámetros de `HU-03`, `HU-04` y `HU-05` con restricción de rol Administrador. | Arrancaré la codificación de `Member.php`, `MemberController.php` y el servicio de dominio `ExclusivityService.php` para soportar el alta de nuevos miembros (`HU-06`) y la validación de exclusividad de giros comerciales (`HU-07`). | Debemos cuidar la condición de carrera o estados mixtos cuando un miembro anterior tuvo el mismo giro pero hoy está en estatus `'Baja'`; el candado solo debe bloquear si existe otro miembro con estatus `'Activo'` o `'Suspendido'` según la regla `RN-MEM-01`. |
| **Brayan Ramiro Reyes Cárdenas** *(Developer FE/UI)* | Concluí la vista `frontend/views/config/rules.php` e integré las peticiones hacia `RulesController.php`, mostrando notificaciones de confirmación al guardar cambios en `HU-03`, `HU-04` y `HU-05`. | Iniciaré la construcción de la vista maestra de Gestión de Miembros (`frontend/views/members/index.php`), maquetando la barra de búsqueda, los filtros por Giro y Estatus, la tabla de socios y el modal interactivo `+ Agregar Miembro` para `HU-06`. | Ningún impedimento; los componentes de Bootstrap 5 responden adecuadamente en pantallas móviles. |

- **Tablero Kanban al cierre:** `Ready`: 2 tarjetas (`HU-08`, `HU-09`) | `In Progress`: 2 tarjetas (`HU-06`, `HU-07`) | `In Review / QA`: 3 tarjetas (`HU-03`, `HU-04`, `HU-05` en QA/PO) | `Done`: 12 tarjetas (`T-03`–`T-12`, `HU-01`, `HU-02`).
- **Acuerdos y Acciones de Remoción de Impedimentos (Scrum Master):** Diego confirmó el criterio de negocio para `HU-07`: un giro comercial se considera ocupado si pertenece a un miembro con estatus `'Activo'` o `'Suspendido'` (ya que la suspensión es temporal); únicamente cuando un miembro pasa a `'Baja'` definitiva el giro queda libre para ser asignado a un nuevo ingreso. Asimismo, por la tarde Diego aprobó `HU-03`, `HU-04` y `HU-05` (8 puntos adicionales).

---

### 2.7 Daily Scrum #7 — Miércoles 21 de octubre de 2026
- **Horario (Time-box):** `09:00 - 09:15 hrs` (15 min) · **Moderador:** David Heredia Tapia · **Asistencia:** `100% (4/4)`
- **Objetivo del Día y Foco del Sprint Goal:** Implementación intensiva de la exclusividad de giros comerciales (`HU-07`) y arranque de edición y baja/suspensión de miembros (`HU-08` y `HU-09`).

| Integrante y Rol | 1. ¿Qué logré ayer? | 2. ¿Qué haré hoy? | 3. ¿Qué impedimentos tengo? |
|---|---|---|---|
| **David Heredia Tapia** *(Scrum Master)* | Fusioné a `main` el Pull Request de configuración de reglas del capítulo tras la aprobación del Product Owner, alcanzando 16 de los 32 Story Points del Sprint (100% del Módulo 1 completado). | Apoyaré en la resolución de un conflicto menor de líneas en las rutas de navegación de miembros y supervisaré las pruebas unitarias del servicio `ExclusivityService.php`. | Sin impedimentos bloqueantes. |
| **Diego Uriel Méndez Rodríguez** *(Product Owner)* | Certifiqué el cumplimiento del DoD para `HU-03`, `HU-04` y `HU-05`. Elaboré una matriz de datos de prueba con 10 miembros de distintos giros (Marketing, TI, Legal, Contabilidad, Inmobiliaria) para estresar la validación de exclusividad. | Ejecutaré pruebas preliminares sobre el formulario de registro de miembros (`HU-06`) e intentaré forzar registros con categorías duplicadas para verificar el bloqueo de `HU-07` tanto en interfaz como en backend. | Ningún impedimento. |
| **Alberto Montoya Arriaga** *(Developer BD/BE)* | Implementé el método de inserción en `Member.php` (`HU-06`) y codifiqué en `ExclusivityService.php` la consulta de verificación previa que impide registrar o activar un miembro si el `id_categoria` ya está asignado a un socio activo/suspendido (`HU-07`). | Codificaré los métodos de actualización de datos de miembro (`HU-08`) y el cambio de estado a `'Suspendido'` o `'Baja'` (`HU-09`) dentro de `MemberController.php`, asegurando que al editar el giro de un socio existente también se ejecute el validador de exclusividad. | Se presentó un pequeño conflicto de merge en el archivo de rutas del controlador al sincronizar la rama de frontend, pero lo resolveremos terminando el Daily. |
| **Brayan Ramiro Reyes Cárdenas** *(Developer FE/UI)* | Dejé lista la tabla principal en `frontend/views/members/index.php` y el formulario modal de alta (`HU-06`), poblando dinámicamente el selector de categorías empresariales e indicando visualmente cuáles giros ya se encuentran ocupados (`HU-07`). | Maquetaré los botones de acción por fila en la tabla de miembros (íconos de editar y dar de baja/suspender) junto con sus modales de confirmación para `HU-08` y `HU-09`. | Ninguno; el ajuste de rutas con Alberto quedará listo en 10 minutos. |

- **Tablero Kanban al cierre:** `Ready`: 0 tarjetas | `In Progress`: 2 tarjetas (`HU-08`, `HU-09`) | `In Review / QA`: 2 tarjetas (`HU-06`, `HU-07` en integración) | `Done`: 15 tarjetas (`T-03`–`T-12`, `HU-01`–`HU-05`).
- **Acuerdos y Acciones de Remoción de Impedimentos (Scrum Master):** David asistió a Alberto y Brayan a las `09:20 hrs` para resolver de forma limpia el conflicto de merge en el controlador, restableciendo la sincronización entre ramas en menos de 15 minutos.

---

### 2.8 Daily Scrum #8 — Jueves 22 de octubre de 2026
- **Horario (Time-box):** `09:00 - 09:15 hrs` (15 min) · **Moderador:** David Heredia Tapia · **Asistencia:** `100% (4/4)`
- **Objetivo del Día y Foco del Sprint Goal:** Integración integral del Módulo 2 (`HU-06` a `HU-09`), codificación visual de etiquetas de estatus y pruebas cruzadas frontend-backend.

| Integrante y Rol | 1. ¿Qué logré ayer? | 2. ¿Qué haré hoy? | 3. ¿Qué impedimentos tengo? |
|---|---|---|---|
| **David Heredia Tapia** *(Scrum Master)* | Verifiqué la resolución del merge y audité el código de `ExclusivityService.php` y `MemberController.php`, comprobando que cumplen estrictamente con las reglas de nomenclatura y comentarios de `CONTRIBUTING.md`. | Actualizaré el archivo `docs/diccionario_datos.md` reflejando la estructura definitiva de las tablas del Sprint 1 y revisaré los Pull Requests de `HU-06`, `HU-07`, `HU-08` y `HU-09`. | Ningún impedimento. |
| **Diego Uriel Méndez Rodríguez** *(Product Owner)* | Ejecuté las pruebas de aceptación sobre `HU-06` (alta de nuevos miembros) y `HU-07` (bloqueo de giros exclusivos), comprobando que el sistema rechaza cualquier intento de duplicar un giro activo y muestra la alerta clara al administrador. | Realizaré las pruebas de aceptación de `HU-08` (edición de datos de contacto y empresa) y `HU-09` (baja definitiva que libera el giro comercial y suspensión temporal que mantiene la reserva del giro). | Sin bloqueos; el comportamiento observado coincide al 100% con la ERS v1.1. |
| **Alberto Montoya Arriaga** *(Developer BD/BE)* | Concluí los endpoints de actualización (`HU-08`) y transición de estatus (`HU-09`), garantizando mediante transacciones SQL que ninguna operación deje registros parciales en caso de error (cumplimiento de `RNF-03` Fiabilidad). | Ejecutaré pruebas de regresión sobre todos los servicios de los módulos M1 y M2 y prepararé el volcado SQL de respaldo previo a la demostración del Sprint Review. | Ningún impedimento técnico. |
| **Brayan Ramiro Reyes Cárdenas** *(Developer FE/UI)* | Integré los modales de edición (`HU-08`) y cambio de estatus (`HU-09`) en la tabla de miembros, e implementé los badges semánticos de color exigidos en la ERS: verde para Activo, naranja para Suspendido y rojo para Baja. | Realizaré una inspección visual exhaustiva en diferentes resoluciones (escritorio `1920x1080`, laptop `1366x768` y vista móvil `390x844`) sobre `http://127.0.0.1:5500/frontend/index.html` y las vistas de M1 y M2 para pulir márgenes y alineaciones. | Ningún impedimento. |

- **Tablero Kanban al cierre:** `Ready`: 0 tarjetas | `In Progress`: 0 tarjetas | `In Review / QA`: 2 tarjetas (`HU-08`, `HU-09` en QA/PO) | `Done`: 17 tarjetas (`T-03`–`T-12`, `HU-01`–`HU-07`).
- **Acuerdos y Acciones de Remoción de Impedimentos (Scrum Master):** Se acordó realizar el congelamiento de código (*code freeze*) del Sprint 1 el viernes 23 de octubre a las `14:00 hrs` una vez que Diego concluya la validación de `HU-08` y `HU-09`.

---

### 2.9 Daily Scrum #9 — Viernes 23 de octubre de 2026
- **Horario (Time-box):** `09:00 - 09:15 hrs` (15 min) · **Moderador:** David Heredia Tapia · **Asistencia:** `100% (4/4)`
- **Objetivo del Día y Foco del Sprint Goal:** Cierre de Pull Requests en `main`, verificación del 100% de la *Definition of Done* (32 puntos completados) y preparación de la Sprint Review y Retrospective.

| Integrante y Rol | 1. ¿Qué logré ayer? | 2. ¿Qué haré hoy? | 3. ¿Qué impedimentos tengo? |
|---|---|---|---|
| **David Heredia Tapia** *(Scrum Master)* | Actualicé la documentación técnica en `docs/` y verifiqué que todos los Pull Requests abiertos contaran con revisión aprobatoria de pares sin conflictos de fusión. | Realizaré el merge final a la rama `main`, moveré las tarjetas `HU-08` y `HU-09` a la columna `'Done'` en GitHub Projects (cerrando el 100% del Sprint Backlog: 32 Story Points y 10 tareas técnicas) y prepararé el guion de la ceremonia de Sprint Review y Retrospective de mañana sábado 24 de octubre. | Ningún impedimento; el Sprint 1 concluye sin deuda técnica. |
| **Diego Uriel Méndez Rodríguez** *(Product Owner)* | Completé las pruebas de aceptación de `HU-08` y `HU-09`, verificando que al dar de baja definitiva a un socio su categoría vuelve a estar disponible inmediatamente para un nuevo miembro, mientras que en suspensión se preserva la exclusividad. | Firmaré la aceptación formal de las 9 Historias de Usuario del Sprint 1 y dejaré preparadas y priorizadas las historias del Módulo 3 (Reuniones y asistencia móvil) para el Sprint Planning 2. | Sin impedimentos; el incremento cumple cabalmente con el Sprint Goal. |
| **Alberto Montoya Arriaga** *(Developer BD/BE)* | Ejecuté la batería completa de pruebas de regresión sobre el backend y generé el respaldo íntegro de la base de datos relacional con los catálogos y registros de prueba listos para la demostración en vivo. | Participaré en el ensayo general de la demostración para asegurar que las consultas de autenticación, reglas y membresía respondan en menos de 1 segundo durante la Sprint Review. | Ningún impedimento. |
| **Brayan Ramiro Reyes Cárdenas** *(Developer FE/UI)* | Concluí las pruebas de portabilidad y responsividad en Google Chrome, Microsoft Edge y Mozilla Firefox (cumpliendo `RNF-06`), verificando la correcta visualización del panel principal en `http://127.0.0.1:5500/frontend/index.html`, el Header con `'Capítulo Morelia'`, el Sidebar de 5 módulos, el banner informativo del Sprint 4 (`HU-28`), las tarjetas de acceso rápido y el footer institucional. | Dejaré listo el entorno local en el equipo de presentación para la demostración funcional ante el Product Owner y el docente titular. | Ningún impedimento. |

- **Tablero Kanban al cierre:** `Ready`: 0 tarjetas | `In Progress`: 0 tarjetas | `In Review / QA`: 0 tarjetas | `Done`: **19 tarjetas (`T-03`–`T-12` + `HU-01`–`HU-09` = 100%)**.
- **Acuerdos y Acciones de Remoción de Impedimentos (Scrum Master):** Se declaró formalmente cumplido el 100% del alcance comprometido para el Sprint 1 (32 Story Points y 82 horas técnicas), convocando a todo el equipo a la ceremonia de Sprint Review 1 y Sprint Retrospective 1 el sábado 24 de octubre a las `10:00 hrs`.

---

## 3. Síntesis de Cierre del Sprint 1, Evidencia Técnica y Conformidad

### 3.1 Evolución Acumulada del Tablero Kanban (Burn-up de Tarjetas del Sprint 1)

| Sesión Daily | Fecha | Ready / Backlog | In Progress | In Review / QA | Done (Acumulado) |
|---|---|---|---|---|---|
| **Daily #1** | Martes 13/10/2026 | 15 ítems | 3 ítems | 0 ítems | 1 ítem (5.3%) |
| **Daily #2** | Miércoles 14/10/2026 | 11 ítems | 3 ítems | 1 ítem | 4 ítems (21.1%) |
| **Daily #3** | Jueves 15/10/2026 | 9 ítems | 4 ítems | 0 ítems | 6 ítems (31.6%) |
| **Daily #4** | Viernes 16/10/2026 | 7 ítems | 2 ítems | 1 ítem | 9 ítems (47.4%) |
| **Daily #5** | Lunes 19/10/2026 | 4 ítems | 3 ítems | 2 ítems | 10 ítems (52.6%) |
| **Daily #6** | Martes 20/10/2026 | 2 ítems | 2 ítems | 3 ítems | 12 ítems (63.2%) |
| **Daily #7** | Miércoles 21/10/2026 | 0 ítems | 2 ítems | 2 ítems | 15 ítems (78.9%) |
| **Daily #8** | Jueves 22/10/2026 | 0 ítems | 0 ítems | 2 ítems | 17 ítems (89.5%) |
| **Daily #9** | **Viernes 23/10/2026** | **0 ítems** | **0 ítems** | **0 ítems** | **19 ítems (100.0%)** |

### 3.2 Evidencia Tangible del Incremento en Ejecución Local
Como resultado directo del trabajo sincronizado en las 9 sesiones diarias, el incremento del Sprint 1 quedó desplegado y verificable en el entorno local homologado (`http://127.0.0.1:5500/frontend/index.html` y servidor backend local), integrando los siguientes elementos auditados por el Product Owner:
- **Arquitectura Visual Responsiva (Bootstrap 5 + CSS Corporativo):** Esqueleto base con paleta institucional azul TecNM (`#1F4E79`), tipografía limpia y adaptación fluida entre pantallas de escritorio y dispositivos móviles.
- **Header Institucional y Control de Sesión:** Barra superior fija con el logotipo de NETX, distintivo operativo del `"Capítulo Morelia"` y selector de perfil de usuario activo con cierre de sesión seguro.
- **Sidebar de Navegación Modular:** Menú lateral estructurado con accesos directos a los módulos principales de la plataforma: *Panel, Miembros, Reglas, Reuniones y Referidos*.
- **Panel Principal con Enlace Arquitectónico y Tarjetas de Acción Rápida:** Despliegue del banner informativo de trazabilidad hacia los indicadores consolidados del Sprint 4 (`HU-28`), acompañado de las tarjetas interactivas de acceso inmediato a `"Miembros"` (Módulo 2: padrón y exclusividad de giros) y `"Reglas del capítulo"` (Módulo 1: parámetros operativos de referidos, inasistencias, pitch y presentaciones).
- **Pie de Página Institucional:** Footer estandarizado con la leyenda oficial `NETX · Instituto Tecnológico de Morelia · 2026`.

### 3.3 Declaración de Conformidad y Firmas de Validación del Sprint 1

Los abajo firmantes certifican que la presente bitácora refleja con total veracidad las actividades realizadas, los avances entregados y los acuerdos tomados durante las 9 sesiones de Daily Scrum del Sprint 1 (del 12 al 25 de octubre de 2026), cumpliendo al 100% con la *Definition of Done (DoD)* establecida para los 32 Story Points comprometidos.

| Integrante del Equipo Scrum | Rol Oficial | Entregables Principales Auditados | Estatus de Conformidad |
|---|---|---|---|
| **David Heredia Tapia** | Scrum Master | Facilitación de 9 Dailies, gobernanza de GitHub, `CONTRIBUTING.md` (`T-03`, `T-04`, `T-12`) | **Firmado y Aprobado** |
| **Diego Uriel Méndez Rodríguez** | Product Owner | Wireframes en Figma (`T-10`), validación Gherkin y aceptación de `HU-01` a `HU-09` | **Firmado y Aprobado** |
| **Alberto Montoya Arriaga** | Developer (Backend & BD) | Esquema SQL `01_schema_ddl.sql` (`T-05`), conexión PDO (`T-11`), lógica M1/M2 y exclusividad | **Firmado y Aprobado** |
| **Brayan Ramiro Reyes Cárdenas** | Developer (Frontend & UI) | Layout Bootstrap 5 `frontend/index.html` (`T-07` a `T-09`), vistas de Login, Reglas y Miembros | **Firmado y Aprobado** |

**Vo. Bo. Docente Titular de Ingeniería de Software:** Dr. Claudio Ernesto Florián Arenas — *Morelia, Michoacán, México · 25 de octubre de 2026*