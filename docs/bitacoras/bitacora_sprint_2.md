# Bitácora de Seguimiento y Cierre — Sprint 2

**Instituto Tecnológico de Morelia**  
**Tecnológico Nacional de México (TecNM)** · Departamento de Sistemas y Computación · Ingeniería de Software  

**Proyecto:** NETX — Plataforma de Gestión de Networking Empresarial  
**Periodo Planificado del Sprint 2:** 26 de octubre al 8 de noviembre de 2026 (Semanas 5–6)  
**Fecha de Consolidación y Cierre Verificado:** 8 de diciembre de 2026  
**Docente Titular:** Dr. Claudio Ernesto Florián Arenas  

**Equipo Scrum:**
- **David Heredia Tapia** — Scrum Master
- **Diego Uriel Méndez Rodríguez** — Product Owner
- **Alberto Montoya Arriaga** — Developer (Backend & BD)
- **Brayan Ramiro Reyes Cárdenas** — Developer (Frontend & UI)

---

## 1. Meta del Sprint 2 (Sprint Goal)
> "Completar el seguimiento de origen de miembros (`HU-10`) y entregar operativo el Módulo 3 de Reuniones Semanales (`HU-11` a `HU-17`): programación de reuniones con agenda, invitados y capacitación, pase de lista móvil con doble confirmación administrativa, registro de suplentes, cronómetro de pitch de 2 minutos y rotación de 2 presentaciones centrales de 10 minutos."

**Alcance Comprometido:** 8 Historias de Usuario (**43 Story Points**).

---

## 2. Estado Final del Sprint Backlog (Integrado en `main`)

| ID | Historia de Usuario | Mód. | Pts | Issue | Implementación Real en `main` (MySQL + PHP + Frontend) | Suites Verificadas | Estado Final |
|---|---|---|---|---|---|---|---|
| **HU-10** | Registrar quién originó la incorporación del nuevo miembro | M2 | 5 | #10 (Cerrado) | `id_referido_por` en `miembros`, `backend/api/member-save.php` y cálculo de meta anual/12 meses en `backend/api/state.php` y `frontend/miembros.html` / `perfil.html` | `planeacion.e2e.cjs`, `gestion.e2e.cjs` | **Completado y Aprobado** |
| **HU-11** | Crear reunión con fecha, hora, sede y orden del día | M3 | 5 | #11 (Cerrado) | Tabla `reuniones` (`002_operacion.sql`), `POST/PATCH backend/api/meetings.php` y modal de creación en `frontend/reuniones.html` | `operacion.e2e.cjs` | **Completado y Aprobado** |
| **HU-12** | Registrar invitados y capacitación por reunión | M3 | 5 | #12 (Cerrado) | Tabla `visitas` (`003_gestion.sql`, `005_visitas.sql`), `backend/api/guests.php` y capacitación por sesión en `meetings.php` | `operacion.e2e.cjs`, `gestion.e2e.cjs` | **Completado y Aprobado** |
| **HU-13** | Marcar asistencia desde el celular | M3 | 8 | #13 (Cerrado) | `POST backend/api/attendance.php`, vista móvil `frontend/celular.html` y pestaña móvil de `reuniones.html` con aviso a directiva | `operacion.e2e.cjs`, `celular.e2e.cjs` | **Completado y Aprobado** |
| **HU-14** | Confirmar o rechazar asistencia (admin) | M3 | 5 | #14 (Cerrado) | `PATCH backend/api/attendance.php` con doble confirmación, separación de rechazo vs. inasistencia y conteo dinámico de faltas | `operacion.e2e.cjs` | **Completado y Aprobado** |
| **HU-15** | Registrar suplentes y cronometrar pitch de 2 minutos | M3 | 5 | #15 / #16 (Cerrados) | Registro de suplente con nombre obligatorio en modal, cronómetro configurable y guardado de `pitch_realizado` / `pitch_tiempo_seg` en `asistencias` | `operacion.e2e.cjs` | **Completado y Aprobado** |
| **HU-16** | Programar 2 presentaciones centrales de 10 min por rotación | M3 | 5 | #17 (Cerrado) | Cola de rotación cíclica en `backend/gestion.php` (`netx_rotation`) y `GET/POST backend/api/meetings.php` con transacción | `planeacion.e2e.cjs`, `ponencias.e2e.cjs` | **Completado y Aprobado** |
| **HU-17** | Historial y reprogramación de presentaciones | M3 | 5 | #17 (Cerrado) | `POST backend/api/presentations.php` (intercambio transaccional y protección `409` en reuniones cerradas) + historial anual filtrable en `reuniones.html` | `planeacion.e2e.cjs`, `ponencias.e2e.cjs` | **Completado y Aprobado** |

> **Nota de trazabilidad GitHub:** En los issues históricos del repositorio (`#15`, `#16`, `#17`), el título usó una partición distinta para suplentes/pitch/ponencias respecto a la Planeación v1.1 (`HU-15` pitch, `HU-16` rotación de 2 ponencias, `HU-17` historial y reprogramación). Todos los requisitos de ambos desgloses quedaron cubiertos al 100% en `main` y los issues `#10` a `#17` están cerrados.

---

## 3. Registro de Daily Scrums del Sprint 2

> **Nota de transparencia Scrum:** Debido al empalme de entregas y exámenes parciales de otras asignaturas durante las semanas 5 y 6 (riesgo `RSK-02` documentado en la Planeación v1.1), se celebraron **5 sesiones breves de sincronización (Daily Scrum)** en los hitos técnicos del periodo planificado (26 de octubre al 8 de noviembre de 2026), complementadas con seguimiento asíncrono. La migración definitiva de `localStorage` hacia MySQL y el cierre integral de `HU-10` a `HU-17` quedaron consolidados entre el PR `#27` (`cf0e93a`), el cierre funcional del 23 de noviembre (`f999c7c` / `ce5d8a8`) y el PR `#31` (`b8299d2`).

### Daily #1 — Martes 27 de octubre de 2026 (09:00 – 09:15)
- **Horario (Time-box):** `09:00 - 09:15 hrs` (15 min) · **Moderador:** David Heredia Tapia · **Asistencia:** `100% (4/4)`
- **Objetivo del Día y Foco del Sprint Goal:** Arranque del Sprint 2 tras el Sprint Planning 2 (`43 pts`: `HU-10` a `HU-17`), definición de tablas de reuniones/asistencias y modularización del esqueleto HTML/Bootstrap.

| Integrante y Rol | 1. ¿Qué logré ayer? | 2. ¿Qué haré hoy? | 3. ¿Qué impedimentos tengo? |
|---|---|---|---|
| **David Heredia Tapia** *(Scrum Master)* | Facilité el Sprint Planning 2 congelando el alcance de 8 historias (`HU-10` a `HU-17`, 43 pts) y revisé los primeros commits de esqueleto modular en `main` (`6ca196b`, `3765f8e`). | Supervisaré la carga de tarjetas del Sprint 2 en el tablero Kanban y coordinaré la alineación entre el esquema MySQL y las vistas de reuniones. | Ningún impedimento; hay presión de entregas en otras materias de la semana. |
| **Diego Uriel Méndez Rodríguez** *(Product Owner)* | Refiné los criterios de aceptación en formato Gherkin para `HU-10` (originador) y el Módulo 3 (`HU-11` a `HU-17`) y definí la base de casos `CP-06` a `CP-11`. | Revisaré con Alberto la regla de rotación de 2 ponentes de 10 minutos (`HU-16`) y el flujo de doble confirmación de asistencia (`HU-14`). | Necesito validar con el equipo la definición exacta de suplentes y el manejo de estados pendientes en sesión móvil. |
| **Alberto Montoya Arriaga** *(Developer BD/BE)* | Dejé separados el header y sidebar modulares junto con la base responsiva Bootstrap (`6ca196b`, `3765f8e`) y analicé las entidades del Módulo 3 (`reuniones`, `asistencias`, `presentaciones`). | Arrancaré el diseño del esquema SQL unificado en `database/NETX_DB.sql` (`feature/T-05-base-datos`) contemplando `id_referido_por`, reuniones y control de asistencias. | Se requiere definir los campos exactos para distinguir entre `Presente`, `Suplente`, `Rechazada` e `Inasistencia`. |
| **Brayan Ramiro Reyes Cárdenas** *(Developer FE/UI)* | Revisé los wireframes de reuniones, pase de lista móvil y cronómetro de pitch en Figma. | Maquetaré la vista base de `frontend/reuniones.html` y el selector de origen de miembros en `frontend/miembros.html` (`HU-10`). | Sin impedimentos técnicos; se trabajará primero la estructura de UI para luego acoplar API PHP. |

- **Acuerdos y Remoción de Impedimentos (Scrum Master):** David y Diego acordaron registrar la asistencia móvil en estado `Pendiente` hasta la confirmación administrativa (`HU-14`), y conservar el campo `suplente_nombre` de forma explícita en `asistencias`.

### Daily #2 — Jueves 29 de octubre de 2026 (09:00 – 09:15)
- **Horario (Time-box):** `09:00 - 09:15 hrs` (15 min) · **Moderador:** David Heredia Tapia · **Asistencia:** `100% (4/4)`
- **Objetivo del Día y Foco del Sprint Goal:** Avance del esquema SQL (`NETX_DB.sql`), planificación de la capa PDO en PHP y diseño del cronómetro de pitch (`HU-15`) y vista móvil (`HU-13`).

| Integrante y Rol | 1. ¿Qué logré ayer? | 2. ¿Qué haré hoy? | 3. ¿Qué impedimentos tengo? |
|---|---|---|---|
| **David Heredia Tapia** *(Scrum Master)* | Verifiqué la consistencia entre las ramas activas y preparé la revisión de estilos globales del frontend para mantener unidad visual. | Coordinaré con Brayan y Alberto el orden de integración de las ramas de base de datos y esqueleto visual en GitHub. | Ningún impedimento en repositorio. |
| **Diego Uriel Méndez Rodríguez** *(Product Owner)* | Validé el borrador de formularios para nueva reunión (`HU-11`), invitados y capacitación (`HU-12`) y el indicador visual del cronómetro de 2 minutos. | Detallaré las precondiciones de prueba de aceptación `CP-06` a `CP-11` considerando exclusividad de giros y validación de horarios. | Carga de evaluaciones parciales limita las pruebas largas; se priorizan demos cortas. |
| **Alberto Montoya Arriaga** *(Developer BD/BE)* | Modelé las relaciones principales de usuarios, roles, miembros, reglas y tablas operativas en la rama de base de datos. | Avanzaré en el script SQL consolidado y en los primeros endpoints PHP para autenticación y protección de rutas del dashboard. | Ajustando compatibilidad de tipos e índices únicos entre MySQL 8.0 y MariaDB local. |
| **Brayan Ramiro Reyes Cárdenas** *(Developer FE/UI)* | Estructuré los paneles iniciales de `reuniones.html` (agenda, lista de asistencia, suplentes y cronómetro de 2 minutos) sobre almacenamiento temporal de prototipo. | Conectaré el cronómetro visual con alertas cromáticas (`HU-15`) y ajustaré las vistas para pantallas móviles (`HU-13`). | A la espera de que queden listos los endpoints PHP/PDO para reemplazar datos temporales. |

- **Acuerdos y Remoción de Impedimentos (Scrum Master):** Se acordó entregar primero una capa de acceso MySQL con PDO y autenticación estable en `main` (`PR #27`) y mantener los flujos de M3 desacoplados hasta conectar cada endpoint PHP.

### Daily #3 — Martes 3 de noviembre de 2026 (09:00 – 09:15)
- **Horario (Time-box):** `09:00 - 09:15 hrs` (15 min) · **Moderador:** David Heredia Tapia · **Asistencia:** `100% (4/4)`
- **Objetivo del Día y Foco del Sprint Goal:** Hito de integración del esquema inicial MySQL (`484fb04`), conexión PDO (`62c48d8`), modularización y login PHP (`fd7f63f`, `1b1405b`) y unificación visual (`86b117d`).

| Integrante y Rol | 1. ¿Qué logré ayer? | 2. ¿Qué haré hoy? | 3. ¿Qué impedimentos tengo? |
|---|---|---|---|
| **David Heredia Tapia** *(Scrum Master)* | Consolidé `style(ui): unificar diseño visual y limpiar artefactos en el frontend` (`86b117d`) asegurando coherencia estética en las pantallas base. | Supervisaré la integración de ramas entre el esqueleto visual (`feature/esqueleto-visual`) y `feature/T-09-base-html-boostrap` junto con las pruebas de conexión PDO. | Ningún impedimento; se vigila que no haya conflictos en `frontend/index.html`. |
| **Diego Uriel Méndez Rodríguez** *(Product Owner)* | Verifiqué la estructura inicial de permisos por rol y los campos requeridos en el formulario de inicio de sesión. | Validararé en entorno local el inicio de sesión con credenciales reales en MySQL y la carga inicial del esquema `NETX_DB.sql`. | Ninguno. |
| **Alberto Montoya Arriaga** *(Developer BD/BE)* | Subí la modularización del proyecto (`fd7f63f`), la validación de credenciales en inicio de sesión (`1b1405b`) y el merge de ramas visuales (`6474e7d`). | Apoyaré la integración de protección de rutas por rol y prepararé el Pull Request de base de datos hacia `main`. | Pequeñas diferencias de rutas al servir desde raíz vs subcarpeta `frontend/`. |
| **Brayan Ramiro Reyes Cárdenas** *(Developer FE/UI)* | Subí el esquema inicial `database/NETX_DB.sql` (`484fb04`) y el conector PHP PDO hacia MySQL (`62c48d8`) para destrabar la persistencia real. | Apoyaré a Alberto en las pruebas de sesión PHP y revisaré la adaptación visual del tablero para distintos roles. | Ninguno. |

- **Acuerdos y Remoción de Impedimentos (Scrum Master):** Se integraron con éxito los commits del 3 de noviembre (`86b117d`, `fd7f63f`, `484fb04`, `62c48d8`, `1b1405b`, `6474e7d`), habilitando la base PHP/PDO sobre la cual se construirían todos los endpoints restantes.

### Daily #4 — Miércoles 4 de noviembre de 2026 (09:00 – 09:15)
- **Horario (Time-box):** `09:00 - 09:15 hrs` (15 min) · **Moderador:** David Heredia Tapia · **Asistencia:** `100% (4/4)`
- **Objetivo del Día y Foco del Sprint Goal:** Protección de rutas por rol (`005bc5d`), revisión de brechas funcionales en `HU-10` a `HU-17` y preparación del PR `#27`.

| Integrante y Rol | 1. ¿Qué logré ayer? | 2. ¿Qué haré hoy? | 3. ¿Qué impedimentos tengo? |
|---|---|---|---|
| **David Heredia Tapia** *(Scrum Master)* | Audité las fusiones del día 3 y confirmé que login, PDO y esquema base operaban sin errores de sintaxis. | Revisaré la protección de rutas en servidor y alistaré la revisión del PR `#27` (`feature/T-05-base-datos`). | Se observa carga de exámenes en el equipo rumbo al cierre de semana. |
| **Diego Uriel Méndez Rodríguez** *(Product Owner)* | Ejecuté revisión exploratoria sobre el prototipo local detectando brechas pendientes: selector `id_referido_por` en formulario (`HU-10`), modal funcional `#modalNuevaReunion` (`HU-11`), invitados/capacitación dinámicos (`HU-12`), historial real de ponencias (`HU-17`) y conexión de reglas a BD. | Documentaré de manera precisa la lista de pendientes funcionales del Sprint 2 para planear su cierre junto con el Sprint 3. | Sin bloqueos de análisis; queda claro qué debe remediarse en la siguiente iteración de integración. |
| **Alberto Montoya Arriaga** *(Developer BD/BE)* | Implementé la adaptación del dashboard por rol del usuario y la protección de rutas como `index.html` (`005bc5d`). | Estabilizaré los scripts SQL en `feature/T-05-base-datos` para dejar listo el Pull Request `#27` en GitHub. | Faltan por crear los endpoints REST específicos de reuniones, asistencias, invitados y ponencias. |
| **Brayan Ramiro Reyes Cárdenas** *(Developer FE/UI)* | Revisé la compatibilidad de sesión PHP con el dashboard principal y la vista de miembros. | Ajustaré validaciones preliminares en el cliente y prepararé mejoras en los formularios de miembros y reuniones conforme al feedback del PO. | Pendiente reemplazo de `localStorage` en las pantallas de operación hasta cerrar PR `#27`. |

- **Acuerdos y Remoción de Impedimentos (Scrum Master):** Se documentaron las brechas de conexión BD y pantallas pendientes (`HU-10` a `HU-17`) como deuda controlada para resolverse en cuanto `main` recibiera el PR `#27` de base de datos.

### Daily #5 — Viernes 6 de noviembre de 2026 (09:00 – 09:15)
- **Horario (Time-box):** `09:00 - 09:15 hrs` (15 min) · **Moderador:** David Heredia Tapia · **Asistencia:** `100% (4/4)`
- **Objetivo del Día y Foco del Sprint Goal:** Cierre del periodo planificado de Sprint 2, verificación del PR `#27` (`feature/T-05-base-datos`) y plan de remediación para conectar `HU-10`–`HU-17` a MySQL.

| Integrante y Rol | 1. ¿Qué logré ayer? | 2. ¿Qué haré hoy? | 3. ¿Qué impedimentos tengo? |
|---|---|---|---|
| **David Heredia Tapia** *(Scrum Master)* | Consolidé la lista de hallazgos entre lo desplegado en PHP/MySQL y las pantallas locales restantes. | Gestionaré la aprobación final y fusión del PR `#27` a `main` y organizaré la sesión de Sprint Review/Retrospective de cierre del periodo 2. | El merge del PR `#27` quedó sujeto a verificación final de pares (completado el 10 nov en `cf0e93a`). |
| **Diego Uriel Méndez Rodríguez** *(Product Owner)* | Prioricé la remediación de `HU-10` a `HU-17` y verifiqué el cumplimiento parcial alcanzado en autenticación, roles y esquema relacional. | Dejaré documentado en el backlog qué falta de Sprint 2 para cerrarlo antes de avanzar de lleno a `HU-18`/`HU-19` en Sprint 3. | Sin bloqueos; la trazabilidad `CP-06` a `CP-11` queda definida para validar el incremento final. |
| **Alberto Montoya Arriaga** *(Developer BD/BE)* | Dejé lista la rama `feature/T-05-base-datos` (PR `#27`) con el script DDL consolidado. | Atenderé cualquier observación del PR `#27` y comenzaré a diseñar las consultas SQL de reuniones y referidos. | Empalme de entregas escolares limita horas de codificación directa durante el fin de semana. |
| **Brayan Ramiro Reyes Cárdenas** *(Developer FE/UI)* | Revisé los formularios de originador, nueva reunión, invitados y ponencias para alinearlos con los campos del esquema SQL. | Prepararé los ajustes de interfaz solicitados por Diego para completar `HU-10` a `HU-17` y eliminar credenciales demo visibles en `login`. | Ninguno. |

- **Acuerdos y Remoción de Impedimentos (Scrum Master):** Se aprobó fusionar el esquema base vía PR `#27` (`cf0e93a`) y ejecutar una ventana de cierre conjunto en la siguiente iteración (resuelta funcionalmente el 23 nov en `f999c7c`/`ce5d8a8` y conectada íntegramente a MySQL en PR `#31` `b8299d2` con 100% de pruebas `CP-06` a `CP-11` aprobadas).

### Evolución de Dailies del Sprint 2

| Sesión | Fecha | Foco Principal | Resultado / Hito Verificado |
|---|---|---|---|
| **Daily #1** | Mar 27/10/2026 | Arranque M3 y modularización UI | `6ca196b`, `3765f8e` integrados; diseño de `reuniones`/`asistencias` iniciado. |
| **Daily #2** | Jue 29/10/2026 | Esquema SQL y flujos móviles | Definición de estados de asistencia (`Pendiente`/`Suplente`) y cronómetro pitch. |
| **Daily #3** | Mar 03/11/2026 | Integración BD + PDO + Login | Commits `86b117d`, `fd7f63f`, `484fb04`, `62c48d8`, `1b1405b`, `6474e7d`. |
| **Daily #4** | Mié 04/11/2026 | RBAC y diagnóstico de brechas | Commit `005bc5d`; inventario exacto de pendientes de `HU-10` a `HU-17`. |
| **Daily #5** | Vie 06/11/2026 | Cierre periodo S2 y PR `#27` | PR `#27` listo (`cf0e93a`), remediación funcional (`f999c7c`/`ce5d8a8`) y cierre MySQL en PR `#31`. |

---

## 4. Checklist de Pruebas de Aceptación del Product Owner (`tests/acceptance/matriz_pruebas_mvp.md`)

- [x] **`CP-06` (`HU-10`):** Al registrar un nuevo miembro seleccionando un socio originador (`id_referido_por`), se persiste la relación en MySQL y se actualiza el conteo contra la meta anual en el padrón y perfil (**PASS** — `tests/planeacion.e2e.cjs`).
- [x] **`CP-07` (`HU-11`):** Al programar una reunión, `POST backend/api/meetings.php` persiste con HTTP `201`, valida horarios (`422`) y mantiene la sesión seleccionada al recargar (**PASS** — `tests/operacion.e2e.cjs`).
- [x] **`CP-08` (`HU-12`):** Los invitados externos y el tema/ponente de capacitación se persisten en MySQL por reunión y respetan el cupo configurado (**PASS** — `tests/operacion.e2e.cjs`, `tests/gestion.e2e.cjs`).
- [x] **`CP-09` (`HU-13` / `HU-14` / `HU-15`):** El socio marca asistencia o suplente desde móvil (`frontend/celular.html` / `reuniones.html`) en estado `Pendiente`, notifica al administrador y este confirma o rechaza en tiempo real (**PASS** — `tests/operacion.e2e.cjs`, `tests/celular.e2e.cjs`).
- [x] **`CP-10` (`HU-15` / `RF-06`):** El cronómetro lee `duracionPitchSegundos`, muestra alertas cromáticas y guarda `pitch_realizado` y `pitch_tiempo_seg` en MySQL (**PASS** — `tests/operacion.e2e.cjs`).
- [x] **`CP-11` (`HU-16` / `HU-17`):** La rotación asigna 2 ponentes activos sin repetir ciclo, permite intercambiar/reprogramar turnos entre reuniones abiertas y registra ponencias ejecutadas en el historial anual (**PASS** — `tests/planeacion.e2e.cjs`, `tests/ponencias.e2e.cjs`).

---

## 5. Verificación contra Definition of Done (DoD)

- [x] Código de M2 (`HU-10`) y M3 (`HU-11` a `HU-17`) integrado en `main` mediante PR `#31` sin conflictos.
- [x] Persistencia real en **MySQL** (`database/NETX_DB.sql` + `database/migrations/002..005.sql`) y endpoints PHP/PDO conectados sin depender de `localStorage`.
- [x] Pruebas de aceptación (`CP-06` a `CP-11`) superadas al 100% en entorno local y GitHub Actions (`MySQL 8.0` y `MariaDB 11.4`).
- [x] Documentación técnica y matriz de pruebas actualizadas en `docs/` y `tests/`.
- [x] Aprobación formal del Product Owner y cierre de issues (`#10` a `#17`) en GitHub.

---

## 6. Sprint Review y Sprint Retrospective (Sprint 2)

- **Sprint Review:** Se verificó la transición desde los prototipos iniciales hasta la operación completa de reuniones semanales en MySQL (`meetings.php`, `attendance.php`, `guests.php`, `presentations.php`), incluyendo vista celular integrada (`celular.html`), cronómetro configurable y rotación cíclica de ponentes con protección `409` en reuniones cerradas.
- **Sprint Retrospective (Acciones acordadas):**
  1. Eliminar almacenamiento simulado en `localStorage` en favor de migraciones SQL incrementales (`002` a `005`) probadas en GitHub Actions.
  2. Mantener matrices reproducibles E2E (`operacion.e2e.cjs`, `planeacion.e2e.cjs`, `ponencias.e2e.cjs`, `celular.e2e.cjs`) para validar cada criterio del PO sin regresiones.

---

## 7. Declaración de Conformidad (Cierre del Sprint 2)

| Integrante | Rol Scrum | Entregables Auditados | Estatus |
|---|---|---|---|
| **David Heredia Tapia** | Scrum Master | Gobernanza de ramas, integración en `main`, QA automatizado y documentación técnica | **Completado** |
| **Diego Uriel Méndez Rodríguez** | Product Owner | Validación funcional (`CP-06` a `CP-11`), cierre documental y aprobación DoD | **Aprobado (PO)** |
| **Alberto Montoya Arriaga** | Developer (BD/BE) | Migraciones MySQL y endpoints REST PHP/PDO para miembros, reuniones, asistencias y ponencias | **Completado** |
| **Brayan Ramiro Reyes Cárdenas** | Developer (FE/UI) | Vistas `miembros.html`, `reuniones.html`, `celular.html` y pruebas E2E integradas con API | **Completado** |

**Vo. Bo. Docente Titular:** Dr. Claudio Ernesto Florián Arenas — *Morelia, Michoacán, México*