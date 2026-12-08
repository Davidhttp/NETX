# Bitácora de Planeación, Seguimiento y Cierre — Sprint 4 (Release Final MVP)

**Instituto Tecnológico de Morelia**  
**Tecnológico Nacional de México (TecNM)** · Departamento de Sistemas y Computación · Ingeniería de Software  

**Proyecto:** NETX — Plataforma de Gestión de Networking Empresarial  
**Periodo del Sprint 4:** 23 de noviembre al 11 de diciembre de 2026 (Semanas 9–10)  
**Fecha de Verificación QA y Consolidación:** 8 de diciembre de 2026  
**Fecha Compromiso de Entrega Final:** 11 de diciembre de 2026  
**Docente Titular:** Dr. Claudio Ernesto Florián Arenas  

**Equipo Scrum:**
- **David Heredia Tapia** — Scrum Master
- **Diego Uriel Méndez Rodríguez** — Product Owner
- **Alberto Montoya Arriaga** — Developer (Backend & BD)
- **Brayan Ramiro Reyes Cárdenas** — Developer (Frontend & UI)

---

## 1. Meta del Sprint 4 (Sprint Goal)
> "Consolidar el Dashboard gerencial y operativo con métricas clave y gráficas alimentadas en vivo desde MySQL (`HU-28`), completar el QA intensivo de extremo a extremo sobre la totalidad de módulos del MVP y ampliaciones, cerrar los entregables documentales de ingeniería y dejar preparado el despliegue seguro HTTPS del Release final al 11 de diciembre."

**Alcance Comprometido en MVP (Planeación v1.1):** 1 Historia de Usuario (**8 Story Points**: `HU-28`) + QA intensivo + Pruebas de integración + Documentación final + Despliegue.  
**Avance Acumulado del MVP:** **91 / 91 Story Points (100% — 20/20 HUs MVP)**, más **49 / 49 Story Points (10/10 HUs)** de Evolución Futura implementadas y verificadas (**140 / 140 Story Points globales**).

---

## 2. Sprint Backlog del Sprint 4

| ID | Elemento / Historia de Usuario | Mód. | Pts | Requisito ERS | Responsable | Evidencia Técnica | Estado |
|---|---|---|---|---|---|---|---|
| **HU-28** | Dashboard consolidado con métricas clave y gráficas (`RF-12`, [#33](https://github.com/Davidhttp/NETX/issues/33)) | M6 | 8 | `RF-12` (`CP-14`) | Brayan / Alberto / David / Diego | `frontend/index.html`, `frontend/assets/js/dashboard.js`, `backend/api/state.php` y prueba dedicada `tests/dashboard.e2e.cjs`. | **Completado, Cerrado (`#33`) y Aceptado por PO (`CP-14`)** |
| **QA-01** | Suite de pruebas integrales E2E (12 suites contra PHP 8.4 + MySQL 8.0 + Edge) | QA | — | Sec. 31 Reto | David / Brayan | 12/12 suites aprobadas el 06/12/2026; matriz actualizada en `tests/acceptance/matriz_pruebas_mvp.md`. | **Completado** |
| **QA-02** | Integración continua (CI) en `main` con prueba `CP-14` | DevOps | — | DoD #2 | David / Alberto | `.github/workflows/integration.yml` actualizado para ejecutarse en `main` y correr `tests/dashboard.e2e.cjs`. | **Completado** |
| **DOC-01** | Entregables documentales finales (Manual Técnico, Usuario, Arquitectura/ER, Despliegue, Uso de IA, `CONTRIBUTING.md`) | Docs | — | Sec. 34 Reto | David / Diego | `CONTRIBUTING.md`, `docs/ARQUITECTURA_Y_MODELO_DATOS.md`, `docs/MANUAL_TECNICO.md`, `docs/MANUAL_USUARIO.md`, `docs/GUIA_DESPLIEGUE.md`, `docs/INFORME_USO_IA.md`, bitácoras S2–S4. | **Completado** |
| **OPS-01** | Preparación de puesta en producción HTTPS y respaldo/recuperación | DevOps | — | Sec. 32 Reto | Alberto / Brayan / David | `public/index.php`, `deploy/environment.example`, `backend/scripts/package-public.cjs`, `configure-public.php`, `check-public.php`, `tests/publicacion.cjs` (PASS) y workflow de despliegue en `feature/deploy-alwaysdata`. | **Listo para activación en servidor público** |

---

## 3. Verificación Integral de las 30 Historias de Usuario (MVP + Ampliación)

### 3.1 Compromiso MVP (20 Historias — 91 Story Points — 100% Implementado y Probado)

| Sprint | HUs | Puntos | Módulos | Casos de Prueba | Estado Técnico |
|---|---|---|---|---|---|
| **Sprint 1** | `HU-01` a `HU-09` | 32 pts | M1 Acceso y Reglas · M2 Membresía y Exclusividad | `CP-01` a `CP-05` | **PASS** (`operacion.e2e.cjs`, `instalacion.cjs`) |
| **Sprint 2** | `HU-10` a `HU-17` | 43 pts | M2 Origen · M3 Reuniones, Invitados, Asistencia, Pitch y Ponencias | `CP-06` a `CP-11` | **PASS** (`operacion.e2e.cjs`, `planeacion.e2e.cjs`, `ponencias.e2e.cjs`, `celular.e2e.cjs`) |
| **Sprint 3** | `HU-18`, `HU-19` | 8 pts | M4 Referidos base y bloqueo de duplicados `409` | `CP-12`, `CP-13` | **PASS** (`referidos.e2e.cjs`, `celular.e2e.cjs`) |
| **Sprint 4** | `HU-28` | 8 pts | M6 Dashboard consolidado con KPIs y gráficas reales | `CP-14` | **PASS** (`dashboard.e2e.cjs`, `operacion.e2e.cjs`, `tema.e2e.cjs`) |
| **TOTAL MVP** | **20 / 20 HUs** | **91 / 91 pts (100%)** | **M1, M2, M3, M4 base, M6 base** | **14 / 14 CPs** | **100% Verificado** |

### 3.2 Historias Diferidas Implementadas Adicionalmente (10 Historias — 49 Story Points)

| ID | Historia de Usuario | Pts | Evidencia Técnica y Suite Aprobada |
|---|---|---|---|
| **HU-20** | Avance del embudo comercial (6 estados) | 8 | `backend/api/referrals.php` (`PATCH`), `frontend/referidos.html` — PASS (`referidos.e2e.cjs`) |
| **HU-21** | Cierre de negocio ganado con monto > 0 y generador | 5 | `backend/api/referrals.php`, desglose y Dashboard — PASS (`negocio-ganado.e2e.cjs`) |
| **HU-22** | Monitoreo de cumplimiento de cuota semanal de referidos | 5 | `frontend/assets/js/referidos.js`, `reports.php`, `notifications.php` — PASS (`gestion.e2e.cjs`) |
| **HU-23** | Catálogo de conceptos de cuotas del capítulo | 3 | `backend/api/finance.php`, `frontend/finanzas.html` — PASS (`gestion.e2e.cjs`) |
| **HU-24** | Registro manual de cargos y pagos/abonos en centavos | 5 | `backend/api/finance.php`, idempotencia y concurrencia — PASS (`gestion.e2e.cjs`) |
| **HU-25** | Consulta de estados de cuenta, saldos y exportación CSV | 3 | `frontend/finanzas.html`, `backend/api/reports.php` — PASS (`gestion.e2e.cjs`) |
| **HU-26** | Escalera disciplinaria de sanciones por faltas y adeudos | 5 | `backend/api/compliance.php`, `frontend/cumplimiento.html` — PASS (`gestion.e2e.cjs`) |
| **HU-27** | Ratificación y revocación directiva de suspensión/baja | 5 | `backend/api/compliance.php`, protección de giro/cupo — PASS (`gestion.e2e.cjs`) |
| **HU-29** | Bandeja interna de notificaciones, preferencias y buzón/SMTP | 5 | `backend/api/notifications.php`, `frontend/notificaciones.html`, PHPMailer 7.2.0 — PASS (`gestion.e2e.cjs`, `correo.cjs`) |
| **HU-30** | Bitácora inmutable de auditoría SHA-256 con triggers MySQL | 5 | `backend/api/audit.php`, triggers `netx_auditoria_update/delete` — PASS (`gestion.e2e.cjs`, `correo.cjs`) |

---

## 4. Registro de Daily Scrums del Sprint 4

> **Nota:** Se registran las **4 sesiones formales de sincronización** ejecutadas durante el cierre del proyecto tras la fusión del PR `#31`, las pruebas intensivas E2E, la revisión del PR `#32` y la auditoría final rumbo a la entrega del **11 de diciembre de 2026**.

### Daily #1 — Jueves 3 de diciembre de 2026 (21:30 – 21:45)
- **Horario (Time-box):** `21:30 - 21:45 hrs` (15 min) · **Moderador:** David Heredia Tapia · **Asistencia:** `100% (4/4)`
- **Objetivo del Día y Foco del Sprint Goal:** Integración definitiva del PR `#31` (`b8299d2`), configuración inicial de despliegue AlwaysData (`feature/deploy-alwaysdata`) y arranque de la validación integral `CP-01` a `CP-14`.

| Integrante y Rol | 1. ¿Qué logré ayer? | 2. ¿Qué haré hoy? | 3. ¿Qué impedimentos tengo? |
|---|---|---|---|
| **David Heredia Tapia** *(Scrum Master)* | Supervisé las correcciones finales previas al merge de `feature/netx-funcional-cristal`. | Coordinaré la descarga de la última versión de `main` para ejecutar pruebas independientes en MySQL y preparar las bitácoras formales. | Ningún impedimento local; CI validado contra MySQL 8.0 y MariaDB 11.4. |
| **Diego Uriel Méndez Rodríguez** *(Product Owner)* | Verifiqué el inventario global de las 30 historias (20 MVP + 10 ampliación) y los casos de aceptación pendientes de firma. | Iniciaré la revisión de criterios `CP-01` a `CP-14` sobre el código consolidado en `main`. | Sin bloqueos. |
| **Alberto Montoya Arriaga** *(Developer BD/BE)* | Apoyé la validación de scripts SQL y compatibilidad con MariaDB de hosting compartido. | Creé y ajustaré la rama `feature/deploy-alwaysdata` (`1c32118` a `1017ec5`) para automatizar el despliegue por SSH hacia AlwaysData. | Se requiere configurar los secretos (`AD_USER`, `AD_HOST`, `AD_SSH_KEY`, `AD_KNOWN_HOSTS`) en `Davidhttp/NETX` para activar el despliegue automático. |
| **Brayan Ramiro Reyes Cárdenas** *(Developer FE/UI)* | Fusioné el PR `#31` en `main` (`b8299d2`) con las correcciones de asistencia (modal de suplente, separación de inasistencias), modos Día/Oscuro persistentes y portal de invitados. | Atenderé cualquier hallazgo menor derivado de las pruebas independientes del Scrum Master y del Product Owner. | Ninguno. |

- **Acuerdos y Remoción de Impedimentos (Scrum Master):** Se confirmó el congelamiento funcional base en `main` (`b8299d2`) y se dejó la activación de AlwaysData en rama separada para no interferir con las pruebas locales de aceptación.

### Daily #2 — Domingo 6 de diciembre de 2026 (17:45 – 18:00)
- **Horario (Time-box):** `17:45 - 18:00 hrs` (15 min) · **Moderador:** David Heredia Tapia · **Asistencia:** `100% (4/4 — seguimiento técnico coordinado)`
- **Objetivo del Día y Foco del Sprint Goal:** Ejecución de la batería QA intensiva (`12/12 suites`), incorporación de `CP-14` (`tests/dashboard.e2e.cjs`), consolidación documental en `main` (`3f4eac0`) y mejoras de historial/seeder.

| Integrante y Rol | 1. ¿Qué logré ayer? | 2. ¿Qué haré hoy? | 3. ¿Qué impedimentos tengo? |
|---|---|---|---|
| **David Heredia Tapia** *(Scrum Master)* | Preparé la matriz de pruebas automatizadas y el entorno aislado con PHP 8.4.27 y MySQL 8.0 en puerto `3307`. | Ejecuté las **12/12 suites E2E** (incluyendo la nueva prueba `tests/dashboard.e2e.cjs` para `HU-28` / `CP-14`), habilité CI en `main` y consolidé los manuales, arquitectura y bitácoras (`3f4eac0`). | Falta cerrar formalmente los issues en GitHub (`#1`–`#29`) y registrar `HU-28`. |
| **Diego Uriel Méndez Rodríguez** *(Product Owner)* | Auditó el comportamiento del Dashboard gerencial (`HU-28`) verificando KPIs en vivo, gráficas de categorías/asistencia y aislamiento por rol. | Revisaré la trazabilidad completa de los 91 pts del MVP y 49 pts adicionales contra `tests/acceptance/matriz_pruebas_mvp.md`. | Sin bloqueos; pendiente únicamente el cierre administrativo en GitHub. |
| **Alberto Montoya Arriaga** *(Developer BD/BE)* | Revisé los ajustes de base de datos para historial de reuniones pasadas. | Implementé en `feature/historial-reuniones` el historial de sesiones pasadas (`7bdaed0`), el seeder de demostración (`c6e37db`) y correcciones de desocupación de categorías (`020bcbc`). | Pendiente sincronizar la rama `feature/historial-reuniones` con los últimos cambios de `main` (`3f4eac0`). |
| **Brayan Ramiro Reyes Cárdenas** *(Developer FE/UI)* | Monitoreé la ejecución de las suites Playwright y verifiqué la cobertura de contraste WCAG (`axe-core` 0 violaciones). | Quedaré atento a validar la compatibilidad visual tras el rebase/merge de `feature/historial-reuniones`. | Ninguno. |

- **Acuerdos y Remoción de Impedimentos (Scrum Master):** Se aprobó la consolidación documental (`3f4eac0`) en `main` con 12/12 suites en PASS, y se pidió a Alberto sincronizar su rama con `main` antes de abrir Pull Request.

### Daily #3 — Lunes 7 de diciembre de 2026 (19:00 – 19:15)
- **Horario (Time-box):** `19:00 - 19:15 hrs` (15 min) · **Moderador:** David Heredia Tapia · **Asistencia:** `100% (4/4)`
- **Objetivo del Día y Foco del Sprint Goal:** Sincronización de `feature/historial-reuniones` con `main`, apertura y validación CI del PR `#32` y preparación del cierre final de issues.

| Integrante y Rol | 1. ¿Qué logré ayer? | 2. ¿Qué haré hoy? | 3. ¿Qué impedimentos tengo? |
|---|---|---|---|
| **David Heredia Tapia** *(Scrum Master)* | Publiqué en `main` los entregables documentales (`3f4eac0`) y verifiqué el paso de las pruebas en GitHub Actions. | Revisaré la integración de `feature/historial-reuniones` hacia `main` y verificaré los resultados de CI en MySQL 8.0 y MariaDB 11.4. | Ningún bloqueo en código. |
| **Diego Uriel Méndez Rodríguez** *(Product Owner)* | Verifiqué el cierre acumulado de los issues de Sprints 1–3 (`#1`–`#26`, `#28`–`#29`) rumbo a la entrega final. | Prepararé la auditoría integral del repositorio para validar el cierre de `HU-28` y la completitud de todas las bitácoras y Dailies. | Pendiente dar de alta y cerrar el issue de `HU-28` y alinear las 4 bitácoras con todos los Daily Scrums. |
| **Alberto Montoya Arriaga** *(Developer BD/BE)* | Completé las pruebas locales del seeder de demostración y liberación de giros al dar de baja socios (`020bcbc`). | Sincronicé `feature/historial-reuniones` con `origin/main` (`2b0b2bf`, `fd50a72`) y dejé abierto el PR `#32` con checks en verde. | Ninguno; pendiente revisión y merge del PR `#32`. |
| **Brayan Ramiro Reyes Cárdenas** *(Developer FE/UI)* | Validé que la vista de reuniones y miembros mantuviera consistencia con los nuevos datos de historial/demo. | Revisaré la presentación final de `README.md` y el guion de demostración para el 11 de diciembre. | Ninguno. |

- **Acuerdos y Remoción de Impedimentos (Scrum Master):** El PR `#32` superó las verificaciones automáticas en MySQL 8.0 y MariaDB 11.4 en GitHub Actions, quedando programado para revisión final previa al merge del 8 de diciembre.

### Daily #4 — Martes 8 de diciembre de 2026 (16:30 – 16:45)
- **Horario (Time-box):** `16:30 - 16:45 hrs` (15 min) · **Moderador:** Diego Uriel Méndez Rodríguez *(en coordinación con Scrum Master)* · **Asistencia:** `100% (4/4 — sincronización de cierre documental)`
- **Objetivo del Día y Foco del Sprint Goal:** Auditoría integral del repositorio, registro formal y cierre de `HU-28` (`#33`), e incorporación homogénea de todos los Daily Scrums (Sprints 1–4) en `docs/bitacoras/`.

| Integrante y Rol | 1. ¿Qué logré ayer? | 2. ¿Qué haré hoy? | 3. ¿Qué impedimentos tengo? |
|---|---|---|---|
| **Diego Uriel Méndez Rodríguez** *(Product Owner)* | Completé la revisión de los 28 issues cerrados (`#1`–`#29`) y el contraste contra la matriz `CP-01`–`CP-20`. | Creé y cerré formalmente el issue `#33` (`HU-28`) con comentario de aceptación del PO (**29/29 issues cerrados, 0 abiertos**), actualicé `README.md` y homologué las 4 bitácoras Scrum (`bitacora_sprint_1.md` a `bitacora_sprint_4.md`) con todos los Dailies en la rama `docs/cierre-hu28-entrega`. | Sin bloqueos de backlog; solo resta mergear el PR documental y el PR `#32` hacia `main`. |
| **David Heredia Tapia** *(Scrum Master)* | Validé el estado de `main` y la estructura final de `docs/README.md` y `tests/`. | Revisaré y aprobaré el PR de documentación `docs/cierre-hu28-entrega` → `main` y el PR `#32` tras sus ajustes menores. | En PR `#32` conviene corregir el filtro `github.repository` en `.github/workflows/integration.yml` (apunta a `ElFalsoLicenciado/NETX-IS` en vez de `Davidhttp/NETX`) y retirar `<!-- Hola mundo -->` en `frontend/login.html`. |
| **Alberto Montoya Arriaga** *(Developer BD/BE)* | Dejé el PR `#32` con estado `clean` y checks aprobados en MySQL 8.0 / MariaDB 11.4. | Aplicaré los dos ajustes menores señalados en el PR `#32` y confirmaré el despliegue/respaldo final para la presentación. | Ninguno. |
| **Brayan Ramiro Reyes Cárdenas** *(Developer FE/UI)* | Confirmé estabilidad de la vista celular (`celular.html`), modos Día/Oscuro y Dashboard `HU-28`. | Prepararé el entorno de demostración en vivo (PC + marco móvil) para la evaluación ante el docente el 11 de diciembre. | Ninguno. |

- **Acuerdos y Remoción de Impedimentos (Scrum Master):**
  1. Mergear PR `#32` tras corregir la condición de repositorio en `.github/workflows/integration.yml` y eliminar el comentario de prueba en `frontend/login.html`.
  2. Mergear el PR `docs/cierre-hu28-entrega` → `main` con los **29/29 issues cerrados (0 abiertos)** antes de la presentación del **11 de diciembre de 2026**.

### Evolución de Dailies del Sprint 4

| Sesión | Fecha | Foco Principal | Resultado / Hito Verificado |
|---|---|---|---|
| **Daily #1** | Jue 03/12/2026 | Fusión PR `#31` y AlwaysData | `b8299d2` en `main`; `feature/deploy-alwaysdata` creada (`1c32118`–`1017ec5`). |
| **Daily #2** | Dom 06/12/2026 | QA 12/12 suites y `CP-14` | `tests/dashboard.e2e.cjs` PASS; docs consolidadas en `main` (`3f4eac0`). |
| **Daily #3** | Lun 07/12/2026 | PR `#32` e historial/seeder | `feature/historial-reuniones` sincronizada (`fd50a72`); CI verde en MySQL/MariaDB. |
| **Daily #4** | Mar 08/12/2026 | Cierre `HU-28` (`#33`) y Dailies | `#33` cerrado (**29/29 issues cerrados, 0 abiertos**); 4 bitácoras + Dailies completos en `docs/cierre-hu28-entrega`. |

---

## 5. Resultados Consolidados de QA Intensivo (6 de diciembre de 2026)

Entorno verificado: **Windows 11**, **PHP 8.4.27** (`pdo_mysql`, `mbstring`, `openssl`), **MySQL Server 8.0** (instancia aislada en puerto `3307`), **Node.js v26.13.1**, **Playwright Core 1.56.1**, **axe-core 4.10.3**, **Microsoft Edge**.

| # | Suite / Validación | Cobertura Principal | Resultado | Duración |
|---|---|---|---|---|
| 1 | `php -l` (42 archivos) + `node --check` (13 archivos) | Sintaxis de backend PHP y scripts frontend | **PASS** | — |
| 2 | `tests/instalacion.cjs` | Base nueva, migraciones repetibles (x2), `doctor.php`, primer admin, conservación de contraseña | **PASS** | 1,556 ms |
| 3 | `tests/operacion.e2e.cjs` | `CP-01` a `CP-10`: login, RBAC, exclusividad, reglas, reuniones, asistencia, suplentes, pitch, cierre | **PASS** | 16,354 ms |
| 4 | `tests/referidos.e2e.cjs` | `CP-12`, `CP-13`: referidos `201`, candado `409` en 5 estados, XSS, 500/422/401, doble envío | **PASS** | 6,802 ms |
| 5 | `tests/dashboard.e2e.cjs` | **`CP-14` (`HU-28`)**: KPIs en vivo desde MySQL, gráficas categorías/asistencia, oportunidades activas, aislamiento por rol, móvil | **PASS** | 3,965 ms |
| 6 | `tests/celular.e2e.cjs` | Vista `celular.html`, 3 viewports, sesión compartida, 6 pantallas, alta `201`, `409`, permisos | **PASS** | 8,542 ms |
| 7 | `tests/negocio-ganado.e2e.cjs` | `HU-21` / `RF-09`: cierre monetario con centavos, generador, desglose, suma exacta, `409` | **PASS** | 4,880 ms |
| 8 | `tests/planeacion.e2e.cjs` | `HU-10`, `HU-16`, `HU-17`: rotación de 2 ponentes, historial anual, reprogramación, meta 12 meses | **PASS** | 3,567 ms |
| 9 | `tests/gestion.e2e.cjs` | `HU-23` a `HU-27`, `HU-29`, `HU-30`: finanzas, concurrencia, invitados/cupo, sanciones, avisos, CSV, auditoría; **10 consultas concurrentes en 234 ms** (`RNF-01 < 3 s`) | **PASS** | 11,569 ms |
| 10 | `tests/ponencias.e2e.cjs` | Confirmación individual de ponencias, cancelación, índice, corrección auditada y duración histórica | **PASS** | 5,132 ms |
| 11 | `tests/tema.e2e.cjs` | Modos Día/Oscuro en 12 pantallas, gráficas, vista celular y contraste `axe-core` (0 violaciones) | **PASS** | 11,515 ms |
| 12 | `tests/correo.cjs` | Entrega SMTP real en `127.0.0.1`, MIME válido y triggers MySQL contra `UPDATE`/`DELETE` en `auditoria` | **PASS** | 787 ms |
| 13 | `tests/publicacion.cjs` | HTTPS `308`, HSTS, cookies `Secure`+`HttpOnly`, CSP, bloqueo `404` de `.env`/`backend/`/`database/`, ETag `304` | **PASS** | 1,162 ms |

**Resumen QA:** **12/12 suites automatizadas aprobadas (100%)**, 0 errores JavaScript de consola y 0 errores de sintaxis PHP/JS.

---

## 6. Checklist de Entregables Finales (Reto NETX — Diapositiva 34)

| Entregable Solicitado | Ubicación / Evidencia | Estado |
|---|---|---|
| ERS actualizado | `NETX_ERSL.pdf` / `NETX_ERS_FINAL.docx` (entregados) + trazabilidad en `docs/AUDITORIA_REQUISITOS.md` | **Disponible** |
| Product Backlog e Historias de Usuario | `Planeacion_NETX_Corregida_12oct2026.pdf` + `tests/acceptance/matriz_pruebas_mvp.md` + GitHub Issues (**29/29 cerrados al 100%**: `#1`–`#26`, `#28`–`#29` y `#33` de `HU-28`) | **Completo** |
| Arquitectura y diseño técnico | [`docs/ARQUITECTURA_Y_MODELO_DATOS.md`](../ARQUITECTURA_Y_MODELO_DATOS.md) | **Completo** |
| Modelo de datos (ER y scripts DDL) | `database/NETX_DB.sql`, `database/migrations/002..005.sql` y [`docs/ARQUITECTURA_Y_MODELO_DATOS.md`](../ARQUITECTURA_Y_MODELO_DATOS.md) | **Completo** |
| Prototipos / interfaces | 13 vistas responsivas + `frontend/celular.html` (Diseño Cristal Día/Oscuro) | **Completo** |
| Repositorio Git y estándares | `https://github.com/Davidhttp/NETX` + `CONTRIBUTING.md` | **Completo** |
| Sistema funcional | `backend/` + `frontend/` + `public/` + `database/` (30/30 HUs operativas) | **Completo** |
| Suite y evidencias de pruebas | `tests/*.cjs` (12 suites PASS) + `tests/acceptance/matriz_pruebas_mvp.md` | **Completo** |
| Manual técnico | [`docs/MANUAL_TECNICO.md`](../MANUAL_TECNICO.md) | **Completo** |
| Manual de usuario | [`docs/MANUAL_USUARIO.md`](../MANUAL_USUARIO.md) | **Completo** |
| Guía de instalación y despliegue | [`docs/INSTALACION_LOCAL.md`](../INSTALACION_LOCAL.md) + [`docs/GUIA_DESPLIEGUE.md`](../GUIA_DESPLIEGUE.md) | **Completo** |
| Aplicación desplegada (URL pública) | Código HTTPS y CI AlwaysData listos (`public/index.php`, `PR #32` hacia `netx-is.alwaysdata.net`); **pendiente fusionar PR `#32` y validar secrets en `Davidhttp/NETX` antes del 11/dic** | **En activación final** |
| Informe de uso de IA | [`docs/INFORME_USO_IA.md`](../INFORME_USO_IA.md) | **Completo** |
| Presentación y demostración final | Guion técnico y datos de prueba listos; **pendiente exposición ante docente el 11/dic** | **Programado 11/dic** |

---

## 7. Sprint Review Final y Retrospectiva de Cierre del Proyecto

### Revisión de Cierre (Sprint Review 4)
- El Dashboard (`HU-28`) refleja exclusivamente métricas calculadas en tiempo real desde MySQL (miembros activos, sesiones finalizadas, porcentaje de asistencia de la última sesión no futura, referidos totales y semanales, negocio ganado en MXN, gráfica de barras de categorías, gráfica de dona de asistencia y tabla de oportunidades abiertas).
- El cumplimiento del MVP alcanzó el **100% (91/91 Story Points)**, sumando además los módulos completos de finanzas, cumplimiento, invitados, notificaciones/buzón, reportes e índice de desempeño y auditoría inmutable.

### Retrospectiva Final del Proyecto
- **Logros clave:** Migración exitosa de prototipos estáticos a un sistema real PHP 8 + MySQL 8 con seguridad por servidor, pruebas E2E automatizadas con Playwright y diseño consistente Día/Oscuro con vista móvil integrada.
- **Lecciones aprendidas:**
  1. Integrar tempranamente en `main` mediante PRs pequeños evita divergencias entre ramas de documentación y ramas funcionales.
  2. Mantener un entorno de pruebas automatizadas con base desechable redujo drásticamente el riesgo de regresiones en las semanas finales de exámenes.
  3. Actualizar los issues y el tablero Kanban al mismo ritmo que los commits facilita la trazabilidad académica sin retrabajo al cierre.

---

## 8. Declaración de Conformidad Final (Release MVP — 11 de diciembre de 2026)

| Integrante | Rol Scrum | Responsabilidad en Sprint 4 y Cierre | Estatus |
|---|---|---|---|
| **David Heredia Tapia** | Scrum Master | QA local 12/12 suites, prueba `CP-14`, CI en `main`, bitácoras S3/S4 y paquete documental final | **Completado** |
| **Diego Uriel Méndez Rodríguez** | Product Owner | Aceptación funcional de `CP-01` a `CP-14`, validación de `HU-28`, cierre de bitácoras S2–S4 y entrega final | **Aprobado (PO — MVP 91/91 pts)** |
| **Alberto Montoya Arriaga** | Developer (BD/BE) | Consolidación BD/API y configuración de despliegue público en AlwaysData | **En activación AlwaysData** |
| **Brayan Ramiro Reyes Cárdenas** | Developer (FE/UI) | Consolidación de vistas Cristal, Día/Oscuro, vista celular y pruebas automatizadas | **Completado** |

**Vo. Bo. Docente Titular:** Dr. Claudio Ernesto Florián Arenas — *Morelia, Michoacán, México*