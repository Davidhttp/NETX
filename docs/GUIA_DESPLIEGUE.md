# Guía de Instalación, Despliegue y Recuperación — NETX

Este documento cubre la operación local en Windows, la puesta en producción HTTPS en un hosting PHP + MySQL/MariaDB (como **AlwaysData**) y la estrategia de respaldo y recuperación exigida para la entrega final.

---

## 1. Despliegue Local (Windows — Demostración / Desarrollo)

Para el detalle completo de Windows, consultar [`docs/INSTALACION_LOCAL.md`](INSTALACION_LOCAL.md). Resumen operativo:

1. **Prerrequisitos:** PHP 8.3+ (con `pdo_mysql`, `mbstring`, `openssl`) y MySQL Server 8.0 en ejecución.
2. **Primera preparación:** Ejecutar `PREPARAR-NETX.cmd` desde la raíz del proyecto.
   - Genera `.env` privado (ignorado por Git).
   - Ejecuta `backend/scripts/install.php` y `backend/scripts/migrate.php` (migraciones `002` a `005` + triggers de auditoría).
   - Solicita la creación del primer administrador si no existe ninguno.
3. **Arranque:** Ejecutar `ABRIR-NETX.cmd` y abrir `http://127.0.0.1:8000/frontend/login.html` (o `/frontend/celular.html` para la vista de teléfono).
4. **Diagnóstico:**
   ```bat
   scripts\php-command.cmd backend\scripts\doctor.php
   ```
   Debe retornar `connected: true`, `schemaReady: true` y `hasAdmin: true`.

---

## 2. Puesta en Producción HTTPS (AlwaysData / Hosting Compartido PHP)

### 2.1 Preparación del Paquete (sin credenciales ni seed de demo)
El script `backend/scripts/package-public.cjs` empaqueta únicamente los archivos versionados seguros (`public/`, `backend/`, `frontend/`, `database/`, `deploy/environment.example`), excluyendo `.env`, `seed_users.php`, logs y certificados locales:

```powershell
node backend/scripts/package-public.cjs ..\netx-release.tar.gz
```

### 2.2 Configuración en el Servidor (AlwaysData)
1. Crear una base de datos vacía MySQL 8.0 o MariaDB 11.4 y un usuario dedicado con permisos sobre esa base (incluyendo `TRIGGER` para la auditoría inmutable).
2. Descomprimir el paquete en `~/netx/releases/<SHA>` y apuntar el **Document Root (raíz web)** del sitio **exclusivamente a la carpeta `public/`** (nunca a la raíz del proyecto).
3. Habilitar **HTTPS obligatorio** (certificado TLS / Let's Encrypt provisto por el alojamiento).
4. Ejecutar la configuración inicial segura por SSH (sin pasar contraseñas por línea de comandos ni guardarlas en el historial):

```bash
php backend/scripts/configure-public.php <<'JSON'
{
  "APP_URL": "https://TU-SUBDOMINIO.alwaysdata.net",
  "DB_HOST": "mysql-TU-CUENTA.alwaysdata.net",
  "DB_PORT": 3306,
  "DB_NAME": "TU_BASE_NETX",
  "DB_USER": "TU_USUARIO_BD",
  "DB_PASS": "CONTRASEÑA_BD_PRIVADA",
  "ADMIN_NAME": "Administrador Capítulo Morelia",
  "ADMIN_EMAIL": "admin@tudominio.com",
  "ADMIN_PASSWORD": "ContraseñaSeguraMin12Chars!"
}
JSON
```

El script valida conexión, aplica esquema + migraciones, crea el primer administrador y guarda `.env` con permisos estrictos `0600` y `APP_ENV=production`, `APP_DEBUG=false`. En modo producción, `public/index.php` oculta automáticamente los accesos de demostración de `login.html`, exige `HTTPS` (`308`), activa `HSTS` y emite cookies `Secure; HttpOnly`.

### 2.3 Verificación Previa al Lanzamiento
Ejecutar en el servidor antes de la demostración:

```bash
php backend/scripts/check-public.php
curl -fsS https://TU-SUBDOMINIO.alwaysdata.net/healthz
```

`check-public.php` comprueba HTTPS en `APP_URL`, extensiones PHP, motor BD, tablas, triggers de auditoría, existencia de administrador, ausencia de cuentas de demostración (`admin@netx.com` / `Netx2026*`) y configuración SMTP si aplica.

### 2.4 Despliegue Automatizado por GitHub Actions (Referencia Rama `feature/deploy-alwaysdata`)
En la rama `feature/deploy-alwaysdata` (preparada por Alberto Montoya) se definió un job `desplegar-alwaysdata` que depende de que pasen las pruebas de integración y despliega por SSH usando los secretos `AD_USER`, `AD_HOST`, `AD_SSH_KEY` y `AD_KNOWN_HOSTS`, seguido de comprobación en `/healthz`.

### 2.5 Recordatorios Programados (Cron)
Para procesar recordatorios de reuniones, ponencias, cuotas de referidos y vencimientos sin navegador abierto:
```cron
0 7 * * * php /home/TU-CUENTA/netx/current/backend/scripts/notifications.php >> /home/TU-CUENTA/netx/logs/notifications.log 2>&1
```

---

## 3. Estrategia de Respaldo y Recuperación (Backup & Recovery)

### 3.1 Respaldo Periódico de Base de Datos (MySQL / MariaDB)
Programar un respaldo lógico diario consistente (`--single-transaction` para InnoDB sin bloquear lectura, incluyendo triggers de auditoría):

```bash
mysqldump \
  --single-transaction \
  --routines \
  --triggers \
  --default-character-set=utf8mb4 \
  -h "$DB_HOST" -u "$DB_USER" -p "$DB_NAME" \
  | gzip > ~/respaldos/netx_$(date +%Y%m%d_%H%M).sql.gz
chmod 600 ~/respaldos/netx_*.sql.gz
```

- **Retención recomendada:** 7 respaldos diarios + 4 respaldos semanales (fuera de `public/` y fuera de Git).
- **Respaldo de configuración:** Mantener copia cifrada de `.env` fuera del repositorio.

### 3.2 Procedimiento de Recuperación ante Desastres
1. Crear una base limpia `netx_db_restore` en `utf8mb4_unicode_ci`.
2. Importar el respaldo más reciente verificado:
   ```bash
   gunzip -c ~/respaldos/netx_YYYYMMDD_HHMM.sql.gz | mysql --default-character-set=utf8mb4 -h "$DB_HOST" -u "$DB_USER" -p netx_db_restore
   ```
3. Ejecutar `php backend/scripts/migrate.php` (idempotente) y `php backend/scripts/check-public.php`.
4. Verificar la integridad de la cadena de auditoría SHA-256 desde **Reportes → Consultar y verificar auditoría** (`GET backend/api/audit.php`).
5. Apuntar `DB_NAME` en `.env` (o restaurar sobre la base productiva en ventana de mantenimiento) y validar `/healthz`.
