# Qué guarda actualmente NETX

Revisión de código y pruebas del 1 de diciembre de 2026.

| Función | Dónde guarda o consulta | Alcance comprobado |
| --- | --- | --- |
| Inicio de sesión, usuario y permisos | PHP, sesión del servidor y MySQL | Credenciales, sesión y permisos por rol. |
| Receptores disponibles para referidos | MySQL, GET `backend/api/members.php` | Solo miembros activos. Es un listado de lectura, no un CRUD de miembros. |
| Registro y listado de referidos | MySQL, GET/POST `backend/api/referrals.php` | Alta 201, lectura después de recargar y duplicados activos bloqueados con 409. |
| Fases y monto de negocio ganado | MySQL, PATCH `backend/api/referrals.php` | Cambios según permisos y validaciones del endpoint. |
| Alta/edición/baja desde Miembros | Datos del navegador (`NetxStore`) | Prototipo local; no escribe los miembros de MySQL ni modifica la lista de receptores reales. |
| Asistencia, suplencias, invitados y pitch | Datos del navegador (`NetxStore`) | Prototipo local; no se sincroniza con otros equipos o navegadores. |
| Programar nueva reunión | Aún no implementado en esta rama | El botón anterior apuntaba a un modal inexistente. Se deshabilitó en esta propuesta y se marca “En preparación”. |
| Reglas del capítulo | Datos del navegador (`NetxStore`) | Cambios locales, no guardados en MySQL. |
| Edición del perfil | Datos del navegador (`NetxStore`) | No actualiza la ficha del servidor; la información real de la sesión puede reemplazarla al verificar autenticación. |
| Cifras, gráficas y tabla del Dashboard | Ejemplos definidos en el frontend | No representan un reporte consolidado de MySQL. |
| Tema visual, foto y menú colapsado | Preferencias del navegador | Persistencia local intencional de presentación. |

## Cómo usar lo que ya está conectado

1. Iniciar PHP y MySQL con la configuración local correcta.
2. Iniciar sesión y abrir Referidos.
3. Elegir un receptor real activo y registrar el prospecto con sus datos.
4. Recargar: el referido se recupera de MySQL. Un duplicado activo para el mismo receptor se rechaza.

Las pruebas se ejecutaron con una instancia MySQL 8 separada y una base de pruebas. La vista normal usa su base de demostración local. Esto prueba la integración, no implica que esté desplegada o conectada a una base compartida del equipo.

## Lo que falta para usar toda la plataforma de forma compartida

Implementar endpoints y tablas que falten para miembros/perfil, reuniones/asistencia/invitados y reglas; conectar sus formularios al servidor, sustituir las cifras de ejemplo y probar sus permisos y aceptación. Migrar esos módulos es trabajo adicional al Sprint 3 de Referidos y no se presenta como realizado.

La propuesta minimalista muestra avisos de demostración en las pantallas que aún no guardan en servidor. Los permisos reales siguen viniendo de la sesión PHP: se retiró del perfil un selector de roles de demo que llamaba una función inexistente.
