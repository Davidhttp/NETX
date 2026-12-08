# Arquitectura y Modelo de Datos — Proyecto NETX

**Proyecto:** NETX — Plataforma de Gestión de Networking Empresarial  
**Institución:** Instituto Tecnológico de Morelia (TecNM) · Ingeniería de Software  
**Versión:** Release MVP + Módulos Ampliados (Diciembre 2026)

---

## 1. Estilo Arquitectónico y Justificación del Stack

NETX implementa una **arquitectura monolítica modular por capas** con separación clara entre presentación (Frontend HTML5/Bootstrap 5/JS), punto de entrada seguro (Front Controller), API REST JSON en PHP 8 y persistencia relacional en MySQL 8 / MariaDB 11.4 (motor InnoDB).

| Capa | Tecnología | Justificación Técnica y de Negocio |
|---|---|---|
| **Presentación** | HTML5 semántico, CSS3 (Cristal + Día/Oscuro), Bootstrap 5.3.3 local, Bootstrap Icons 1.11.3, Chart.js 4.4.1, JS ES6+ modular | Renderizado rápido sin pipeline pesado de empaquetado (Webpack/Vite), bibliotecas vendoreadas localmente para operar sin CDN externos y total compatibilidad móvil (incluyendo marco `celular.html`). |
| **Front Controller y Seguridad Web** | `public/index.php` + `backend/config/web.php` | Único directorio público en producción; aplica cabeceras CSP, HSTS, `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, fuerza HTTPS `308` y bloquea acceso web (`404`) a `.env`, `backend/config/`, `database/` y scripts CLI. |
| **API y Dominio** | PHP 8.3 / 8.4 (`declare(strict_types=1)`), PDO con consultas preparadas, `password_hash` (bcrypt/Argon) | Estándar nativo en hosting compartido económico (AlwaysData) y entornos Windows/Linux universitarios; validación estricta en servidor, RBAC de 7 roles y transacciones ACID en operaciones críticas. |
| **Persistencia** | MySQL 8.0 / MariaDB 11.4 (InnoDB, `utf8mb4_unicode_ci`) | Integridad referencial estricta, columnas generadas con índice único (`categoria_activa`), importes financieros en centavos enteros (`BIGINT UNSIGNED`), migraciones incrementales idempotentes (`002` a `005`) y triggers inmutables en `auditoria`. |
| **Notificaciones y Correo** | Buzón local en MySQL (`.eml`) + PHPMailer 7.2.0 (SMTP TLS/SSL) | Permite demostración confiable sin bloquear puertos en redes escolares (`MAIL_TRANSPORT=local`) y habilita correo real SMTP mediante `.env` privado en producción. |
| **Calidad y CI** | Playwright Core 1.56.1, axe-core 4.10.3, GitHub Actions | 12 suites automatizadas E2E e integración verificadas contra MySQL 8.0 y MariaDB 11.4 reales. |

---

## 2. Diagrama de Arquitectura

```mermaid
flowchart LR
    U["Navegador Web<br/>Escritorio / Móvil / celular.html"] -->|HTTPS / HTTP| FC["public/index.php<br/>Front Controller + CSP/HSTS/RBAC"]
    FC -->|Vistas HTML + Assets ETag| FE["frontend/<br/>13 vistas HTML + Cristal + JS"]
    FC -->|JSON REST API| API["backend/api/*.php<br/>18 Endpoints Autenticados"]
    API --> AUTH["backend/config/auth.php<br/>Sesiones + Matriz RBAC (7 roles)"]
    API --> DOM["backend/domain.php y gestion.php<br/>Reglas, Rotación, Finanzas, Sanciones, Auditoría"]
    DOM --> DB[("MySQL 8.0 / MariaDB 11.4<br/>InnoDB · 18 tablas + Triggers SHA-256")]
    DOM --> MAIL["backend/correo.php<br/>Buzón local (.eml) / PHPMailer SMTP"]
    CLI["Scripts CLI<br/>install, migrate, doctor, notifications"] --> DB
```

---

## 3. Modelo Entidad-Relación (ER)

El esquema físico se construye con [`database/NETX_DB.sql`](../database/NETX_DB.sql) más las migraciones incrementales [`002_operacion.sql`](../database/migrations/002_operacion.sql), [`003_gestion.sql`](../database/migrations/003_gestion.sql), [`004_asistencia.sql`](../database/migrations/004_asistencia.sql) y [`005_visitas.sql`](../database/migrations/005_visitas.sql).

```mermaid
erDiagram
    roles ||--o{ usuarios : "asigna"
    usuarios ||--o| miembros : "cuenta"
    categorias ||--o{ miembros : "giro_exclusivo"
    miembros ||--o{ miembros : "id_referido_por"
    miembros ||--o{ referidos : "genera"
    miembros ||--o{ referidos : "recibe"
    reuniones ||--o{ asistencias : "registra"
    miembros ||--o{ asistencias : "participa"
    reuniones ||--o{ visitas : "cupo"
    miembros ||--o{ visitas : "anfitrion"
    conceptos_cuota ||--o{ cargos : "origina"
    miembros ||--o{ cargos : "adeuda"
    cargos ||--o{ pagos : "cubre"
    usuarios ||--o{ pagos : "registra"
    miembros ||--o{ incidencias : "acumula"
    usuarios ||--o{ incidencias : "resuelve"
    usuarios ||--o| preferencias_notificacion : "configura"
    usuarios ||--o{ notificaciones : "recibe"
    notificaciones ||--o| correo_salida : "encola"

    roles {
        int id_rol PK
        varchar nombre UK
        varchar descripcion
    }
    usuarios {
        int id_usuario PK
        varchar nombre
        varchar correo UK
        varchar password_hash
        int id_rol FK
        boolean activo
        timestamp fecha_creacion
    }
    categorias {
        int id_categoria PK
        varchar nombre UK
        boolean activa
    }
    miembros {
        int id_miembro PK
        int id_usuario FK
        int id_categoria FK
        varchar nombre
        varchar empresa
        date fecha_ingreso
        boolean activo
        enum estatus
        int id_referido_por FK
        int categoria_activa UK
    }
    reglas_capitulo {
        int id_regla PK
        varchar nombre UK
        decimal valor
        varchar unidad
    }
    configuracion_capitulo {
        tinyint id PK
        json datos
    }
    reuniones {
        int id PK
        date fecha
        time hora_inicio
        time hora_fin
        varchar sede
        enum estado
        json datos
    }
    asistencias {
        int reunion_id PK,FK
        int miembro_id PK,FK
        enum estado
        enum tipo
        varchar suplente
        boolean pitch_realizado
        int pitch_tiempo_seg
        enum puntualidad
        varchar causa
        varchar observaciones
    }
    referidos {
        int id PK
        int id_generador FK
        int id_receptor FK
        varchar prospecto_nombre
        varchar prospecto_empresa
        enum estado
        decimal monto_ganado
        boolean es_urgente
        timestamp fecha_registro
    }
    visitas {
        int id PK
        int reunion_id FK
        int anfitrion_id FK
        varchar nombre
        varchar email
        enum estado
        enum asistencia
        int miembro_convertido_id FK
    }
    conceptos_cuota {
        int id PK
        varchar nombre
        enum periodicidad
        bigint importe_centavos
        date inicio
        date fin
    }
    cargos {
        int id PK
        int concepto_id FK
        int miembro_id FK
        varchar periodo
        bigint importe_centavos
        date vencimiento
        boolean anulado
    }
    pagos {
        int id PK
        int cargo_id FK
        bigint importe_centavos
        date fecha
        enum metodo
        varchar clave UK
        int responsable_id FK
    }
    incidencias {
        int id PK
        int miembro_id FK
        varchar regla
        enum nivel
        enum estado
        varchar clave UK
        int responsable_id FK
        int resuelto_por FK
    }
    notificaciones {
        int id PK
        int usuario_id FK
        varchar categoria
        varchar texto
        varchar clave UK
        boolean leida
    }
    correo_salida {
        int id PK
        int notificacion_id FK
        varchar destinatario
        varchar asunto
        enum estado
        int intentos
    }
    auditoria {
        bigint id PK
        int usuario_id
        varchar accion
        varchar entidad
        json datos
        char anterior
        char hash
    }
```

---

## 4. Reglas de Integridad Implementadas a Nivel de Base de Datos

1. **Exclusividad de giros (`RN-MEM-01` / `HU-07`):** Columna generada `categoria_activa` (`CASE WHEN activo = TRUE THEN id_categoria ELSE NULL END`) con índice `UNIQUE KEY uq_categoria_activa`. Impide dos socios activos en el mismo giro y libera el giro automáticamente al dar de baja.
2. **Integridad de referidos (`RN-REF-02` / `HU-18`, `HU-19`, `HU-21`):**
   - `CHECK (id_generador <> id_receptor)` impide autorreferidos.
   - `CHECK ((estado = 'Ganado' AND monto_ganado > 0) OR (estado <> 'Ganado' AND monto_ganado = 0))` garantiza coherencia financiera.
   - `INDEX idx_referidos_receptor_estado (id_receptor, estado)` optimiza el candado de duplicados activos (`HTTP 409`).
3. **Precisión e idempotencia financiera (`RF-10`):** Importes almacenados como `BIGINT UNSIGNED` en centavos MXN; `UNIQUE KEY cargo_periodo (concepto_id, miembro_id, periodo)` evita doble facturación; `pagos.clave UNIQUE` evita duplicar abonos en reintentos.
4. **Inmutabilidad de auditoría (`HU-30`):** `auditoria` encadena cada evento con `SHA-256(anterior | payload)` y `migrate.php` instala los triggers `netx_auditoria_update` y `netx_auditoria_delete` que rechazan `UPDATE` y `DELETE` con `SQLSTATE '45000'`.
