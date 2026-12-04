# Propuesta Cristal — 2 de diciembre de 2026

Registro histórico de la propuesta inicial. La ampliación autorizada, su publicación y su validación posterior se documentan en FUNCIONALIDAD_ACTUAL.md y BITACORA_SPRINT3.md.

Propuesta local pendiente de revisión de Bryan. Sin commit, subida ni fusión con main.

Se aplica a inicio, miembros, perfil, reglas, reuniones, referidos e inicio de sesión. Paleta basada en las referencias: grafito #1C1F24, pizarra #3A4452, gris #9AA3AD, marfil #F2EEE7 y dorado #C79C5A. Fondo gris difuminado, paneles translúcidos, botones redondeados con brillo y respuesta al pulsar, símbolo de conexiones en dorado y fotografía existente en escala de grises. Se conservan los colores semánticos de los estados. Se admite movimiento reducido y alternativa sin desenfoque.

No se modifica la API ni el esquema de datos. La página de teléfono para registrar asistencia, las notificaciones y la aceptación o rechazo del administrador quedan pendientes para una fase posterior.

Windows bloqueó el arranque de PHP durante esta revisión. Se utilizó una vista independiente en http://127.0.0.1:18067/frontend/referidos.html con datos ficticios y sin guardado: no demuestra persistencia en MySQL. No se cambió la seguridad del equipo.

Validación: siete pantallas sin desbordamiento general; vista móvil de 390 px; búsqueda, apertura de detalle y formulario; efecto de pulsación y movimiento reducido; sin errores JavaScript observados. Auditoría automática de contraste sin infracciones detectadas en las siete pantallas, con elementos que requieren revisión visual. Capturas de escritorio, móvil e inicio de sesión inspeccionadas. Las pruebas contra PHP/MySQL no se repitieron en esta sesión.
