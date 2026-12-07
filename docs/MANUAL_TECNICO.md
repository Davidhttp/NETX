# Manual Técnico — Proyecto NETX

**Stack:** PHP 8.3 / 8.4 (PDO) · MySQL 8.0 / MariaDB 11.4 (InnoDB) · HTML5 / Bootstrap 5.3.3 / Chart.js 4.4.1 / JS ES6+  
**Repositorio:** `https://github.com/Davidhttp/NETX`

---

## 1. Estructura del Repositorio

```text
NETX/
├── public/                     # Única raíz web en producción (index.php, .htaccess)
├── backend/
│   ├── api/                    # 18 endpoints REST JSON + _bootstrap.php
│   ├── config/                 # env.php, database.php, auth.php, web.php
│   ├── scripts/                # CLI: install, migrate, doctor, create-admin, local, notifications,
│   │                           #      configure-public, check-public, package-public, seed_users
│   ├── vendor/phpmailer/       # PHPMailer 7.2.0 + licencia
│   ├── domain.php              # Reglas, miembros, reuniones, rotación, asistencias, referidos
│   ├── gestion.php             # Finanzas, cumplimiento, visitas, avisos, reportes, auditoría
│   └── correo.php              # Buzón local MIME (.eml) y transporte SMTP
├── database/
│   ├── NETX_DB.sql             # Esquema base (roles, usuarios, categorias, miembros, reglas, referidos)
│   └── migrations/             # 002_operacion.sql, 003_gestion.sql, 004_asistencia.sql, 005_visitas.sql
├── frontend/                   # 13 vistas HTML + celular.html + assets/ (css, js, img, vendor)
├── deploy/environment.example  # Plantilla de variables para producción HTTPS
├── docs/                       # Documentación técnica, de usuario, despliegue, IA y bitácoras Scrum
├── tests/                      # 12 suites automatizadas (Playwright + Node) y matriz de aceptación
├── scripts/                    # Lanzadores Windows (php-command.cmd, local-tools.ps1)
├── PREPARAR-NETX.cmd           # Instalador guiado en Windows
├── ABRIR-NETX.cmd              # Arranque local en http://127.0.0.1:8000
├── PROCESAR-NOTIFICACIONES.cmd # Procesador CLI de recordatorios y cola de correo
└── router.php                  # Enrutador para servidor embebido local
```

---

## 2. Catálogo de Endpoints REST (`backend/api/`)

Todos los endpoints protegidos validan sesión activa y estado del usuario en MySQL en cada solicitud (`netx_require_login()`).

| Endpoint | Métodos | Roles Permitidos | Descripción |
|---|---|---|---|
| `login.php` | `POST` | Público | Autentica credenciales (`password_verify`), regenera ID de sesión y fija cookie `HttpOnly` (`Secure` en HTTPS). |
| `logout.php` | `POST` | Autenticado | Cierra sesión y limpia cookie. |
| `me.php` | `GET` | Autenticado | Devuelve perfil y permisos del usuario conectado. |
| `state.php` | `GET` | Autenticado | Estado consolidado filtrado por rol (miembros, reglas, reuniones, asistencias, referidos, distribución de asistencia y notificaciones). |
| `members.php` | `GET` | Socios/Directiva | Lista de socios activos para selectores (p. ej. receptores de referidos). |
| `member-save.php` | `POST`, `PUT` | Admin (y `?profile=1` propio) | Alta/edición/suspensión/baja de socios, validación de exclusividad de giro (`409`) y actualización segura de perfil propio. |
| `rules.php` | `GET`, `PUT` | Lectura socios · Edición Admin | Consulta y actualización de reglas paramétricas y configuración del capítulo. |
| `meetings.php` | `GET`, `POST`, `PATCH` | Directiva / Coord. (lectura socios) | Consulta de cola de rotación (`?action=rotation`), creación/edición de reuniones, agenda, capacitación e invitados. |
| `attendance.php` | `POST`, `PATCH` | Socios (`POST`) · Directiva/Coord (`PATCH`) | Solicitud de asistencia/suplente, doble confirmación, rechazo/inasistencia y registro de pitch (`action=pitch`). |
| `presentations.php` | `POST`, `PATCH` | Admin / Coord. | Intercambio transaccional de turnos de 10 min entre reuniones abiertas y confirmación/cancelación individual de ponencias. |
| `referrals.php` | `GET`, `POST`, `PATCH` | Socios / Directiva | Listado filtrado, emisión (`201`) con candado de duplicados activos (`409`) y avance de embudo / cierre Ganado con monto (`> 0`). |
| `finance.php` | `GET`, `POST` | Propio socios · Gestión Admin | Conceptos de cuota, cargos únicos por periodo, abonos parciales idempotentes en centavos y anulaciones con motivo. |
| `compliance.php` | `GET`, `POST` | Propio socios · Gestión Directiva | Evaluación automática de faltas/adeudos, incidencias manuales, resolución, ratificación de suspensión/baja y revocación. |
| `guests.php` | `GET`, `POST`, `PATCH` | Socios / Visitantes / Directiva | Registro con cupo transaccional (`409` al llenar), confirmación, asistencia separada, seguimiento prospecto y conversión a socio. |
| `notifications.php` | `GET`, `POST` | Autenticado | Avisos internos, buzón local, descarga `.eml` (`?eml=ID`), preferencias por categoría y ejecución de recordatorios. |
| `reports.php` | `GET`, `POST` | Socios (propio) · Directiva (capítulo) | Indicadores por rango de fechas, exportación CSV (con neutralización de fórmulas) y configuración de pesos del índice de desempeño. |
| `users.php` | `GET`, `POST`, `PUT` | Admin (`PUT action=perfil` propio) | Gestión de cuentas de los 7 roles RBAC (`administrador_general`, `administrador`, `presidente`, `coordinador`, `miembro`, `invitado`, `prospecto`). |
| `audit.php` | `GET` | Admin / Presidencia | Verificación criptográfica de cadena SHA-256 y consulta de las últimas 200 operaciones auditadas. |

---

## 3. Controles de Seguridad Implementados

- **Contraseñas:** Hash criptográfico con `password_hash()` y verificación constante `password_verify()`; jamás se registran en auditoría ni en logs.
- **Sesiones:** Cookies `HttpOnly`, `SameSite=Lax`, `Secure` obligatorio bajo HTTPS y regeneración de identificador al iniciar sesión.
- **Revocación inmediata:** Si un usuario es dado de baja o suspendido, el siguiente llamado a cualquier API responde HTTP `401`.
- **Protección contra inyección y XSS:** Consultas SQL 100% parametrizadas con PDO (`ATTR_EMULATE_PREPARES => false`) y escape de HTML en el renderizado del cliente.
- **Protección de archivos privados:** En producción `public/` es la única raíz servida; rutas hacia `/.env`, `/backend/config/*`, `/database/*` y traversal (`..`) devuelven HTTP `404`.
- **Auditoría inmutable:** Cadena SHA-256 verificable + triggers MySQL contra `UPDATE` y `DELETE`.

---

## 4. Variables de Entorno (`.env`)

Ver plantilla completa en [`.env.example`](../.env.example) y [`deploy/environment.example`](../deploy/environment.example). Variables críticas:
- `APP_ENV` (`local` o `production`), `APP_DEBUG=false`, `APP_URL` (HTTPS obligatorio en producción).
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS`, `DB_CHARSET=utf8mb4`.
- `SESSION_NAME=NETXSESSID`, `SESSION_LIFETIME=28800`.
- `MAIL_TRANSPORT` (`local` o `smtp`), `MAIL_HOST`, `MAIL_PORT`, `MAIL_ENCRYPTION`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM`.

---

## 5. Ejecución de Pruebas Automatizadas

> **Advertencia:** Ejecutar las suites E2E **únicamente** contra una base de datos desechable (`NETX_E2E_DISPOSABLE=1`), nunca contra datos reales de producción.

```powershell
# 1. Instalar dependencias de prueba (una sola vez)
npm.cmd install --ignore-scripts --no-package-lock

# 2. Preparar esquema, migraciones y seed en BD desechable
php backend/scripts/migrate.php
php backend/scripts/seed_users.php

# 3. Levantar servidor local
php -S 127.0.0.1:8000 -t public public/index.php

# 4. Ejecutar suites con variables de entorno desechables
$env:NETX_E2E_BASE_URL='http://127.0.0.1:8000'
$env:NETX_E2E_PASSWORD='ci-test-only-2026'
$env:NETX_E2E_DISPOSABLE='1'
node tests/instalacion.cjs
node tests/operacion.e2e.cjs
node tests/referidos.e2e.cjs
node tests/dashboard.e2e.cjs
node tests/celular.e2e.cjs
node tests/negocio-ganado.e2e.cjs
node tests/planeacion.e2e.cjs
node tests/gestion.e2e.cjs
node tests/ponencias.e2e.cjs
node tests/tema.e2e.cjs
node tests/correo.cjs
node tests/publicacion.cjs
```
