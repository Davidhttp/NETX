<?php
declare(strict_types=1);
if(PHP_SAPI!=='cli'){http_response_code(404);exit;}
require_once __DIR__.'/../config/auth.php';require_once __DIR__.'/../gestion.php';require_once __DIR__.'/../correo.php';
try{echo 'Avisos nuevos: '.netx_reminders().PHP_EOL;echo json_encode(netx_send_mail_batch()).PHP_EOL;}catch(Throwable $e){fwrite(STDERR,'No se procesaron los avisos. Revisa la instalación y los logs privados.'.PHP_EOL);exit(1);}
