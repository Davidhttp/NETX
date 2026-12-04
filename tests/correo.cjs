// Entrega SMTP real a un receptor local de pruebas. Nunca envía correo a Internet.
const net=require('node:net'),{spawn}=require('node:child_process'),assert=require('node:assert/strict');
if(process.env.NETX_E2E_DISPOSABLE!=='1')throw Error('Solo entorno de pruebas desechable.');
const php=process.env.NETX_E2E_PHP||'php';
function run(args,extra={}){return new Promise((resolve,reject)=>{const child=spawn(php,args,{env:{...process.env,...extra},windowsHide:true,stdio:['ignore','pipe','pipe']});let out='',err='';child.stdout.on('data',d=>out+=d);child.stderr.on('data',d=>err+=d);child.on('error',reject);child.on('close',code=>code===0?resolve(out):reject(Error('PHP de pruebas falló: '+err.slice(0,400))));});}
(async()=>{
 const messages=[];const sockets=new Set();
 const server=net.createServer(socket=>{
  sockets.add(socket);socket.on('close',()=>sockets.delete(socket));socket.setEncoding('utf8');socket.write('220 localhost NETX SMTP test\r\n');let pending='',body=[],data=false;
  socket.on('data',chunk=>{pending+=chunk;let pos;while((pos=pending.indexOf('\n'))>=0){const line=pending.slice(0,pos).replace(/\r$/,'');pending=pending.slice(pos+1);if(data){if(line==='.') {messages.push(body.join('\r\n'));body=[];data=false;socket.write('250 Message accepted\r\n');}else body.push(line);continue;}const command=line.split(' ')[0].toUpperCase();if(['EHLO','HELO'].includes(command))socket.write('250-localhost\r\n250 8BITMIME\r\n');else if(command==='DATA'){data=true;socket.write('354 End with dot\r\n');}else if(command==='QUIT'){socket.end('221 Bye\r\n');}else socket.write('250 OK\r\n');}});
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 try{
  await run(['-r',`require 'backend/config/database.php'; if(getenv('NETX_E2E_DISPOSABLE')!=='1')exit(1); $db=netx_db();$id=$db->query("SELECT id FROM correo_salida WHERE estado='Local' ORDER BY id DESC LIMIT 1")->fetchColumn();if(!$id)exit(2);$db->prepare("UPDATE correo_salida SET estado='Pendiente',intentos=0 WHERE id=?")->execute([$id]);`]);
  const result=await run(['backend/scripts/notifications.php'],{MAIL_TRANSPORT:'smtp',MAIL_HOST:'127.0.0.1',MAIL_PORT:String(server.address().port),MAIL_ENCRYPTION:'',MAIL_USERNAME:'',MAIL_PASSWORD:'',MAIL_FROM:'netx@example.test'});
  assert.ok(messages.length>=1,result);assert.ok(messages.every(m=>m.includes('MIME-Version: 1.0')));assert.match(result,/"errores":0/);
  const check=await run(['-r',`require 'backend/config/database.php';if(getenv('NETX_E2E_DISPOSABLE')!=='1')exit(1);try{netx_db()->exec("UPDATE auditoria SET accion='Alteracion de prueba' ORDER BY id LIMIT 1");exit(2);}catch(PDOException $e){if($e->getCode()!=='45000')exit(3);}try{netx_db()->exec('DELETE FROM auditoria ORDER BY id LIMIT 1');exit(4);}catch(PDOException $e){if($e->getCode()!=='45000')exit(5);}echo 'OK';`]);assert.equal(check,'OK');
  console.log('PASS SMTP: entrega real al buzón de pruebas en 127.0.0.1, MIME válido, cola actualizada y auditoría protegida por triggers de MySQL.');
 }finally{for(const socket of sockets)socket.destroy();await new Promise(resolve=>server.close(resolve));}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
