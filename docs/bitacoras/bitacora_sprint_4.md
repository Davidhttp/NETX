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
| **HU-28** | Dashboard consolidado con métricas clave y gráficas (`RF-12`) | M6 | 8 | `RF-12` (`CP-14`) | Brayan / Alberto / David / Diego | `frontend/index.html`, `frontend/assets/js/dashboard.js`, `backend/api/state.php` y prueba dedicada `tests/dashboard.e2e.cjs`. | **Completado y Aceptado por PO (`CP-14`)** |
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

> **Nota:** Se registran las sesiones concisas de sincronización del cierre de sprint tras la fusión del PR `#31` y el plan hacia la demostración del 11 de diciembre.

### Daily #1 — Jueves 3 de diciembre de 2026 (21:30 – 21:45)
- **Participantes:** David Heredia (SM), Diego Méndez (PO), Alberto Montoya (Dev BE), Brayan Reyes (Dev FE).
- **Brayan (Dev FE):** Fusionó el PR `#31` en `main` (`b8299d2`) con las correcciones de asistencia (modal de suplente, separación de inasistencias), modos Día/Oscuro persistentes y portal de invitados sin renderizar el dashboard interno.
- **Alberto (Dev BE):** Creó la rama `feature/deploy-alwaysdata` (`1c32118` a `1017ec5`) para configurar el despliegue automatizado por SSH hacia AlwaysData en el workflow de GitHub Actions.
- **David (SM):** Coordinó la descarga de la última versión de `main` para pruebas locales independientes y la elaboración de la documentación formal de Sprint 3 y Sprint 4.
- **Diego (PO):** Inició la revisión de criterios `CP-01` a `CP-14` para la aceptación final del MVP.
- **Impedimentos:** Configurar los secretos de AlwaysData (`AD_USER`, `AD_HOST`, `AD_SSH_KEY`, `AD_KNOWN_HOSTS`) en el repositorio principal si se decide desplegar en el entorno público.

### Daily #2 — Domingo 6 de diciembre de 2026 (17:45 – 18:00)
- **Participantes:** David Heredia (SM), Diego Méndez (PO). *(Sincronización de cierre documental y QA).*
- **David (SM):** Sincronizó `main` localmente, ejecutó una batería completa contra PHP 8.4.27 y MySQL 8.0 aislado logrando **12/12 suites aprobadas** (incluyendo la nueva prueba dedicada `tests/dashboard.e2e.cjs` para `HU-28` / `CP-14`), habilitó CI en `main` y consolidó los entregables documentales finales (`CONTRIBUTING.md`, arquitectura/ER, manual técnico, manual de usuario, guía de despliegue, informe de IA y bitácoras).
- **Diego (PO):** Revisó la trazabilidad completa de las 20 historias MVP (91 pts) y las 10 historias adicionales (49 pts) contra `matriz_pruebas_mvp.md`.
- **Impedimentos / Pendientes al 11 de diciembre:**
  1. Cerrar formalmente los issues completados (`#1` a `#29`) y crear/cerrar el issue de `HU-28` en GitHub.
  2. Revisar y fusionar el PR `#32` (`feature/historial-reuniones` + `seed_demo.php` + CI/CD AlwaysData) y confirmar despliegue público si se usará en la presentación del 11 de diciembre.

### Daily #3 — Martes 8 de diciembre de 2026 (16:30 – 16:45)
- **Participantes:** Diego Méndez (PO), David Heredia (SM). *(Auditoría integral y cierre documental de `HU-28`).*
- **Diego (PO):** Auditó el repositorio completo en `main`, verificó que los 28 issues (`#1` a `#29`) están cerrados, validó la cobertura de `HU-28` (`CP-14` en `tests/dashboard.e2e.cjs`) y cerró las bitácoras de Sprint 2, Sprint 3 y Sprint 4 junto con el `README.md` de entrega.
- **Observación de revisión sobre PR `#32` (`feature/historial-reuniones`):** Las pruebas de integración pasaron en MySQL 8.0 y MariaDB 11.4 y añadió historial de reuniones pasadas + `seed_demo.php`; antes de fusionar en `main` se recomendó corregir la condición `github.repository` del job `desplegar-alwaysdata` en `.github/workflows/integration.yml` (apunta a `ElFalsoLicenciado/NETX-IS` en vez de `Davidhttp/NETX`) y retirar un comentario de prueba en `frontend/login.html`.
- **Pendiente final al 11 de diciembre:** Crear/cerrar el issue de `HU-28` en GitHub, fusionar el PR `#32` (tras sus dos ajustes menores) y aprobar el PR de cierre documental.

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
| Product Backlog e Historias de Usuario | `Planeacion_NETX_Corregida_12oct2026.pdf` + `tests/acceptance/matriz_pruebas_mvp.md` + GitHub Issues | **Completo** |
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