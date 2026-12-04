// Simula el usuario restringido de un alojamiento compartido; nunca toca la BD de uso.
const assert=require('node:assert/strict'),crypto=require('node:crypto'),{spawnSync}=require('node:child_process'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
if(process.env.NETX_E2E_DISPOSABLE!=='1')throw Error('Solo entorno desechable con administrador de pruebas.');
const php=process.env.NETX_E2E_PHP||'php',suffix=crypto.randomBytes(6).toString('hex'),database='netx_host_test_'+suffix,user='netx_host_'+suffix,password=crypto.randomBytes(24).toString('hex');
const adminEnv={...process.env,NETX_HOST_DB:database,NETX_HOST_USER:user,NETX_HOST_PASSWORD:password};
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'netx-bootstrap-'));
function run(args,env=adminEnv){const r=spawnSync(php,args,{env,encoding:'utf8',windowsHide:true});assert.equal(r.status,0,(r.stderr||r.stdout).split(password).join('[oculto]'));return r.stdout;}
try{
 run(['-r',`require 'backend/config/database.php';$db=netx_db();$name=getenv('NETX_HOST_DB');$u=getenv('NETX_HOST_USER');$p=getenv('NETX_HOST_PASSWORD');$db->exec("CREATE DATABASE $name CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");$db->exec("CREATE USER '$u'@'%' IDENTIFIED BY '$p'");$db->exec("GRANT ALL ON $name.* TO '$u'@'%'");`]);
 const env={...adminEnv,DB_NAME:database,DB_USER:user,DB_PASS:password,DB_EXISTING_ONLY:'true',APP_ENV:'production',APP_DEBUG:'false',APP_URL:'https://netx-host-test.example.com',NETX_ADMIN_NAME:'Administrador de prueba',NETX_ADMIN_EMAIL:'admin@example.test',NETX_ADMIN_PASSWORD:password,MAIL_TRANSPORT:'smtp',MAIL_HOST:'smtp.gmail.com',MAIL_ENCRYPTION:'tls',MAIL_USERNAME:'netx-host-test@example.com',MAIL_FROM:'netx-host-test@example.com',MAIL_PASSWORD:password};
 for(const directory of ['backend','database'])fs.cpSync(directory,path.join(temp,directory),{recursive:true,filter:source=>path.basename(source)!=='config.php'});
 const input={APP_URL:env.APP_URL,DB_HOST:env.DB_HOST||'127.0.0.1',DB_PORT:Number(env.DB_PORT||3306),DB_NAME:database,DB_USER:user,DB_PASS:password,ADMIN_NAME:env.NETX_ADMIN_NAME,ADMIN_EMAIL:env.NETX_ADMIN_EMAIL,ADMIN_PASSWORD:password};
 const setup=path.join(temp,'backend/scripts/configure-public.php');
 const first=spawnSync(php,[setup],{env,input:JSON.stringify(input),encoding:'utf8',windowsHide:true});assert.equal(first.status,0,(first.stderr||first.stdout).split(password).join('[oculto]'));assert.ok(fs.existsSync(path.join(temp,'.env')));
 const saved=fs.readFileSync(path.join(temp,'.env'),'utf8');const second=spawnSync(php,[setup],{env,input:JSON.stringify(input),encoding:'utf8',windowsHide:true});assert.equal(second.status,1);assert.equal(fs.readFileSync(path.join(temp,'.env'),'utf8'),saved,'Una segunda ejecución conserva las credenciales.');
 run(['backend/scripts/migrate.php'],env);run(['backend/scripts/create-admin.php'],env);
 const report=JSON.parse(run(['backend/scripts/check-public.php'],env));assert.equal(report.listo,true,JSON.stringify(report));
 // La contraseña y cuentas ficticias no salen a Internet: solo validación de configuración.
 console.log('PASS hosting compartido: instalación sin CREATE DATABASE global, migraciones, triggers, primera cuenta y configuración pública. No se envió correo externo.');
}finally{
 run(['-r',`require 'backend/config/database.php';$db=netx_db();$name=getenv('NETX_HOST_DB');$u=getenv('NETX_HOST_USER');$db->exec("DROP DATABASE IF EXISTS $name");$db->exec("DROP USER IF EXISTS '$u'@'%'");`]);
 if(path.dirname(temp)===os.tmpdir()&&path.basename(temp).startsWith('netx-bootstrap-'))fs.rmSync(temp,{recursive:true,force:true});
}
