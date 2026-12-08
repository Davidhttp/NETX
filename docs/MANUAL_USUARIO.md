# Manual de Usuario — Plataforma NETX

Bienvenido a **NETX**, la plataforma web para administrar la operación semanal de un capítulo de networking empresarial.

---

## 1. Acceso, Navegación y Apariencia

1. **Inicio de sesión:** Ingresa en `/frontend/login.html` con tu correo y contraseña asignados. Si tu cuenta está inactiva o los datos no coinciden, el sistema bloqueará el acceso.
2. **Menú lateral y barra superior:** Muestra únicamente los módulos habilitados para tu rol. En pantallas pequeñas se despliega mediante el botón de menú.
3. **Modo Día y Modo Oscuro:** Haz clic en tu perfil (esquina superior derecha) → **Apariencia Modo Día / Oscuro**. La preferencia se guarda automáticamente y se sincroniza entre pestañas, gráficas y la vista celular.
4. **Vista celular (`celular.html`):** Desde el botón **Vista celular** del encabezado puedes operar la aplicación real dentro de un marco de teléfono (`360×740`, `390×780` o `430×844`) compartiendo tu misma sesión y datos. Ideal para pruebas y demostraciones de asistencia móvil.

---

## 2. Guía por Módulo

### 2.1 Dashboard (`index.html`)
- Muestra indicadores en tiempo real desde la base de datos: **Miembros Activos**, **Sesiones Realizadas** (con % de asistencia de la última sesión no futura), **Referidos Emitidos** (total y semana en curso) y **Negocio Ganado (MXN)**.
- Incluye dos gráficas interactivas (**Distribución de Referidos por Categoría** y **Asistencia de la Sesión**) y la tabla de **Oportunidades de Negocio en Curso**.
- Un socio visualiza únicamente sus propios referidos; la directiva ve los indicadores consolidados del capítulo.

### 2.2 Gestión de Miembros (`miembros.html`) — *Administrador*
- Permite registrar socios nuevos con cuenta de acceso, giro comercial exclusivo, empresa, contacto y **Socio Originador** (para medir la meta de 1 ingreso anual en 12 meses).
- Si un giro ya está ocupado por un socio activo, el sistema bloquea la asignación.
- Cambiar un socio a **Baja** conserva su historial, revoca su acceso y libera el giro comercial.

### 2.3 Reuniones, Asistencia, Pitch y Ponencias (`reuniones.html`)
- **Programar reunión (*Admin / Coordinador*):** Captura fecha, horario, sede, capacidad, agenda editable y charla de capacitación (ponente, tema, duración y material).
- **Asistencia móvil y doble confirmación:**
  - El **Miembro** (en escritorio o desde `Vista celular`) marca **Asistiré / Presente** o registra un **Suplente** con datos de contacto.
  - Al administrador/coordinador le aparece una alerta en la **campana de notificaciones**; desde la tabla de asistencia puede **Confirmar Presente**, **Confirmar Suplente** (capturando o validando el nombre del suplente), **Rechazar solicitud** o marcar **Inasistencia**.
- **Cronómetro de Pitch:** Controla el turno configurable (2 min por defecto) con alertas visuales y registra el tiempo ejecutado por socio.
- **Presentaciones Estelares (10 min):** Asigna automáticamente 2 ponentes activos por rotación cíclica, permite confirmar o cancelar cada ponencia, intercambiar turnos entre reuniones abiertas y consultar el historial anual filtrado.

### 2.4 Referidos y Negocio Ganado (`referidos.html`)
- **Emitir Referido:** Selecciona receptor activo, captura prospecto, empresa, teléfono o correo y necesidad comercial. Si ese prospecto (por nombre o empresa) ya está activo con el mismo receptor, el sistema bloquea el duplicado sin borrar el formulario.
- **Embudo de 6 fases:** El receptor o administrador avanza el referido por *Referido → Contacto → Reunión 1-a-1 → Oportunidad → Cotización → Ganado / Perdido*.
- **Registrar Negocio Ganado:** Al cerrar como *Ganado*, se ingresa el monto real en MXN (admite centavos), se conserva el socio generador y se actualiza el desglose y el Dashboard.

### 2.5 Cuotas y Estado de Cuenta (`finanzas.html`)
- **Administrador:** Crea conceptos de cuota (mensual, semanal, anual o eventual), asigna cargos por periodo, registra pagos o abonos parciales (efectivo/transferencia) y anula movimientos con motivo registrado.
- **Miembro:** Consulta exclusivamente sus propios cargos, pagos, saldo pendiente y descarga su estado de cuenta en CSV.

### 2.6 Cumplimiento y Sanciones (`cumplimiento.html`)
- Evalúa faltas sin suplente en sesiones finalizadas (últimos 12 meses) y adeudos vencidos conforme a umbrales configurables (*Advertencia → Sanción → Suspensión → Baja propuesta*).
- Las suspensiones y bajas requieren **ratificación** explícita de Administración o Presidencia y pueden revocarse respetando disponibilidad de giro y cupo.

### 2.7 Invitados y Prospectos (`invitados.html`)
- Cualquier socio puede invitar visitantes a una reunión abierta respetando el cupo disponible.
- Los usuarios con rol **Invitado** o **Prospecto** cuentan con un portal limitado para registrar su visita y consultar su seguimiento sin ver datos internos del capítulo.
- El administrador puede **Incorporar como socio** conservando automáticamente al anfitrión como originador.

### 2.8 Avisos, Reportes, Reglas y Usuarios
- **Avisos y Buzón (`notificaciones.html`):** Consulta notificaciones internas, configura preferencias por categoría y descarga correos locales en formato `.eml`.
- **Reportes y Desempeño (`reportes.html`):** Filtra por fechas, consulta el índice ponderado (pesos configurables que suman 100), exporta CSV y verifica la **auditoría SHA-256** (*Directiva*).
- **Reglas (`reglas.html`) y Usuarios (`usuarios.html`):** Administración de parámetros del capítulo y cuentas de los 7 roles RBAC (*Administrador*).
