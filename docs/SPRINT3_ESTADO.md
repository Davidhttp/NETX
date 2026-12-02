# Sprint 3: revisión y entrega técnica

Fecha: 1 de diciembre de 2026. Base revisada: `feature/beto-sprint3`, commit `5aa2f0c`.

## Trabajo encontrado

| Responsable / tarea | Evidencia | Estado técnico |
| --- | --- | --- |
| Alberto: tabla referidos y relaciones | `database/NETX_DB.sql`, FKs a miembros, estado Referido, fecha e índice receptor/estado | Implementado en su rama |
| Alberto: GET/POST y validaciones | `backend/api/referrals.php`, sesión, miembros activos distintos, filtros, transacción y 201/409 | Probado contra MySQL 8 |
| Brayan: pantalla conectada a PHP | `frontend/referidos.html`, GET/POST y miembros desde API; sin usar NetxStore para leer o guardar referidos | Ya existía una primera integración en la rama de Alberto; completada y probada |
| Brayan: aviso de duplicado | Mensaje 409 del backend dentro del modal, conserva datos y permite corregir | Probado |
| Brayan: formulario HU-18 | Receptor, nombre, empresa, teléfono o correo y necesidad; recorte de espacios y límites del backend | Completado |
| Diego/David: issues HU-18 y HU-19 | Issues #28 y #29 | Ya existen; no duplicarlos |

## Ajustes de Brayan

- Validación de texto obligatorio después de quitar espacios y de al menos un medio de contacto.
- Longitudes máximas iguales al contrato PHP; errores 422 asociados a sus campos.
- Aviso accesible para 409 y errores de red/servidor; el texto del servidor no se interpreta como HTML.
- Bloqueo del envío mientras se guarda o se cargan receptores. Selección solo de otros socios activos desde MySQL.
- Recarga de receptores al abrir el formulario; manejo de listas vacías y fallos de carga.
- Estado de carga, reintento y columnas vacías en el tablero existente.
- Conservados layout, estilos, componentes y flujo de fases existentes. El rediseño visual queda para una etapa posterior.

## Verificación realizada

PHP 8.4.27 con `pdo_mysql` y `mbstring`, MySQL Community 8.0.46 en una instancia local separada, Chrome con Playwright Core 1.56.1. No se utilizó la base habitual del usuario. Comando: `node tests/referidos.e2e.cjs`, con las variables descritas en `tests/README.md`.

| Caso | Resultado |
| --- | --- |
| CP-12: registrar desde el formulario y recargar | HTTP 201 y referido recuperado desde MySQL |
| CP-13: repetir mismo prospecto/receptor | HTTP 409, aviso visible, campos conservados y sin nueva fila |
| Mismo nombre O misma empresa | HTTP 409 en ambos casos |
| Referido, Contacto, Reunión 1-a-1, Oportunidad, Cotización | Duplicado rechazado en los cinco estados activos |
| Mismo prospecto con receptor distinto | HTTP 201 |
| Prospecto con HTML en el nombre | Se muestra como texto, sin ejecutar código |
| Errores 500/422/401, doble envío y sin socios | Correctos con respuestas simuladas de transporte/servidor |
| Sintaxis PHP y `git diff --check` | Sin errores |

## Pendientes del equipo para cerrar el sprint

- El PO debe ejecutar o presenciar CP-12 y CP-13 y dejar su aprobación. La evidencia técnica anterior no representa una aprobación del PO.
- Diego y David deben revisar el PR y registrar la aprobación de equipo. Una fusión técnica no sustituye esa revisión.
- Confirmar etiquetas `mod:m4-referidos`, prioridad alta y estimaciones de #28 (5 pts) y #29 (3 pts), y moverlas a Done solo al cumplir la aceptación acordada.
- Elaborar la bitácora con fechas, participantes, impedimentos y acuerdos reales de cada Daily. No se ha inventado una bitácora histórica.
- Repetir el smoke test en el entorno de entrega con su propia configuración MySQL.

## Seguimiento visual posterior

Actualización del 1 de diciembre de 2026: Brayan autorizó el rediseño visual con azules, aqua, cian y blanco, conservando los colores de los estados. Implementado en la rama local `design/oceano-referidos`. Se conservan las seis fases y la navegación; se agregan búsqueda, filtros, ficha de contacto y progreso. El detalle de todas las intervenciones se registra en [BITACORA_SPRINT3.md](BITACORA_SPRINT3.md). La aprobación técnica no se presenta como una validación del PO.
