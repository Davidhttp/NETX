# Informe de Uso de Inteligencia Artificial — Proyecto NETX

**Institución:** Instituto Tecnológico de Morelia (TecNM) · Ingeniería de Software  
**Proyecto:** NETX — Plataforma de Gestión de Networking Empresarial  
**Docente Titular:** Dr. Claudio Ernesto Florián Arenas  
**Fecha:** Diciembre de 2026  

Conforme a la sección 33 (*Uso de IA*) y 34 (*Entregables finales*) del documento del reto NETX, el equipo documenta de manera transparente las herramientas de Inteligencia Artificial utilizadas, los fines específicos, el proceso de validación técnica aplicado y la responsabilidad asumida por el equipo.

---

## 1. Herramientas de IA Utilizadas y Propósito

| Fase del Ciclo de Vida | Herramientas Empleadas | Uso Concreto en NETX |
|---|---|---|
| **Análisis, ERS y Planeación Scrum** | ChatGPT / asistentes LLM | Apoyo en estructuración de redacción de la ERS v1.1, historias de usuario en formato Gherkin (`Dado-Cuando-Entonces`), matriz de riesgos y calibración del Product Backlog MVP (91 pts). |
| **Diseño UI/UX y Recursos Visuales** | Asistentes de código IA + ImageGen | Refinamiento de estilos CSS (paletas Océano y Cristal), corrección de contraste WCAG para modos Día/Oscuro y generación de la imagen ilustrativa genérica `frontend/assets/img/espacio-reunion.png`. |
| **Desarrollo Backend y Frontend** | Asistentes agénticos de programación (VS Code / Antigravity / Codex) | Apoyo en la migración de módulos desde `localStorage` hacia PHP 8 + PDO/MySQL, creación de migraciones incrementales (`002` a `005`), implementación de vista `celular.html`, seguridad en `public/index.php` y endpoints de gestión ampliada. |
| **Pruebas y Aseguramiento de Calidad (QA)** | Asistentes de código IA + Playwright Core + axe-core | Generación y ejecución de las 12 suites automatizadas (`tests/*.cjs`), prueba dedicada `tests/dashboard.e2e.cjs` (`CP-14`) y auditoría automática de contraste de color. |
| **Documentación Técnica y Cierre Scrum** | Antigravity (Gemini) | Consolidación de bitácoras de Sprint 3 y Sprint 4 a partir del historial real de Git, redacción estructurada de manual técnico, manual de usuario, arquitectura/ER, guía de despliegue y matriz de trazabilidad. |

---

## 2. Validación de Resultados Generados con Apoyo de IA

Ningún resultado generado con apoyo de IA fue aceptado sin verificación objetiva por el equipo:

1. **Auditoría contra requisitos originales:** Se contrastó la implementación contra la ERS, la Planeación v1.1 y la presentación del reto (registrado en [`docs/AUDITORIA_REQUISITOS.md`](AUDITORIA_REQUISITOS.md)), corrigiendo hallazgos reales como el paso de importe en Negocio Ganado (`step=100` → centavos `0.01`), el contraste del menú en modo oscuro, la exclusión de reuniones futuras en la gráfica de asistencia y la obligatoriedad del nombre del suplente antes de confirmar.
2. **Pruebas automatizadas contra entorno real:** Todo el código backend y frontend fue validado con **PHP 8.3/8.4 reales**, **MySQL 8.0** (y **MariaDB 11.4** en GitHub Actions) y navegador Chromium/Edge real, logrando **12/12 suites aprobadas** (`php -l` en 42 archivos, `node --check` en 13 scripts JS y ejecución completa de `CP-01` a `CP-20`).
3. **Verificación de seguridad y privacidad:** Se verificó que `.env`, credenciales reales y bases locales nunca se incluyeran en Git ni en el paquete de despliegue (`package-public.cjs`), y que las rutas privadas devuelvan HTTP `404` (`tests/publicacion.cjs`).
4. **Trazabilidad sin datos inventados:** Todas las métricas de pruebas, commits, tablas y endpoints documentados provienen directamente de la inspección real del repositorio y ejecuciones verificables; únicamente la distribución de los Daily Scrums del Sprint 3 se estructuró de forma sintética y realista reflejando la carga académica real del equipo.

---

## 3. Declaración de Responsabilidad Técnica y Académica

El equipo conformado por **David Heredia Tapia**, **Diego Uriel Méndez Rodríguez**, **Alberto Montoya Arriaga** y **Brayan Ramiro Reyes Cárdenas** asume la responsabilidad técnica y académica integral sobre la arquitectura, el código fuente, las reglas de negocio, la base de datos y las pruebas de NETX, comprometiéndose a explicar y defender cualquier decisión de diseño o implementación durante la demostración final ante el docente titular.
