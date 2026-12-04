// Crea una base separada. Nunca modifica la base que usa la aplicación.
const {spawnSync}=require('node:child_process');
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
if(process.env.NETX_E2E_DISPOSABLE!=='1') throw Error('Requiere NETX_E2E_DISPOSABLE=1 y una conexión MySQL de pruebas con permiso para crear bases.');
const php=process.env.NETX_TEST_PHP||'php';
const password=crypto.randomBytes(18).toString('base64url');
const testEnv={...process.env,DB_NAME:'netx_install_test_'+Date.now(),NETX_ADMIN_NAME:'Prueba de instalación',NETX_ADMIN_EMAIL:'instalacion@example.test',NETX_ADMIN_PASSWORD:password};
function run(args,extra={}) {
 const r=spawnSync(php,args,{encoding:'utf8',windowsHide:true,env:{...testEnv,...extra}});
 assert.equal(r.status,0,(r.stderr||r.stdout||'PHP no se pudo ejecutar').split(password).join('[oculto]'));
 return r.stdout;
}
run(['backend/scripts/install.php']);
run(['backend/scripts/migrate.php']);
run(['backend/scripts/migrate.php']);
assert.equal(run(['-r',`require 'backend/config/database.php';echo netx_db()->query('SELECT COUNT(*) FROM configuracion_capitulo WHERE id=1')->fetchColumn();`]),'1','La instalación incluye la configuración necesaria para guardar políticas y serializar asignaciones.');
let doctor=JSON.parse(run(['backend/scripts/doctor.php']));
assert.equal(doctor.hasAdmin,false);
run(['backend/scripts/create-admin.php']);
doctor=JSON.parse(run(['backend/scripts/doctor.php']));
assert.equal(doctor.connected,true);assert.equal(doctor.schemaReady,true);assert.equal(doctor.hasAdmin,true);
const query=['-r',`require 'backend/config/database.php';echo netx_db()->query("SELECT password_hash FROM usuarios WHERE correo='instalacion@example.test'")->fetchColumn();`];
const hash=run(query);
run(['backend/scripts/create-admin.php'],{NETX_ADMIN_PASSWORD:'no-debe-reemplazar-la-clave'});
assert.equal(run(query),hash,'Preparar de nuevo no cambia la contraseña existente.');
console.log('PASS instalación real: base nueva, migraciones repetibles, diagnóstico, primera cuenta y contraseña conservada.');
