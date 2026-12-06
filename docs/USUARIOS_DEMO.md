# Datos de demostración de NETX (opcionales)

`backend/scripts/seed_demo.php` carga un **Capítulo Morelia** ficticio, listo para enseñar el sistema: socios de todos los roles, ocho reuniones semanales ya realizadas, dos próximas, referidos en cada etapa del embudo, invitados, cuotas, incidencias y avisos.

No se ejecuta solo: nadie lo necesita para usar NETX y no forma parte de la instalación normal.

> **Solo para demostraciones.** Todas las cuentas comparten una contraseña publicada en este documento. El script se niega a correr con `APP_ENV=production`.

## Cuentas

Contraseña de todas: **`Demo2026*`**. Se puede cambiar antes de cargar los datos con la variable `NETX_DEMO_PASSWORD`.

| Rol | Nombre | Correo | Empresa · giro |
| --- | --- | --- | --- |
| Administrador | Laura Méndez Ortiz | `admin@netx.example` | Méndez Contadores · Contabilidad y Finanzas |
| Presidente | Ricardo Salgado Villaseñor | `presidente@netx.example` | Salgado Abogados · Legal y Notarial |
| Coordinador | Mariana Torres Aguilar | `coordinadora@netx.example` | Torres Inmobiliaria · Inmobiliaria y Bienes Raíces |
| Miembro | Carlos Hernández Ruiz | `carlos.hernandez@netx.example` | CodeMich Software · IT / Desarrollo de Software |
| Miembro | Sofía Ramírez León | `sofia.ramirez@netx.example` | Talento Purépecha · Recursos Humanos y Capacitación |
| Miembro | Andrés Morales Cruz | `andres.morales@netx.example` | Protege Seguros · Seguros y Fianzas |
| Miembro | Gabriela Navarro Paz | `gabriela.navarro@netx.example` | Lumen Estudio · Fotografía y Video |
| Miembro | Javier Castillo Rojas | `javier.castillo@netx.example` | Imprenta Castillo · Impresión y Señalética |
| Miembro | Valeria Domínguez Soto | `valeria.dominguez@netx.example` | Nutre Bienestar · Salud y Nutrición |
| Miembro | Fernando Ortega Lara | `fernando.ortega@netx.example` | Climas Ortega · Climatización y Refrigeración |
| Miembro | Daniela Vázquez Ibarra | `daniela.vazquez@netx.example` | Eventos Aurora · Organización de Eventos |
| Miembro | Héctor Guzmán Pineda | `hector.guzman@netx.example` | Arquitectura GP · Arquitectura y Construcción |
| Invitado | Luis Fernando Acosta | `invitado@netx.example` | Acosta Mantenimiento Industrial |
| Prospecto | Elena Campos Rivas | `prospecto@netx.example` | Campos Consultoría Ambiental |
| Miembro **suspendido** | Roberto Silva Mejía | `roberto.silva@netx.example` | No puede entrar: muestra el bloqueo de cuentas suspendidas |
| Miembro **dado de baja** | Patricia Luna Reyes | `patricia.luna@netx.example` | No puede entrar: muestra el bloqueo de cuentas dadas de baja |

Los correos usan el dominio reservado `.example`. Si NETX envía avisos por correo, no llegan a ninguna persona real.

## Qué conviene enseñar con cada cuenta

| Cuenta | Qué se ve |
| --- | --- |
| **Administrador** (`admin@`) | Panel con indicadores del capítulo y negocio ganado, gestión de miembros, reglas, usuarios y auditoría. En **Reuniones**: el historial con asistencia, pitch, ponencias y capacitación de las 8 sesiones. En **Finanzas**: cargos, pagos, un abono parcial y un adeudo vencido. En **Cumplimiento**: las incidencias generadas automáticamente. |
| **Presidente** (`presidente@`) | Desempeño y cumplimiento del capítulo. Puede resolver incidencias, por ejemplo la advertencia de Fernando. |
| **Coordinador** (`coordinadora@`) | Operación semanal: próxima reunión con ponentes asignados por rotación, invitados registrados y control de asistencia. |
| **Miembro** (`carlos.hernandez@`) | Solo su información: su asistencia y sus pitches en el historial, sus referidos enviados y recibidos, y su estado de cuenta. Es el anfitrión que trajo a Héctor, quien se convirtió en socio, así que su ingreso originado cuenta para la meta anual. |
| **Miembro con incidencias** (`fernando.ortega@`) | 3 inasistencias en los últimos 12 meses: tiene una advertencia abierta. |
| **Miembro con adeudo** (`daniela.vazquez@`) | La cuota del mes pasado está vencida: tiene una advertencia por adeudo. |
| **Invitado** (`invitado@`) | Su visita confirmada a la próxima reunión. Solo ve las páginas de invitado. |
| **Prospecto** (`prospecto@`) | Su visita pasada, marcada como prospecto tras asistir. |

## Qué datos se cargan

Las fechas se calculan desde el día en que se ejecuta el script, así que la demostración siempre se ve "al día".

- **Socios:** 12 activos, cada uno con un giro distinto. Además, Roberto (suspendido, con su suspensión aplicada por la directiva) y Patricia (dada de baja). Quedan cinco giros libres para registrar o incorporar socios en vivo: Consultoría Ambiental, Energía Solar, Mantenimiento Industrial, Consultoría de Negocios y Pilates y Acondicionamiento.
- **Reuniones:** 8 finalizadas, los martes de las 8 semanas anteriores, en "Salón Cantera · Centro Histórico, Morelia", de 07:45 a 09:30. Cada una tiene:
  - orden del día;
  - capacitación de 15 minutos;
  - 2 ponencias realizadas (una se canceló, con su motivo);
  - asistencia confirmada de cada socio: presentes, suplentes, inasistencias con causa y retardos;
  - tiempos de pitch.
- **Próximas reuniones:** 2, el próximo martes y el siguiente. Las programa el propio sistema de rotación de ponentes.
- **Invitados:** 9 visitas. Asistieron, no se presentaron, cancelaron, se volvieron prospecto o se convirtieron en socio (Héctor). Hay dos registradas para la próxima reunión.
- **Referidos:** 17, en todas las etapas: Referido, Contacto, Reunión 1-a-1, Oportunidad, Cotización, 4 Ganados ($251,500 MXN) y 2 Perdidos. Tres se registran el mismo día de la carga, así que el avance semanal de referidos no aparece en cero.
- **Finanzas:**
  - cuota mensual de $1,200 de los últimos 3 meses y una cena de fin de año de $650;
  - pagos por transferencia y en efectivo, un abono parcial (Javier) y un adeudo vencido (Daniela).
- **Cumplimiento:** la evaluación automática del sistema crea las incidencias de Fernando (faltas), de Daniela (adeudo) y de Roberto (faltas).
- **Avisos:** de referidos nuevos, negocios ganados, ponencias próximas e incidencias. También se registra la carga en la auditoría.

## Cómo cargarlos

Se recomienda una **base aparte**, para no mezclar la demostración con datos reales. En una terminal (`cmd`) abierta en la carpeta del proyecto:

```bat
set DB_NAME=netx_demo
scripts\php-command.cmd backend\scripts\install.php
scripts\php-command.cmd backend\scripts\migrate.php
scripts\php-command.cmd backend\scripts\seed_demo.php
ABRIR-NETX.cmd
```

Entra en <http://127.0.0.1:8000> con cualquiera de las cuentas de arriba. `set DB_NAME` solo vale para esa ventana. Para volver a tu base normal, cierra la ventana y abre `ABRIR-NETX.cmd` como siempre.

También puede cargarse en la base actual si todavía no tiene reuniones registradas. Si ya tiene reuniones, el script se detiene para no mezclar datos; con `--force` los agrega de todas formas. Los socios que ya existían aparecen como presentes en las reuniones posteriores a su fecha de ingreso.

### Comportamiento del script

- Es seguro ejecutarlo dos veces: si ya existe `admin@netx.example`, no hace nada.
- Todo ocurre en una transacción: si algo falla, no queda nada a medias.
- Para **reiniciar** la demostración, borra la base de demostración (`DROP DATABASE netx_demo;`) y repite los pasos.

Con PHP en el PATH (Linux, macOS o CI) los comandos equivalentes son:

```bash
DB_NAME=netx_demo php backend/scripts/install.php
DB_NAME=netx_demo php backend/scripts/migrate.php
DB_NAME=netx_demo php backend/scripts/seed_demo.php
```
