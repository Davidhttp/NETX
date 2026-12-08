# NETX — Plataforma de Gestión para Networking Empresarial

Sistema web integral desarrollado en **PHP 8 + MySQL 8 (InnoDB) + Bootstrap 5** para la administración operativa de capítulos de networking empresarial (Proyecto de Ingeniería de Software — Instituto Tecnológico de Morelia / TecNM).

---

## Alcance Entregado (30 / 30 Historias de Usuario — 140 Story Points)

- **MVP Comprometido (20 HUs — 91 Story Points — 100%):**
  - **M1 Acceso, Roles y Reglas (`HU-01` a `HU-05`):** Autenticación segura (`bcrypt`), control de acceso por rol en servidor (`router.php`, `public/index.php`) y parámetros dinámicos del capítulo.
  - **M2 Membresía y Crecimiento (`HU-06` a `HU-10`):** Padrón de socios, exclusividad estricta de giros comerciales en MySQL (`categoria_activa`), bajas/suspensiones y seguimiento del socio originador contra la meta anual.
  - **M3 Reuniones y Operación (`HU-11` a `HU-17`):** Agenda, invitados, capacitación, pase de lista móvil con doble confirmación administrativa, suplentes, cronómetro de pitch de 2 min, rotación cíclica de ponentes de 10 min e historial anual.
  - **M4 Referidos Base (`HU-18`, `HU-19`):** Emisión de referidos entre socios con candado transaccional `409` contra prospectos activos duplicados.
  - **M6 Dashboard Gerencial (`HU-28`):** KPIs en tiempo real desde MySQL, gráficas de categorías y asistencia, y tabla de oportunidades abiertas.
- **Ampliación Completa Implementada (10 HUs — 49 Story Points):**
  - Embudo comercial de 6 fases y negocio ganado con centavos (`HU-20` a `HU-22`), cuotas/cargos/pagos (`HU-23` a `HU-25`), escalera disciplinaria y ratificación directiva (`HU-26`, `HU-27`), bandeja de notificaciones + correo (`HU-29`), auditoría inmutable SHA-256 con triggers MySQL (`HU-30`), tema Día/Oscuro y vista móvil integrada (`frontend/celular.html`).

---

## Arranque Rápido Local (Windows)

Con **PHP 8.2+** y **MySQL 8.0+** instalados:

1. La primera vez, ejecuta **`PREPARAR-NETX.cmd`** (crea `.env`, instala esquema/migraciones y prepara usuarios iniciales).
2. Para iniciar la plataforma, ejecuta **`ABRIR-NETX.cmd`** y abre `http://127.0.0.1:8000`.
3. Para abrir la versión en marco móvil (comparte sesión y datos reales), entra a `http://127.0.0.1:8000/frontend/celular.html` o usa el botón **Vista celular** en el encabezado.
4. Para procesar recordatorios sin navegador abierto, ejecuta **`PROCESAR-NOTIFICACIONES.cmd`**.

Consulta los pasos detallados y resolución de problemas en [Guía de Instalación Local](docs/INSTALACION_LOCAL.md).

---

## Documentación, Pruebas y Seguimiento Scrum

- **Índice maestro de documentación:** [docs/README.md](docs/README.md)
- **Arquitectura y Modelo Entidad-Relación:** [docs/ARQUITECTURA_Y_MODELO_DATOS.md](docs/ARQUITECTURA_Y_MODELO_DATOS.md)
- **Manual Técnico:** [docs/MANUAL_TECNICO.md](docs/MANUAL_TECNICO.md) · **Manual de Usuario:** [docs/MANUAL_USUARIO.md](docs/MANUAL_USUARIO.md)
- **Guía de Despliegue y Respaldos:** [docs/GUIA_DESPLIEGUE.md](docs/GUIA_DESPLIEGUE.md)
- **Informe de Uso de IA:** [docs/INFORME_USO_IA.md](docs/INFORME_USO_IA.md)
- **Estándar de Contribución Git:** [CONTRIBUTING.md](CONTRIBUTING.md)
- **Matriz de Pruebas y Suites E2E:** [tests/acceptance/matriz_pruebas_mvp.md](tests/acceptance/matriz_pruebas_mvp.md) · [tests/README.md](tests/README.md)
- **Bitácoras Scrum y Daily Scrums:** [Sprint 1](docs/bitacoras/bitacora_sprint_1.md) · [Sprint 2](docs/bitacoras/bitacora_sprint_2.md) · [Sprint 3](docs/bitacoras/bitacora_sprint_3.md) · [Sprint 4 (Release Final)](docs/bitacoras/bitacora_sprint_4.md)