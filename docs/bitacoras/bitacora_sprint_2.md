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

## 3. Checklist de Pruebas de Aceptación del Product Owner (`tests/acceptance/matriz_pruebas_mvp.md`)

- [x] **`CP-06` (`HU-10`):** Al registrar un nuevo miembro seleccionando un socio originador (`id_referido_por`), se persiste la relación en MySQL y se actualiza el conteo contra la meta anual en el padrón y perfil (**PASS** — `tests/planeacion.e2e.cjs`).
- [x] **`CP-07` (`HU-11`):** Al programar una reunión, `POST backend/api/meetings.php` persiste con HTTP `201`, valida horarios (`422`) y mantiene la sesión seleccionada al recargar (**PASS** — `tests/operacion.e2e.cjs`).
- [x] **`CP-08` (`HU-12`):** Los invitados externos y el tema/ponente de capacitación se persisten en MySQL por reunión y respetan el cupo configurado (**PASS** — `tests/operacion.e2e.cjs`, `tests/gestion.e2e.cjs`).
- [x] **`CP-09` (`HU-13` / `HU-14` / `HU-15`):** El socio marca asistencia o suplente desde móvil (`frontend/celular.html` / `reuniones.html`) en estado `Pendiente`, notifica al administrador y este confirma o rechaza en tiempo real (**PASS** — `tests/operacion.e2e.cjs`, `tests/celular.e2e.cjs`).
- [x] **`CP-10` (`HU-15` / `RF-06`):** El cronómetro lee `duracionPitchSegundos`, muestra alertas cromáticas y guarda `pitch_realizado` y `pitch_tiempo_seg` en MySQL (**PASS** — `tests/operacion.e2e.cjs`).
- [x] **`CP-11` (`HU-16` / `HU-17`):** La rotación asigna 2 ponentes activos sin repetir ciclo, permite intercambiar/reprogramar turnos entre reuniones abiertas y registra ponencias ejecutadas en el historial anual (**PASS** — `tests/planeacion.e2e.cjs`, `tests/ponencias.e2e.cjs`).

---

## 4. Verificación contra Definition of Done (DoD)

- [x] Código de M2 (`HU-10`) y M3 (`HU-11` a `HU-17`) integrado en `main` mediante PR `#31` sin conflictos.
- [x] Persistencia real en **MySQL** (`database/NETX_DB.sql` + `database/migrations/002..005.sql`) y endpoints PHP/PDO conectados sin depender de `localStorage`.
- [x] Pruebas de aceptación (`CP-06` a `CP-11`) superadas al 100% en entorno local y GitHub Actions (`MySQL 8.0` y `MariaDB 11.4`).
- [x] Documentación técnica y matriz de pruebas actualizadas en `docs/` y `tests/`.
- [x] Aprobación formal del Product Owner y cierre de issues (`#10` a `#17`) en GitHub.

---

## 5. Declaración de Conformidad (Cierre del Sprint 2)

| Integrante | Rol Scrum | Entregables Auditados | Estatus |
|---|---|---|---|
| **David Heredia Tapia** | Scrum Master | Gobernanza de ramas, integración en `main`, QA automatizado y documentación técnica | **Completado** |
| **Diego Uriel Méndez Rodríguez** | Product Owner | Validación funcional (`CP-06` a `CP-11`), cierre documental y aprobación DoD | **Aprobado (PO)** |
| **Alberto Montoya Arriaga** | Developer (BD/BE) | Migraciones MySQL y endpoints REST PHP/PDO para miembros, reuniones, asistencias y ponencias | **Completado** |
| **Brayan Ramiro Reyes Cárdenas** | Developer (FE/UI) | Vistas `miembros.html`, `reuniones.html`, `celular.html` y pruebas E2E integradas con API | **Completado** |

**Vo. Bo. Docente Titular:** Dr. Claudio Ernesto Florián Arenas — *Morelia, Michoacán, México*