# NETX
Plataforma de Gestión para Networking Empresarial - Proyecto de IS

## Rama funcional Cristal

Ver [funcionamiento y validación](docs/FUNCIONALIDAD_ACTUAL.md) y [guía para esta PC y otra computadora](docs/INSTALACION_LOCAL.md). Con PHP 8.3 y MySQL 8 instalados, abre `PREPARAR-NETX.cmd` la primera vez y `ABRIR-NETX.cmd` para iniciar. Entra en http://127.0.0.1:8000. La aplicación real y las pruebas de integración funcionan en Windows; David conserva la aceptación final del PR.

## Vista de celular

Con NETX iniciado, abre http://127.0.0.1:8000/frontend/celular.html o el botón **Vista celular** del encabezado de escritorio. La misma aplicación funciona dentro de un marco de teléfono, con sesión, permisos y datos compartidos.

## Módulos adicionales del reto

El menú incluye Cuotas y Estado de Cuenta, Cumplimiento, Invitados y Prospectos, Avisos y Buzón, Reportes y Desempeño, y Usuarios y Permisos. Los datos provienen de MySQL y se filtran por rol. El correo usa buzón local, sin envío a Internet. Guía completa y límites de entrega en [RETO_FUNCIONAL.md](docs/RETO_FUNCIONAL.md). Para recordatorios sin navegador abierto, ejecuta `PROCESAR-NOTIFICACIONES.cmd`.
