# NETX en esta PC y en otra computadora Windows

## Esta computadora

La aplicación real está en **http://127.0.0.1:8000/frontend/login.html**. Guarda y consulta en MySQL. La dirección 18067 es una demostración anterior y no debe usarse para registrar información.

Para iniciar después de cerrar o reiniciar Windows, abre **ABRIR-NETX.cmd** y conserva esa ventana abierta. El lanzador encuentra la instalación PHP 8.3 de WinGet, verifica extensiones, arranca la instancia MySQL local configurada si hace falta y aplica migraciones pendientes. Ctrl+C detiene el servidor web. Los datos quedan en MySQL.

Se conservó la base existente, sus tres cuentas y sus contraseñas; no se cargaron referidos ni reuniones ficticios. Por eso el panel puede comenzar con esos totales en cero. La prueba de aceptación se ejecutó en otra base, separada de la que usa la página.

PHP 8.4.27 en C:\php fue bloqueado por Smart App Control. Se instaló PHP 8.3.37 desde el paquete PHP.PHP.8.3 de WinGet, con descarga oficial y hash verificado. Windows sí permitió esta instalación. No se cambió Smart App Control, Defender, el firewall ni la política de PowerShell. El PHP anterior no se borró.

## Otra computadora: primera instalación

1. Descarga o clona la rama **feature/netx-funcional-cristal**, o extrae el ZIP de entrega en una carpeta propia. Visual Studio Code sirve para editar; no reemplaza PHP ni MySQL.
2. Instala PHP 8.3 con el gestor de paquetes de Windows:

   ```powershell
   winget install --id PHP.PHP.8.3 --exact --source winget --scope user
   ```

   Windows debe permitir ejecutar el paquete. No desactives sus protecciones si rechaza una aplicación; revisa el origen y consulta al administrador del equipo.
3. Instala y configura **MySQL Server 8** desde el [sitio oficial](https://dev.mysql.com/downloads/). Conserva la contraseña elegida para MySQL y deja su servicio iniciado. La instalación y configuración se describen en el [manual de Oracle](https://dev.mysql.com/doc/refman/8.4/en/windows-installation.html).
4. Abre **PREPARAR-NETX.cmd**. Solicita servidor, puerto, base, usuario y contraseña de MySQL. Los valores habituales son `127.0.0.1`, `3306`, `netx_db` y el usuario configurado en MySQL. La contraseña se escribe en entrada protegida, no en este chat. Si la base no existe, la crea; conserva los datos si ya está inicializada. Si no hay administrador, solicita nombre, correo y una contraseña NETX nueva de al menos 10 caracteres. Es una contraseña diferente de la conexión MySQL.
5. Abre **ABRIR-NETX.cmd** y entra en **http://127.0.0.1:8000** con la cuenta que acabas de crear.

La primera preparación genera `.env` únicamente en esa computadora y no sobrescribe uno existente. Los scripts no restablecen cuentas existentes. Un `php.ini` nuevo se prepara con pdo_mysql, mbstring y una carpeta local de sesiones. Si PHP ya tiene su propio ini pero faltan esas extensiones, el lanzador indica qué corregir en lugar de sobrescribirlo.

Los accesos `.cmd` usan el lanzador PHP directamente y no requieren habilitar la ejecución de archivos PowerShell. Las variantes `.ps1` siguen disponibles para un entorno que ya permita scripts, pero no son necesarias.

## Datos de demostración (opcional)

Para presentar el sistema con información de ejemplo (socios, reuniones, referidos, cuotas e incidencias) hay un cargador opcional, `backend\scripts\seed_demo.php`. Las cuentas, la contraseña y los pasos para cargarlo en una base aparte están en [USUARIOS_DEMO.md](USUARIOS_DEMO.md). No se ejecuta durante la instalación normal.

## Datos separados o los mismos datos

Cada instalación local tiene su propia base: no se sincronizan automáticamente. Para llevar los mismos registros a otra PC hay que hacer un respaldo de MySQL e importarlo allí de forma privada. El ZIP y GitHub contienen código, no bases, contraseñas, respaldos ni sesiones. Si las dos PCs necesitan trabajar simultáneamente con los mismos datos, hay que configurar una instancia compartida por un canal privado; esta entrega no abre puertos de red ni instala un hosting público.

## Diagnóstico

Desde una terminal situada en la carpeta del proyecto:

```bat
scripts\php-command.cmd backend\scripts\doctor.php
```

Debe mostrar `connected: true`, `schemaReady: true` y `hasAdmin: true`. No muestra contraseñas. Si el puerto web 8000 ya está ocupado, revisa si NETX está abierto; para elegir otro puerto usa una terminal:

```bat
set NETX_WEB_PORT=8001
ABRIR-NETX.cmd
```

Una conexión MySQL existente que use una carpeta de datos propia puede declarar `NETX_MYSQL_DATA_DIR` en su `.env` privado para permitir el arranque de esa instancia ya inicializada. Si usa el servicio MySQL de Windows, ese campo se omite. Nunca copies una carpeta MySQL abierta para trasladar datos: usa un respaldo.

## Comprobaciones realizadas en esta PC

- PHP 8.3.37 con pdo_mysql y mbstring habilitados.
- Respaldo privado antes de la migración de la base de uso.
- Preparación repetida sin restablecer cuentas ni contraseñas.
- MySQL local detenido limpiamente y reiniciado por el lanzador.
- Pruebas `operacion.e2e.cjs` y `referidos.e2e.cjs` aprobadas con PHP/MySQL locales reales en una base aislada.
- Prueba de instalación sobre una base nueva: migración repetida, primera cuenta y conservación de contraseña.

La otra computadora no se ha conectado a este chat: los scripts están preparados, pero su instalación debe comprobarse también allí.

## Usar el marco de celular

Abre http://127.0.0.1:8000/frontend/celular.html o pulsa Vista celular en el encabezado de escritorio. No requiere instalar otra aplicación ni configurar otra base. Se comparte sesión con el escritorio del mismo navegador; para una demostración simultánea con dos roles distintos, usa navegadores o perfiles separados.
