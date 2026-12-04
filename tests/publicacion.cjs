// Comprueba el punto de entrada público y cookies HTTPS con un proxy TLS aislado.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),https=require('node:https'),http=require('node:http'),{spawn,spawnSync}=require('node:child_process');
if(process.env.NETX_E2E_DISPOSABLE!=='1')throw Error('Solo entorno desechable.');
const php=process.env.NETX_E2E_PHP||'php',temp=fs.mkdtempSync(path.join(os.tmpdir(),'netx-tls-')),children=[];
const openssl=process.env.NETX_TEST_OPENSSL||'openssl';
const cert=path.join(temp,'cert.pem'),key=path.join(temp,'key.pem');
assert.equal(spawnSync(openssl,['req','-x509','-newkey','rsa:2048','-nodes','-keyout',key,'-out',cert,'-days','1','-subj','/CN=localhost','-addext','subjectAltName=IP:127.0.0.1,DNS:localhost'],{stdio:'ignore',windowsHide:true}).status,0,'Certificado efímero de pruebas.');
function request(origin,url,options={}){return new Promise((resolve,reject)=>{const req=(origin.startsWith('https')?https:http).request(origin+url,{rejectUnauthorized:false,...options},r=>{let body='';r.setEncoding('utf8');r.on('data',d=>body+=d);r.on('end',()=>resolve({status:r.statusCode,headers:r.headers,body}));});req.on('error',reject);req.end(options.body);});}
function phpRun(code,env){const r=spawnSync(php,['-r',code],{env,encoding:'utf8',windowsHide:true});assert.equal(r.status,0,r.stderr);return r.stdout;}
(async()=>{let proxy;
try{
 const port=Number(process.env.NETX_PUBLIC_TEST_PORT||18179),tlsPort=port+1,origin='https://127.0.0.1:'+tlsPort;
 const env={...process.env,APP_ENV:'production',APP_DEBUG:'false',APP_URL:origin,TRUSTED_PROXIES:'127.0.0.1'};
 const server=spawn(php,['-S','127.0.0.1:'+port,'-t','public','public/index.php'],{env,stdio:'ignore',windowsHide:true});children.push(server);
 for(let i=0;i<100;i++){try{if((await request('http://127.0.0.1:'+port,'/healthz')).status===200)break;}catch{}await new Promise(r=>setTimeout(r,50));}
 proxy=https.createServer({key:fs.readFileSync(key),cert:fs.readFileSync(cert)},(req,res)=>{const upstream=http.request({host:'127.0.0.1',port,path:req.url,method:req.method,headers:{...req.headers,'x-forwarded-proto':'https'}},r=>{res.writeHead(r.statusCode,r.headers);r.pipe(res);});upstream.on('error',()=>{res.writeHead(502);res.end();});req.pipe(upstream);});await new Promise(r=>proxy.listen(tlsPort,'127.0.0.1',r));
 const redirect=await request('http://127.0.0.1:'+port,'/frontend/login.html?prueba=1',{headers:{Host:'host-inventado.invalid'}});assert.equal(redirect.status,308);assert.equal(redirect.headers.location,origin+'/frontend/login.html?prueba=1');
 for(const url of ['/.env','/backend/config/database.php','/database/NETX_DB.sql','/backend/scripts/install.php','/backend/api/_bootstrap.php','/frontend/assets/%2e%2e/%2e%2e/.env','/frontend/no-existe.html'])assert.equal((await request(origin,url)).status,404,url);
 const loginPage=await request(origin,'/frontend/login.html');assert.equal(loginPage.status,200);assert.ok(!loginPage.body.includes('Acceso Rápido para Pruebas'));assert.ok(!loginPage.body.includes('value="Netx2026*"'));assert.match(loginPage.headers['strict-transport-security'],/max-age=/);assert.equal(loginPage.headers['x-frame-options'],'SAMEORIGIN');assert.equal((await request(origin,'/frontend/index.html')).status,302);assert.equal((await request(origin,'/backend/api/me.php')).status,401);
 const asset=await request(origin,'/frontend/assets/js/login.js');assert.equal(asset.status,200);assert.match(asset.headers['content-type'],/javascript/);assert.equal((await request(origin,'/frontend/assets/js/login.js',{headers:{'If-None-Match':asset.headers.etag}})).status,304);
 const password=process.env.NETX_E2E_PASSWORD;
 const login=await request(origin,'/backend/api/login.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:'admin@netx.com',password})});assert.equal(login.status,200);assert.equal(JSON.parse(login.body).success,true);
 const cookies=login.headers['set-cookie'];assert.ok(cookies.some(c=>/; secure/i.test(c)&&/; HttpOnly/i.test(c)));const cookie=cookies.map(c=>c.split(';')[0]).join('; ');
 assert.equal((await request(origin,'/backend/api/me.php',{headers:{Cookie:cookie}})).status,200);assert.equal((await request(origin,'/frontend/celular.html',{headers:{Cookie:cookie}})).status,200);
 const trustCode=`require 'backend/config/web.php'; $_SERVER=['REMOTE_ADDR'=>'192.0.2.1','HTTP_X_FORWARDED_PROTO'=>'https'];echo netx_request_https()?'incorrecto':'ok';`;
 assert.equal(phpRun(trustCode,env),'ok');assert.equal(phpRun("require 'backend/config/web.php';echo netx_app_link('referidos.html?ver=ganados#negociosGanados');",env),origin+'/frontend/referidos.html?ver=ganados#negociosGanados');
 const invalid=spawnSync(php,['-r',"require 'backend/config/web.php';try{netx_require_public_configuration();exit(2);}catch(Throwable $e){echo 'ok';}"],{env:{...env,APP_URL:'http://inseguro.invalid'},encoding:'utf8',windowsHide:true});assert.equal(invalid.stdout,'ok');
 console.log('PASS publicación: HTTPS, cookie segura, sesión, rutas privadas inaccesibles, permisos, caché, proxy confiable y enlaces absolutos de correo.');
}finally{for(const child of children)child.kill();if(proxy)await new Promise(r=>proxy.close(r));fs.rmSync(temp,{recursive:true,force:true});}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
