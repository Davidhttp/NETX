<?php
declare(strict_types=1);
require_once __DIR__.'/env.php';

function netx_production(): bool {return strtolower((string)env('APP_ENV','local'))==='production';}
function netx_app_url(): string {
 $url=rtrim(trim((string)env('APP_URL',netx_production()?'':'http://127.0.0.1:8000')),'/');
 $parts=parse_url($url);
 if(!filter_var($url,FILTER_VALIDATE_URL)||!is_array($parts)||!in_array($parts['scheme']??'',['http','https'],true)||isset($parts['user'])||isset($parts['pass'])||isset($parts['query'])||isset($parts['fragment'])||!empty($parts['path'])||(netx_production()&&($parts['scheme']??'')!=='https'))throw new RuntimeException('Configura APP_URL con el origen público HTTPS, sin ruta, consulta ni credenciales.');
 return $url;
}
function netx_app_link(string $page): string {
 if(!preg_match('/^[a-z0-9-]+\.html(?:[?#][^\r\n\\\\]*)?$/i',$page)||str_contains($page,'://'))throw new InvalidArgumentException('Enlace interno inválido.');
 return netx_app_url().'/frontend/'.$page;
}
function netx_request_https(): bool {
 if((!empty($_SERVER['HTTPS'])&&strtolower((string)$_SERVER['HTTPS'])!=='off')||($_SERVER['SERVER_PORT']??null)==443)return true;
 $trusted=array_filter(array_map('trim',explode(',',(string)env('TRUSTED_PROXIES',''))));
 return in_array($_SERVER['REMOTE_ADDR']??'',$trusted,true)&&strtolower((string)($_SERVER['HTTP_X_FORWARDED_PROTO']??''))==='https';
}
function netx_require_public_configuration(): void {
 netx_app_url();
 if(netx_production()&&strtolower((string)env('APP_DEBUG','false'))==='true')throw new RuntimeException('APP_DEBUG debe estar desactivado en producción.');
}
