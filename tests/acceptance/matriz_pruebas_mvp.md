# Matriz de Trazabilidad y Casos de Prueba de Aceptación (MVP + Ampliación)

**Proyecto:** NETX — Plataforma de Gestión de Networking Empresarial  
**Última ejecución verificada:** 6 de diciembre de 2026 (rama `main`, PHP 8.4.27, MySQL 8.0, Microsoft Edge / Playwright Core 1.56.1)  
**Resultado global:** **12/12 suites automatizadas aprobadas (100%)** · **20/20 HUs MVP (91 pts)** + **10/10 HUs Ampliación (49 pts)** verificadas.

---

## 1. Matriz de Trazabilidad RF → HU → Prueba → Resultado

| RF | Requisito Funcional | HUs Asociadas | Sprint | Caso(s) de Prueba | Suite Automatizada | Resultado (06/12/2026) |
|---|---|---|---|---|---|---|
| **RF-01** | Control de acceso y roles | `HU-01`, `HU-02` | Sprint 1 | `CP-01`, `CP-02` | `operacion.e2e.cjs`, `gestion.e2e.cjs`, `publicacion.cjs` | **PASS** |
| **RF-02** | Configuración de reglas del capítulo | `HU-03`, `HU-04`, `HU-05` | Sprint 1 | `CP-03` | `operacion.e2e.cjs`, `planeacion.e2e.cjs` | **PASS** |
| **RF-03** | Gestión de miembros, categorías y crecimiento | `HU-06` a `HU-10` | Sprints 1–2 | `CP-04`, `CP-05`, `CP-06` | `operacion.e2e.cjs`, `planeacion.e2e.cjs` | **PASS** |
| **RF-04** | Gestión de reuniones, invitados y capacitación | `HU-11`, `HU-12` | Sprint 2 | `CP-07`, `CP-08`, `CP-16` | `operacion.e2e.cjs`, `gestion.e2e.cjs` | **PASS** |
| **RF-05** | Registro de asistencia y suplencia | `HU-13`, `HU-14` | Sprint 2 | `CP-09` | `operacion.e2e.cjs`, `celular.e2e.cjs` | **PASS** |
| **RF-06** | Control del pitch semanal | `HU-15` | Sprint 2 | `CP-10` | `operacion.e2e.cjs` | **PASS** |
| **RF-07** | Programación de presentaciones centrales | `HU-16`, `HU-17` | Sprint 2 | `CP-11` | `planeacion.e2e.cjs`, `ponencias.e2e.cjs` | **PASS** |
| **RF-08** | Registro y cuota mínima de referidos | `HU-18` (MVP) · `HU-22` (Amp.) | Sprint 3 | `CP-12`, `CP-15` | `referidos.e2e.cjs`, `celular.e2e.cjs`, `gestion.e2e.cjs` | **PASS** |
| **RF-09** | Seguimiento del embudo y negocio ganado | `HU-19` (MVP) · `HU-20`, `HU-21` (Amp.) | Sprint 3 | `CP-13`, `CP-15` | `referidos.e2e.cjs`, `negocio-ganado.e2e.cjs` | **PASS** |
| **RF-10** | Administración básica de cuotas y pagos | `HU-23`, `HU-24`, `HU-25` | Ampliación | `CP-17` | `gestion.e2e.cjs` | **PASS** |
| **RF-11** | Gestión de incumplimientos y sanciones | `HU-26`, `HU-27` | Ampliación | `CP-18` | `gestion.e2e.cjs` | **PASS** |
| **RF-12** | Indicadores, notificaciones y auditoría | `HU-28` (Sprint 4 MVP) · `HU-29`, `HU-30` (Amp.) | Sprint 4 | `CP-14`, `CP-19`, `CP-20` | `dashboard.e2e.cjs`, `gestion.e2e.cjs`, `correo.cjs` | **PASS** |

---

## 2. Casos de Prueba de Aceptación (Gherkin) — MVP (CP-01 a CP-14)

### Sprint 1 — Acceso, Reglas y Membresía Base (`HU-01` a `HU-09`)

- **CP-01 (`HU-01` / `RF-01`) — Inicio de sesión exitoso por rol** — **PASS**
  - **Dado** un usuario registrado con estatus `Activo` y contraseña válida en MySQL,
  - **Cuando** envía su correo y contraseña desde `frontend/login.html` a `backend/api/login.php`,
  - **Entonces** el backend regenera el ID de sesión, retorna sus datos y rol y redirige a `frontend/index.html`.
- **CP-02 (`HU-02` / `RF-01`) — Rechazo de credenciales inválidas o usuario inactivo** — **PASS**
  - **Dado** un intento de acceso con contraseña incorrecta, correo inexistente o usuario en `Baja`,
  - **Cuando** se envía el formulario o se revoca una cuenta activa,
  - **Entonces** el servidor responde HTTP `401`/`403` con mensaje genérico y bloquea sesiones previas revocadas.
- **CP-03 (`HU-03`, `HU-04`, `HU-05` / `RF-02`) — Configuración paramétrica de reglas** — **PASS**
  - **Dado** un `Administrador` autenticado en `frontend/reglas.html`,
  - **Cuando** actualiza cuota semanal de referidos, tope de inasistencias, duración de pitch y presentaciones vía `PUT backend/api/rules.php`,
  - **Entonces** los valores persisten en MySQL y se reflejan de inmediato para los demás roles (los miembros reciben `403` al intentar editar).
- **CP-04 (`HU-06`, `HU-07` / `RF-03`) — Alta de miembro y exclusividad de giro** — **PASS**
  - **Dado** un miembro `Activo` en una categoría empresarial,
  - **Cuando** el administrador intenta registrar otro socio `Activo` en el mismo giro vía `POST backend/api/member-save.php`,
  - **Entonces** la columna generada `categoria_activa` + índice único y la validación del backend bloquean el registro con HTTP `409`.
- **CP-05 (`HU-08`, `HU-09` / `RF-03`) — Edición y baja definitiva con liberación de giro** — **PASS**
  - **Dado** un miembro `Activo` en el padrón,
  - **Cuando** se actualiza su empresa/contacto o cambia su estatus a `Baja` vía `PUT backend/api/member-save.php`,
  - **Entonces** los cambios persisten en MySQL, su sesión abierta queda invalidada (`401`) y el giro queda disponible.

### Sprint 2 — Crecimiento y Operación de Reuniones (`HU-10` a `HU-17`)

- **CP-06 (`HU-10` / `RF-03`) — Registro del socio originador y meta anual** — **PASS**
  - **Dado** un socio activo existente,
  - **Cuando** se asigna como `originadorId` (`id_referido_por`) de un nuevo miembro,
  - **Entonces** `backend/api/state.php` persiste la relación y calcula `ingresosOriginadosAnio` e `ingresosOriginados12Meses` contra la meta configurada.
- **CP-07 (`HU-11` / `RF-04`) — Programar nueva reunión semanal** — **PASS**
  - **Dado** un administrador o coordinador en `frontend/reuniones.html`,
  - **Cuando** crea una reunión con fecha, horario válido, sede y orden del día vía `POST backend/api/meetings.php`,
  - **Entonces** se guarda con HTTP `201` (rechaza horario invertido con `422`) y se conserva seleccionada al recargar.
- **CP-08 (`HU-12` / `RF-04`) — Registro de invitados y capacitación semanal** — **PASS**
  - **Dado** una reunión seleccionada,
  - **Cuando** se captura capacitación (tema/ponente) y se registran visitantes externos,
  - **Entonces** ambos se persisten en MySQL y respetan el cupo configurado de la sede.
- **CP-09 (`HU-13`, `HU-14` / `RF-05`) — Asistencia móvil, suplente y doble confirmación** — **PASS**
  - **Dado** un socio autenticado (en escritorio o `frontend/celular.html`),
  - **Cuando** marca asistencia o suplente (`POST backend/api/attendance.php`),
  - **Entonces** llega aviso a la campana del administrador, quien puede confirmar Presente, confirmar Suplente (exigiendo nombre previo en modal), rechazar solicitud o marcar Inasistencia de forma diferenciada.
- **CP-10 (`HU-15` / `RF-06`) — Cronómetro y registro de pitch de 2 minutos** — **PASS**
  - **Dado** una reunión abierta y un socio con asistencia confirmada,
  - **Cuando** se registra el pitch vía `PATCH backend/api/attendance.php` (`action: 'pitch'`),
  - **Entonces** persisten `pitch_realizado` y `pitch_tiempo_seg` en MySQL.
- **CP-11 (`HU-16`, `HU-17` / `RF-07`) — Rotación, confirmación e historial de ponencias de 10 min** — **PASS**
  - **Dado** dos o más reuniones programadas,
  - **Cuando** el sistema asigna ponentes por rotación cíclica, se reprograma un intercambio (`POST backend/api/presentations.php`) o se confirma una ponencia individual,
  - **Entonces** no se repiten ponentes antes de completar el ciclo, el historial anual filtra por año/ponente/estado y las reuniones finalizadas quedan protegidas (`409`).

### Sprint 3 — Referidos Base (`HU-18`, `HU-19`)

- **CP-12 (`HU-18` / `RF-08`) — Emisión de referido entre socios** — **PASS** (`tests/referidos.e2e.cjs`)
  - **Dado** un socio emisor y un receptor activos en `frontend/referidos.html`,
  - **Cuando** se captura prospecto, empresa, correo o teléfono y necesidad comercial,
  - **Entonces** `POST backend/api/referrals.php` responde HTTP `201` con estado inicial `'Referido'`, persiste tras recargar y escapa caracteres HTML/XSS.
- **CP-13 (`HU-19` / `RF-09`) — Bloqueo de prospectos activos duplicados** — **PASS** (`tests/referidos.e2e.cjs`)
  - **Dado** un prospecto en cualquiera de los 5 estados activos (`Referido`, `Contacto`, `Reunión 1-a-1`, `Oportunidad`, `Cotización`) para un receptor,
  - **Cuando** se intenta registrar nuevamente por mismo nombre **o** misma empresa para el mismo receptor,
  - **Entonces** el backend responde HTTP `409`, no inserta fila, muestra el aviso en el modal y conserva lo capturado (mismo prospecto para otro receptor sí devuelve `201`).

### Sprint 4 — Dashboard Consolidado y Release (`HU-28`)

- **CP-14 (`HU-28` / `RF-12`) — Indicadores reales y gráficas en Dashboard** — **PASS** (`tests/dashboard.e2e.cjs`)
  - **Dado** datos reales almacenados en MySQL (miembros activos, reuniones finalizadas, asistencias, referidos abiertos y cerrados como Ganado),
  - **Cuando** un administrador o socio abre `frontend/index.html`,
  - **Entonces** las tarjetas KPI, la gráfica de barras de categorías, la gráfica de dona de asistencia y la tabla de oportunidades abiertas reflejan exactamente MySQL (excluyendo cerrados de oportunidades activas, aislando datos ajenos para el rol Miembro y sin desbordamiento en viewport móvil de 390 px).

---

## 3. Casos de Prueba Adicionales Verificados (Módulos Ampliados y Calidad)

| Caso | Módulo / Requisito | Suite | Resultado (06/12/2026) |
|---|---|---|---|
| **CP-15** | Embudo 6 fases (`HU-20`) y Negocio Ganado con centavos, generador y no duplicación (`HU-21`) | `tests/negocio-ganado.e2e.cjs` | **PASS** (4,880 ms) |
| **CP-16** | Invitados/Prospectos con cupo transaccional y conversión a socio conservando originador | `tests/gestion.e2e.cjs` | **PASS** (11,569 ms) |
| **CP-17** | Finanzas (`HU-23` a `HU-25`): conceptos, cargo único, abonos, concurrencia, saldo y CSV | `tests/gestion.e2e.cjs` | **PASS** |
| **CP-18** | Cumplimiento y Sanciones (`HU-26`, `HU-27`): evaluación automática, ratificación y revocación | `tests/gestion.e2e.cjs` | **PASS** |
| **CP-19** | Notificaciones, buzón local MIME y entrega SMTP local (`HU-29`) | `tests/gestion.e2e.cjs`, `tests/correo.cjs` | **PASS** (787 ms) |
| **CP-20** | Auditoría encadenada SHA-256 protegida con triggers MySQL (`HU-30`), HTTPS/HSTS/CSP, Día/Oscuro con contraste `axe-core` y 10 consultas concurrentes en 234 ms (`RNF-01`) | `tests/correo.cjs`, `tests/publicacion.cjs`, `tests/tema.e2e.cjs`, `tests/gestion.e2e.cjs` | **PASS** |
