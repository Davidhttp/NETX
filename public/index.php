<?php
declare(strict_types=1);
// Único directorio público del despliegue. Configuración, SQL y scripts permanecen fuera.
ini_set('display_errors','0');ini_set('log_errors','1');
require_once dirname(__DIR__).'/backend/config/web.php';
header('X-Content-Type-Options: nosniff');header('Referrer-Policy: same-origin');header('X-Frame-Options: SAMEORIGIN');
header("Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self'; frame-src 'self'; frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'");
set_exception_handler(function(Throwable $e): never {error_log('[NETX público] '.$e->getMessage());http_response_code(503);header('Content-Type: text/plain; charset=utf-8');echo 'NETX no está disponible. Revisa la configuración privada del servidor.';exit;});
$root=dirname(__DIR__);$raw=parse_url($_SERVER['REQUEST_URI']??'/',PHP_URL_PATH);$path=is_string($raw)?rawurldecode($raw):'';
if($path===''||str_contains($path,"\0")||str_contains($path,'\\')||preg_match('#(^|/)\.{1,2}(?:/|$)|(^|/)\.#',$path)) {http_response_code(404);exit('Not found');}
netx_require_public_configuration();
if($path==='/healthz'){header('Content-Type: application/json');header('Cache-Control: no-store');echo '{"status":"ok"}';exit;}
if(netx_production()&&!netx_request_https()){header('Location: '.netx_app_url().$path.(isset($_SERVER['QUERY_STRING'])&&$_SERVER['QUERY_STRING']!==''?'?'.$_SERVER['QUERY_STRING']:''),true,308);exit;}
if(netx_production())header('Strict-Transport-Security: max-age=31536000');
if(str_starts_with($path,'/frontend/assets/')){
 $base=realpath($root.'/frontend/assets');$file=realpath($root.$path);
 $types=['css'=>'text/css','js'=>'application/javascript','svg'=>'image/svg+xml','png'=>'image/png','jpg'=>'image/jpeg','jpeg'=>'image/jpeg','webp'=>'image/webp','ico'=>'image/x-icon','woff'=>'font/woff','woff2'=>'font/woff2','ttf'=>'font/ttf'];$ext=strtolower(pathinfo($file?:'',PATHINFO_EXTENSION));
 $prefix=str_replace('\\','/',$base?:'').'/';$resolved=str_replace('\\','/',$file?:'');
 if(!$base||!$file||!is_file($file)||!str_starts_with(PHP_OS_FAMILY==='Windows'?strtolower($resolved):$resolved,PHP_OS_FAMILY==='Windows'?strtolower($prefix):$prefix)||!isset($types[$ext])){http_response_code(404);exit('Not found');}
 $etag='"'.hash('sha256',filemtime($file).':'.filesize($file)).'"';header('ETag: '.$etag);header('Cache-Control: public, max-age=0, must-revalidate');header('Content-Type: '.$types[$ext]);
 if(($_SERVER['HTTP_IF_NONE_MATCH']??'')===$etag){http_response_code(304);exit;}
 header('Content-Length: '.filesize($file));if(($_SERVER['REQUEST_METHOD']??'GET')!=='HEAD')readfile($file);exit;
}
if(preg_match('#^/backend/api/([a-z][a-z0-9-]*\.php)$#D',$path,$match)){
 $file=$root.'/backend/api/'.$match[1];if(!is_file($file)){http_response_code(404);exit('Not found');}
 $_SERVER['SCRIPT_NAME']=$path;require $file;exit;
}
require_once $root.'/backend/config/auth.php';
if($path==='/'){header('Location: /frontend/login.html',true,302);exit;}
if(!preg_match('#^/frontend/([a-z][a-z0-9-]*)\.html$#D',$path,$match)){http_response_code(404);exit('Not found');}
$page=$match[1];
if(!array_key_exists($page,NETX_ARCHIVO_A_PAGINA)&&!in_array($page,['login','celular'],true)){http_response_code(404);exit('Not found');}
$u=netx_current_user();
if($page!=='celular'){
 if($page==='login'&&$u){header('Location: /frontend/index.html',true,302);exit;}
 if($page!=='login'&&!$u){header('Location: /frontend/login.html',true,302);exit;}
 if($page!=='login'&&!netx_page_allowed($u['rolClave']??'',$page)){header('Location: /frontend/index.html?acceso=denegado',true,302);exit;}
}
header('Content-Type: text/html; charset=utf-8');header('Cache-Control: no-store');
$html=file_get_contents($root.'/frontend/'.$page.'.html');
if(netx_production()&&$page==='login')$html=preg_replace('/<!-- NETX_DEMO_START -->.*?<!-- NETX_DEMO_END -->/s','',$html);
echo $html;
