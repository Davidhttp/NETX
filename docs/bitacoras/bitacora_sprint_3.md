# Bitácora de Seguimiento y Cierre — Sprint 3

**Instituto Tecnológico de Morelia**  
**Tecnológico Nacional de México (TecNM)** · Departamento de Sistemas y Computación · Ingeniería de Software  

**Proyecto:** NETX — Plataforma de Gestión de Networking Empresarial  
**Periodo Planificado del Sprint 3:** 9 al 22 de noviembre de 2026 (Semanas 7–8)  
**Cierre Efectivo e Integración en `main`:** 3 de diciembre de 2026 (commit `b8299d2`, PR `#31`)  
**Verificación QA Local:** 6 de diciembre de 2026  
**Docente Titular:** Dr. Claudio Ernesto Florián Arenas  

**Equipo Scrum:**
- **David Heredia Tapia** — Scrum Master
- **Diego Uriel Méndez Rodríguez** — Product Owner
- **Alberto Montoya Arriaga** — Developer (Backend & BD)
- **Brayan Ramiro Reyes Cárdenas** — Developer (Frontend & UI)

---

## 1. Meta del Sprint 3 (Sprint Goal)
> "Habilitar la emisión e intercambio estructurado de referidos entre socios con persistencia en MySQL (`HU-18`), garantizando el bloqueo automático en tiempo real de prospectos activos duplicados hacia un mismo receptor (`HU-19`), e integrar los flujos operativos pendientes de asistencia móvil con notificación al administrador y simplificación visual de la plataforma."

**Alcance Comprometido en MVP (Planeación v1.1):** 2 Historias de Usuario (**8 Story Points**: `HU-18` y `HU-19`).  
**Alcance Real Integrado en `main` al Cierre del Sprint 3:** Además del 100% del compromiso MVP de Sprint 3 (`HU-18` y `HU-19`), se cerró la persistencia real PHP/MySQL de todos los módulos operativos previos (`M1`, `M2`, `M3`), la vista de teléfono (`frontend/celular.html`), el rediseño visual **Cristal** con modos **Día/Oscuro** persistentes y la ampliación completa de los módulos del reto (`HU-20` a `HU-27`, `HU-29`, `HU-30`).

---

## 2. Estado del Sprint Backlog y Cambios Reales Integrados

### 2.1 Compromiso Formal MVP del Sprint 3 (8 Story Points)

| ID | Historia de Usuario | Mód. | Pts | Requisito ERS / Regla | Issue | Evidencia en `main` (`b8299d2`) | Estado |
|---|---|---|---|---|---|---|---|
| **HU-18** | Registro e intercambio de referidos entre socios | M4 | 5 | `RF-08` / `RN-REF-01` | [#28](https://github.com/Davidhttp/NETX/issues/28) | Tabla `referidos` en `database/NETX_DB.sql`, endpoints `GET/POST/PATCH` en `backend/api/referrals.php`, interfaz conectada en `frontend/referidos.html` + `frontend/assets/js/referidos.js`. | **Completado y Probado (`CP-12`)** |
| **HU-19** | Bloqueo de prospectos activos duplicados | M4 | 3 | `RF-09` / `RN-REF-02` | [#29](https://github.com/Davidhttp/NETX/issues/29) | Índice `idx_referidos_receptor_estado`, validación transaccional en `backend/api/referrals.php` (HTTP `409 Conflict` por nombre o empresa en los 5 estados activos) y alerta accesible en modal conservando captura. | **Completado y Probado (`CP-13`)** |

### 2.2 Acuerdos Adicionales del Equipo e Integraciones del Commit `b8299d2`

Conforme a los acuerdos internos del equipo (grupo de seguimiento) y al PR `#31` fusionado en `main` el 3 de diciembre de 2026:

1. **Consolidación de persistencia PHP/MySQL (`M1`, `M2`, `M3`):** Se reemplazó el almacenamiento temporal del navegador (`localStorage`) por lectura y escritura real en MySQL mediante `backend/api/state.php`, `member-save.php`, `rules.php`, `meetings.php`, `attendance.php` y `presentations.php`, respaldados por las migraciones `002_operacion.sql`, `004_asistencia.sql` y `005_visitas.sql`.
2. **Vista de teléfono para pruebas de asistencia y operación móvil (`frontend/celular.html`):** Implementada con marco de celular en 3 tamaños (`360×740`, `390×780`, `430×844`), botón **Vista celular** en encabezados de escritorio, sesión compartida con el servidor y flujo real donde un socio registra asistencia y llega la alerta a la campana del administrador para **confirmar**, **marcar suplente** (solicitando nombre previo) o **rechazar**.
3. **Simplificación visual y modos Día/Oscuro (`cristal.css`, `theme.css`, `theme.js`):** Evolución hacia el diseño minimalista **Cristal** manteniendo colores semánticos de estado (verde, amarillo, rojo), contraste verificado con `axe-core` y selector persistente de modo Día/Oscuro sincronizado entre escritorio, gráficas y vista celular.
4. **Ampliación de módulos del reto NETX (`003_gestion.sql`):** Incorporación de embudo comercial y Negocio Ganado trazable (`HU-20`, `HU-21`, `HU-22`), Cuotas y Estado de Cuenta (`HU-23` a `HU-25`), Cumplimiento y Sanciones con ratificación (`HU-26`, `HU-27`), Invitados/Prospectos con cupo y conversión a socio, Avisos y Buzón local + soporte SMTP (`HU-29`), Auditoría encadenada SHA-256 con triggers MySQL (`HU-30`), Reportes e Índice de Desempeño, y gestión de los 7 roles RBAC.
5. **Preparación de despliegue HTTPS y arranque local Windows:** Punto de entrada seguro `public/index.php` (cabeceras HSTS, CSP, `X-Frame-Options`, bloqueo de `.env` y scripts internos), scripts `PREPARAR-NETX.cmd`, `ABRIR-NETX.cmd`, `PROCESAR-NOTIFICACIONES.cmd`, `configure-public.php`, `check-public.php` y `package-public.cjs`.

---

## 3. Trazabilidad Real de Commits del Sprint 3

| Commit | Fecha | Autor (GitHub) | Resumen de cambios reales |
|---|---|---|---|
| `6605e68` – `ce5d8a8` | 2026-11-23 | `DiegoUMR` | Documentación base (`CONTRIBUTING.md`, matriz de pruebas, bitácoras) y cierre visual/funcional de `HU-10` a `HU-17` en `feature/diego-sprint1-2`. |
| `fdb3784` | 2026-11-23 | `Albertico` | Esquema inicial de tabla `referidos` y backend PHP para Sprint 3 (`feature/beto-sprint3`). |
| `5aa2f0c` | 2026-11-24 | `Albertico` | Consumo inicial de API en `frontend/referidos.html` y `backend/api/referrals.php`. |
| `187bca9` | 2026-12-01 | `Rony4889` | Cierre técnico de `HU-18` y `HU-19`: validaciones, manejo `409`/`422`, protección doble envío y suite `tests/referidos.e2e.cjs`. |
| `5aece3b` | 2026-12-01 | `Rony4889` | Integración del backend de Alberto y frontend de Brayan para Sprint 3. |
| `b9fbccd` – `a000dc4` | 2026-12-01 / 02 | `Rony4889` | Mejoras interactivas de referidos, verificación de contraste y simplificación visual. |
| `1ee4353` – `accb1fb` | 2026-12-02 | `Rony4889` | Diseño Cristal, operación real en MySQL para todos los módulos, CI en GitHub Actions y lanzadores Windows. |
| `8637e10` | 2026-12-02 | `Rony4889` | Vista celular real (`frontend/celular.html`) con sesión y datos compartidos. |
| `d510b3c` – `0e193d0` | 2026-12-02 | `Rony4889` | GNC trazable, rotación e historial de ponencias, finanzas, sanciones, invitados, avisos/buzón y reportes. |
| `2f804e9` – `8244ba9` | 2026-12-02 | `Rony4889` | Confirmación individual de ponencias, preparación HTTPS/hosting compartido y ocultamiento de credenciales demo en producción. |
| `c78a22e` – `a623dd6` | 2026-12-03 | `Rony4889` | Modal de suplente antes de confirmar, modos Día/Oscuro persistentes, contraste del menú en oscuro, separación clara de inasistencias y portales de invitados. |
| `b8299d2` | 2026-12-03 | `Rony4889` | **Merge PR `#31` en `main`:** integración completa de NETX funcional y correcciones de asistencia y apariencia. |

---

## 4. Registro de Daily Scrums del Sprint 3

> **Nota de transparencia Scrum:** Debido al empalme de entregas y exámenes parciales de otras asignaturas del semestre (riesgo `RSK-02` identificado en la Planeación v1.1), el equipo no logró sostener sesiones diarias todos los días hábiles del periodo planificado. Se concentraron **5 sesiones breves de sincronización (Daily Scrum)** en los hitos críticos del sprint, complementadas con seguimiento asíncrono por WhatsApp y GitHub.

### Daily #1 — Martes 10 de noviembre de 2026 (09:00 – 09:15)
- **Participantes:** David Heredia (SM), Diego Méndez (PO), Alberto Montoya (Dev BE), Brayan Reyes (Dev FE).
- **David (SM):** Revisó el estado de `main` tras la fusión del esquema base (`cf0e93a`) y validó que el repositorio estuviera limpio para arrancar el módulo de referidos.
- **Diego (PO):** Confirmó el alcance comprometido del Sprint 3 (`HU-18` y `HU-19`, 8 pts) y recordó los criterios de aceptación `CP-12` y `CP-13`.
- **Alberto (Dev BE):** Inició el análisis del diseño de la tabla `referidos` y sus llaves foráneas hacia `miembros`, además del índice en `(id_receptor, estado)` para el candado de duplicados.
- **Brayan (Dev FE):** Revisó la estructura actual de `frontend/referidos.html` para planear el reemplazo de `localStorage` por consumo `fetch` a PHP.
- **Impedimentos:** Alta carga de prácticas y exámenes en otras materias de la semana; se acordó avanzar de forma modular y priorizar primero la tabla SQL y los endpoints base.

### Daily #2 — Miércoles 18 de noviembre de 2026 (19:30 – 19:45)
- **Participantes:** David Heredia (SM), Diego Méndez (PO), Alberto Montoya (Dev BE), Brayan Reyes (Dev FE).
- **David (SM):** Dio seguimiento al atraso por carga académica y coordinó el cierre de issues pendientes para destrabar el flujo de Sprint 3.
- **Diego (PO):** Avanzó en la redacción de la matriz de pruebas de aceptación (`matriz_pruebas_mvp.md`) y la verificación de criterios de `HU-10` a `HU-17`.
- **Alberto (Dev BE):** Reportó el esquema preliminar de `referidos` y la lógica SQL para detectar duplicados activos en los 5 estados previos al cierre (`Referido` a `Cotización`).
- **Brayan (Dev FE):** Definición de estados de carga y manejo visual de error `409 Conflict` dentro del modal de emisión de referidos.
- **Impedimentos:** Falta de los issues `#28` y `#29` formalmente cargados en GitHub y desfase de días por entregas de otras materias; Diego asumió crear ambos issues antes del lunes 23.

### Daily #3 — Lunes 23 de noviembre de 2026 (19:00 – 19:15)
- **Participantes:** David Heredia (SM), Diego Méndez (PO), Alberto Montoya (Dev BE), Brayan Reyes (Dev FE).
- **Diego (PO):** Dio de alta los issues `#28` (`HU-18`) y `#29` (`HU-19`), publicó las tareas detalladas del Sprint 3 en el grupo del equipo y subió `CONTRIBUTING.md`, la matriz de pruebas y las bitácoras en su rama `feature/diego-sprint1-2`.
- **Alberto (Dev BE):** Subió el primer avance de Sprint 3 (`fdb3784`) en `feature/beto-sprint3` con la tabla `referidos` y la estructura base de `backend/api/referrals.php`.
- **Brayan (Dev FE):** Revisó el contrato JSON de `referrals.php` para acoplar el formulario de emisión y el listado de receptores activos.
- **David (SM):** Supervisó las ramas activas en GitHub para evitar conflictos al momento de integrar backend y frontend.
- **Impedimentos:** Ningún bloqueo técnico grave; se fijó el 24 de noviembre para que Alberto terminara el consumo base de la API.

### Daily #4 — Miércoles 25 de noviembre de 2026 (09:00 – 09:15)
- **Participantes:** David Heredia (SM), Alberto Montoya (Dev BE), Brayan Reyes (Dev FE). *(Diego ausente por examen; informó avance por mensaje).*
- **Alberto (Dev BE):** Confirmó la subida de su parte (`5aa2f0c`) en `feature/beto-sprint3` con `GET/POST` de referidos y consumo base en `referidos.html`, ofreciéndose a apoyar tareas restantes.
- **Brayan (Dev FE):** Inició la revisión exhaustiva de validaciones (recorte de espacios, teléfono o correo obligatorio, longitudes máximas y alerta `409` sin borrar el formulario) y pruebas contra MySQL.
- **David (SM):** Programó la revisión del incremento y definió que se requería mejorar la claridad del diseño y facilitar la demostración de asistencia desde móvil.
- **Impedimentos:** Bloqueo temporal de PHP en entorno Windows de pruebas por seguridad del sistema y necesidad de desacoplar los módulos anteriores de `localStorage`.

### Daily #5 — Martes 1 de diciembre de 2026 (20:50 – 21:05)
- **Participantes:** David Heredia (SM), Diego Méndez (PO), Alberto Montoya (Dev BE), Brayan Reyes (Dev FE).
- **David (SM):** Alineó el cierre definitivo del Sprint 3 y el arranque del Sprint 4: confirmó los dos ajustes solicitados para frontend (botón y página en formato de teléfono para registrar asistencia con notificación al administrador para aceptar/rechazar, y diseño más simple y funcional) y acordó con Diego documentar Sprint 3 y cerrar Sprint 4.
- **Brayan (Dev FE):** Confirmó el cierre técnico de `HU-18` y `HU-19` (`187bca9`), la integración local con el trabajo de Alberto (`5aece3b`) y tomó el desarrollo de la vista celular (`celular.html`), el diseño **Cristal** y la migración a PHP/MySQL de todos los módulos operativos.
- **Alberto (Dev BE):** Confirmó disponibilidad para apoyar el despliegue en servidor público (`AlwaysData`) y validar la integración con MySQL/MariaDB.
- **Diego (PO):** Quedó a la espera del PR consolidado para ejecutar validación funcional de historias y coordinar la documentación de cierre de Sprint 3 y Sprint 4 con David.
- **Impedimentos:** Permisos de publicación resueltos mediante PR `#31`; PHP en Windows resuelto posteriormente instalando PHP oficial por WinGet.

---

## 5. Resultados de Verificación y Pruebas del Sprint 3

Ejecutadas el **6 de diciembre de 2026** en entorno local aislado (Windows, **PHP 8.4.27**, **MySQL 8.0** desechable en puerto `3307`, **Microsoft Edge / Playwright Core 1.56.1**) sobre la rama `main` (`b8299d2`):

| Prueba / Suite | Alcance Verificado | Resultado | Tiempo |
|---|---|---|---|
| Sintaxis PHP (`php -l`) | 42 archivos PHP (`backend/`, `public/`, `router.php`) | **PASS (0 errores)** | — |
| Sintaxis JS (`node --check`) | 13 archivos JavaScript (`frontend/assets/js/`) | **PASS (0 errores)** | — |
| Migraciones SQL | `NETX_DB.sql` + `migrate.php` (2 ejecuciones consecutivas) + `seed_users.php` | **PASS (idempotente)** | — |
| `tests/referidos.e2e.cjs` | **`CP-12` (`HU-18`)** alta 201, persistencia MySQL tras recarga, XSS escapado; **`CP-13` (`HU-19`)** HTTP 409 por nombre o empresa en los 5 estados activos, otro receptor 201, recuperación 500/422/401 y bloqueo de doble envío | **PASS** | 6,802 ms |
| `tests/operacion.e2e.cjs` | Permisos RBAC, exclusividad de giros, reglas, reuniones, asistencia, suplente con nombre obligatorio, rechazo/inasistencia separados, pitch y cierre de sesión | **PASS** | 16,354 ms |
| `tests/celular.e2e.cjs` | Marco `celular.html`, 3 viewports, sesión compartida, 6 pantallas, alta real 201, bloqueo 409, botón desde escritorio y permisos de miembro | **PASS** | 8,542 ms |
| `tests/negocio-ganado.e2e.cjs` | `HU-21` / `RF-09`: cierre monetario con centavos, conservación del generador, desglose, suma exacta en Dashboard/perfil y bloqueo 409 de doble cierre | **PASS** | 4,880 ms |
| `tests/tema.e2e.cjs` | Modos Día y Oscuro persistentes en 12 pantallas, gráficas, vista celular y contraste WCAG del menú de perfil con `axe-core` (0 violaciones) | **PASS** | 11,515 ms |

Además, las ejecuciones en GitHub Actions (`Integración PHP y bases de datos`, corrida `47237339411` sobre `a623dd6`) aprobaron las pruebas contra **MySQL 8.0** y **MariaDB 11.4**.

---

## 6. Verificación contra Definition of Done (DoD) — Sprint 3

- [x] **Código integrado en `main` sin conflictos:** PR `#31` fusionado en `main` (`b8299d2`).
- [x] **Pruebas de aceptación superadas al 100%:** `CP-12` (`HU-18`) y `CP-13` (`HU-19`) verificados con PHP/MySQL reales y Playwright.
- [x] **Adherencia a estándares:** Código modular PHP/PDO con consultas preparadas, HTML5/Bootstrap 5 y `CONTRIBUTING.md` incorporado al repositorio.
- [x] **Documentación técnica actualizada:** Esquema SQL, contratos de API, bitácoras (`BITACORA_SPRINT3.md`, `SPRINT3_ESTADO.md`, `AUDITORIA_REQUISITOS.md`, `RETO_FUNCIONAL.md` y esta bitácora formal) en `docs/`.
- [ ] **Validación formal del Product Owner y cierre de tarjetas en GitHub Projects:** Pendiente de marcar `#28` y `#29` como `Closed` / `Done` tras la inspección final conjunta de Diego (PO) y David (SM).

---

## 7. Sprint Review y Sprint Retrospective (Sprint 3)

### Sprint Review (3 de diciembre de 2026)
- Se demostró la aplicación funcionando con PHP y MySQL reales (sin `localStorage`), incluyendo la emisión de referidos (`HU-18`), el candado `409` ante prospectos activos duplicados (`HU-19`), la vista celular (`celular.html`) para registro de asistencia con aviso en la campana del administrador, y el modo Día/Oscuro.
- **Observación clave:** El incremento superó el mínimo del Sprint 3 al integrar también los módulos financieros, disciplinarios, de invitados, avisos y auditoría; queda pendiente cerrar las tarjetas en el tablero de GitHub Projects y completar el cierre de Sprint 4 (verificación dedicada de Dashboard `HU-28`, documentación final y decisión de despliegue público).

### Sprint Retrospective (Técnica de 3 Columnas)
- **¿Qué debemos seguir haciendo?**
  - Mantener pruebas automatizadas reproducibles (`tests/*.e2e.cjs`) contra bases desechables antes de fusionar cambios a `main`.
  - Mantener la separación de configuración privada (`.env`) y datos de prueba fuera de Git.
- **¿Qué debemos detener?**
  - Acumular varios días sin actualizar el tablero de GitHub Projects ni cerrar issues ya implementados en código.
  - Trabajar en ramas paralelas prolongadas sin sincronizar pronto con `main` (como ocurrió entre `feature/diego-sprint1-2` y `feature/netx-funcional-cristal`).
- **¿Qué debemos comenzar a hacer (Plan de Mejora para Sprint 4)?**
  1. **Acción 1:** Ejecutar el CI de GitHub Actions también en cada `push` a `main` e incorporar una prueba dedicada para `HU-28` (`CP-14`).
  2. **Acción 2:** Consolidar toda la documentación final del reto (manuales técnico y de usuario, arquitectura/ER, guía de despliegue e informe de IA) y cerrar formalmente los issues en GitHub antes de la entrega del 11 de diciembre.

---

## 8. Declaración de Conformidad (Cierre del Sprint 3)

| Integrante | Rol Scrum | Entregables del Sprint 3 | Estatus |
|---|---|---|---|
| **David Heredia Tapia** | Scrum Master | Coordinación de cierre, pruebas locales integrales, bitácora Scrum y consolidación documental | **Completado** |
| **Diego Uriel Méndez Rodríguez** | Product Owner | Alta de issues `#28`/`#29`, definición Gherkin (`CP-12`, `CP-13`) y validación funcional | **Pendiente cierre formal en tablero** |
| **Alberto Montoya Arriaga** | Developer (BD/BE) | Tabla `referidos` MySQL, API `backend/api/referrals.php` y avance de despliegue AlwaysData | **Completado** |
| **Brayan Ramiro Reyes Cárdenas** | Developer (FE/UI) | Validaciones `HU-18`/`HU-19`, diseño Cristal, Día/Oscuro, vista celular, integración PHP/MySQL y pruebas E2E | **Completado** |

**Vo. Bo. Docente Titular:** Dr. Claudio Ernesto Florián Arenas — *Morelia, Michoacán, México*
