// Paquete de código para hosting PHP. Nunca incluye .env, usuarios ni copias de BD.
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),destination=process.argv[2];
if(!destination)throw Error('Indica una ruta de salida .tar.gz fuera del proyecto.');
const target=path.resolve(destination),relative=path.relative(root,target);
if(!target.endsWith('.tar.gz')||relative===''||(!relative.startsWith('..'+path.sep)&&relative!=='..'&&!path.isAbsolute(relative)))throw Error('La salida debe estar fuera del proyecto y terminar en .tar.gz.');
const files=['public','backend','frontend','database','deploy/environment.example'];
// Solo archivos versionados: ni configuración privada ni ficheros locales añadidos.
const listed=spawnSync('git',['ls-files','-z','--',...files],{cwd:root,encoding:'utf8',windowsHide:true});
if(listed.status!==0)throw Error('No se pudo comprobar el contenido versionado.');
const names=listed.stdout.split('\0').filter(Boolean).filter(n=>!/(^|\/)(\.env(?:\..*)?|config\.php|.*\.(?:log|eml|pem|key))$/i.test(n)&&!n.startsWith('backend/scripts/seed_'));
for(const required of ['public/index.php','public/.htaccess','deploy/environment.example'])if(!names.includes(required))throw Error('Primero agrega al control de versiones la preparación pública.');
const list=path.join(require('node:os').tmpdir(),'netx-package-'+require('node:crypto').randomUUID()+'.txt');
try{fs.writeFileSync(list,names.join('\n')+'\n');fs.mkdirSync(path.dirname(target),{recursive:true});const r=spawnSync('tar',['-czf',target,'-T',list],{cwd:root,stdio:'inherit',windowsHide:true});if(r.status!==0)throw Error('No se pudo crear el paquete.');console.log('Paquete público preparado con '+names.length+' archivos; configura únicamente public/ como raíz web.');}finally{fs.unlinkSync(list);}
