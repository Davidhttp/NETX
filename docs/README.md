# Documentación del Proyecto NETX

Índice maestro de la documentación técnica, funcional, operativa y de seguimiento Scrum de **NETX — Plataforma de Gestión de Networking Empresarial**.

## 1. Documentación de Ingeniería y Entrega Final
- [**Arquitectura y Modelo de Datos (ER)**](ARQUITECTURA_Y_MODELO_DATOS.md) — Stack justificado, diagrama de capas, diagrama Entidad-Relación completo (18 tablas) y reglas de integridad en MySQL.
- [**Manual Técnico**](MANUAL_TECNICO.md) — Estructura del repositorio, catálogo de los 18 endpoints REST, seguridad/RBAC, variables `.env` y guía de pruebas.
- [**Manual de Usuario**](MANUAL_USUARIO.md) — Operación paso a paso por rol, vista celular (`celular.html`) y modos Día/Oscuro.
- [**Guía de Instalación Local (Windows)**](INSTALACION_LOCAL.md) — Arranque con `PREPARAR-NETX.cmd`, `ABRIR-NETX.cmd` y diagnóstico local.
- [**Guía de Despliegue y Recuperación**](GUIA_DESPLIEGUE.md) — Puesta en producción HTTPS (AlwaysData), empaquetado seguro, `check-public.php` y estrategia de respaldos `mysqldump`.
- [**Informe de Uso de IA**](INFORME_USO_IA.md) — Herramientas de IA empleadas, validación técnica realizada y responsabilidad del equipo.
- [**Estándar de Contribución (`CONTRIBUTING.md`)**](../CONTRIBUTING.md) — Flujo de ramas, Conventional Commits, Pull Requests y estándares de código.

## 2. Pruebas, Auditoría y Alcance Funcional
- [**Matriz de Trazabilidad y Pruebas de Aceptación (MVP + Ampliación)**](../tests/acceptance/matriz_pruebas_mvp.md) — Mapeo `RF → HU → CP → Suite → Resultado` (`CP-01` a `CP-20`).
- [**Guía de Suites Automatizadas**](../tests/README.md) — Instrucciones y cobertura de las pruebas E2E e integración.
- [**Auditoría de Requisitos y Alcance**](AUDITORIA_REQUISITOS.md) — Contraste entre ERS, Planeación v1.1, reto del docente e implementación real.
- [**Módulos del Reto y Operación Local**](RETO_FUNCIONAL.md) — Detalle de finanzas, cumplimiento, invitados, notificaciones, reportes, roles y auditoría.
- [**Funcionalidad Actual y Validación**](FUNCIONALIDAD_ACTUAL.md) — Resumen de alcance implementado y validación en CI.
- [**Propuesta Visual Cristal**](PROPUESTA_CRISTAL.md) — Lineamientos visuales de la identidad Cristal.

## 3. Seguimiento Scrum (Bitácoras)
- [**Bitácora del Sprint 1 (Daily Scrum Log Oficial)**](bitacoras/bitacora_sprint_1.md) — M1 Acceso y Reglas (`HU-01` a `HU-05`), M2 Membresía (`HU-06` a `HU-09`) y 9 Daily Scrums.
- [**Bitácora del Sprint 2 (Seguimiento + Dailies)**](bitacoras/bitacora_sprint_2.md) — M2 Origen (`HU-10`), M3 Reuniones (`HU-11` a `HU-17`) y 5 Daily Scrums.
- [**Bitácora del Sprint 3 (Formal Scrum + Dailies)**](bitacoras/bitacora_sprint_3.md) — M4 Referidos (`HU-18`, `HU-19`), vista celular, Cristal Día/Oscuro, 5 Daily Scrums e integración PR `#31`.
- [**Bitácora del Sprint 4 (Release Final MVP + Dailies)**](bitacoras/bitacora_sprint_4.md) — M6 Dashboard (`HU-28` / `CP-14` / `#33`), QA intensivo 12/12 suites, 4 Daily Scrums, documentación final y checklist de despliegue.
- [**Bitácora Técnica Detallada Sprint 3**](BITACORA_SPRINT3.md) y [**Estado Técnico Sprint 3**](SPRINT3_ESTADO.md) — Registro técnico cronológico de intervenciones del 1–2 de diciembre.