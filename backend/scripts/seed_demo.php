<?php
declare(strict_types=1);

/**
 * NETX · seed_demo.php  (OPCIONAL, solo línea de comandos)
 * Carga un capítulo de demostración: usuarios de todos los roles, socios, reuniones
 * pasadas y próximas, asistencia, pitch, ponencias, invitados, referidos, finanzas,
 * incidencias y notificaciones. Las fechas se calculan desde el día en que se ejecuta.
 *
 * Uso (después de NETX_DB.sql y migrate.php):
 *   php backend/scripts/seed_demo.php
 *   php backend/scripts/seed_demo.php --force   # aunque la base ya tenga reuniones
 * Contraseña de todas las cuentas: NETX_DEMO_PASSWORD o "Demo2026*".
 * Credenciales: docs/USUARIOS_DEMO.md
 *
 * - Se niega a correr con APP_ENV=production (las contraseñas son públicas).
 * - Si ya se cargó (existe admin@netx.example), no hace nada.
 * - Todo va en una transacción: si algo falla, no queda nada a medias.
 * - Los correos usan el dominio reservado .example: ningún aviso llega a una persona real.
 */

if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }

require_once __DIR__ . '/../config/auth.php';
require_once __DIR__ . '/../gestion.php';

const DEMO_MARCA = 'admin@netx.example';

$force    = in_array('--force', $argv, true);
$password = (string)env('NETX_DEMO_PASSWORD', 'Demo2026*');
$db       = netx_db();

function demo_fail(string $msg): never { fwrite(STDERR, $msg . "\n"); exit(1); }

if (netx_production()) demo_fail('APP_ENV=production: los datos de demostración usan contraseñas públicas y no se cargan en producción.');
if (strlen($password) < 8) demo_fail('NETX_DEMO_PASSWORD debe tener al menos 8 caracteres.');
$st = $db->query("SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='visitas' AND COLUMN_NAME='asistencia'");
if (!(int)$st->fetchColumn()) demo_fail('Faltan migraciones. Ejecuta primero: php backend/scripts/migrate.php');
$st = $db->prepare('SELECT COUNT(*) FROM usuarios WHERE correo=?'); $st->execute([DEMO_MARCA]);
if ((int)$st->fetchColumn()) { echo "Los datos de demostración ya están cargados (existe " . DEMO_MARCA . "). No se cambió nada.\n"; exit(0); }
if (!$force && (int)$db->query('SELECT COUNT(*) FROM reuniones')->fetchColumn())
    demo_fail("La base ya tiene reuniones registradas. Para no mezclar datos reales con la demostración, usa una base nueva.\nSi aun así quieres agregarlos: php backend/scripts/seed_demo.php --force");

$hoy   = new DateTimeImmutable('today');
$ahora = new DateTimeImmutable('now');
$d     = fn(DateTimeImmutable $x) => $x->format('Y-m-d');
$hash  = password_hash($password, PASSWORD_BCRYPT);

/* ---------------------------------------------------------------------------
 * 1. Socios y cuentas. Cada socio activo necesita un giro (categoría) exclusivo.
 * ------------------------------------------------------------------------- */
$fundacion = $hoy->modify('-14 months');
// clave => [nombre, correo, rol, giro, empresa, teléfono, tema de su ponencia]
$socios = [
 'laura'    => ['Laura Méndez Ortiz',       'admin@netx.example',            'administrador', 'Contabilidad y Finanzas',          'Méndez Contadores',     '443-310-1001', 'Errores fiscales que más le cuestan a una PyME'],
 'ricardo'  => ['Ricardo Salgado Villaseñor','presidente@netx.example',      'presidente',    'Legal y Notarial',                 'Salgado Abogados',      '443-310-1002', 'Contratos que todo negocio debería firmar'],
 'mariana'  => ['Mariana Torres Aguilar',   'coordinadora@netx.example',     'coordinador',   'Inmobiliaria y Bienes Raíces',     'Torres Inmobiliaria',   '443-310-1003', 'Cómo elegir el local ideal para tu negocio'],
 'carlos'   => ['Carlos Hernández Ruiz',    'carlos.hernandez@netx.example', 'miembro',       'IT / Desarrollo de Software',      'CodeMich Software',     '443-310-1004', 'Digitaliza tu negocio sin perder clientes'],
 'sofia'    => ['Sofía Ramírez León',       'sofia.ramirez@netx.example',    'miembro',       'Recursos Humanos y Capacitación',  'Talento Purépecha',     '443-310-1005', 'Contratar bien a la primera'],
 'andres'   => ['Andrés Morales Cruz',      'andres.morales@netx.example',   'miembro',       'Seguros y Fianzas',                'Protege Seguros',       '443-310-1006', 'Seguros que sí protegen a tu empresa'],
 'gabriela' => ['Gabriela Navarro Paz',     'gabriela.navarro@netx.example', 'miembro',       'Fotografía y Video',               'Lumen Estudio',         '443-310-1007', 'Fotografía de producto que vende'],
 'javier'   => ['Javier Castillo Rojas',    'javier.castillo@netx.example',  'miembro',       'Impresión y Señalética',           'Imprenta Castillo',     '443-310-1008', 'Señalética que atrae clientes al local'],
 'valeria'  => ['Valeria Domínguez Soto',   'valeria.dominguez@netx.example','miembro',       'Salud y Nutrición',                'Nutre Bienestar',       '443-310-1009', 'Bienestar laboral y productividad'],
 'fernando' => ['Fernando Ortega Lara',     'fernando.ortega@netx.example',  'miembro',       'Climatización y Refrigeración',    'Climas Ortega',         '443-310-1010', 'Ahorro de energía en oficinas y comercios'],
 'daniela'  => ['Daniela Vázquez Ibarra',   'daniela.vazquez@netx.example',  'miembro',       'Organización de Eventos',          'Eventos Aurora',        '443-310-1011', 'Eventos corporativos que generan negocio'],
 'hector'   => ['Héctor Guzmán Pineda',     'hector.guzman@netx.example',    'miembro',       'Arquitectura y Construcción',      'Arquitectura GP',       '443-310-1012', 'Remodelar sin detener la operación'],
 'roberto'  => ['Roberto Silva Mejía',      'roberto.silva@netx.example',    'miembro',       'Logística y Transporte',           'Transportes Silva',     '443-310-1013', 'Logística de última milla'],
 'patricia' => ['Patricia Luna Reyes',      'patricia.luna@netx.example',    'miembro',       'Turismo y Viajes',                 'Viajes Luna',           '443-310-1014', 'Viajes de incentivo para equipos'],
];
// Cuentas externas: sin ficha de socio (solo consultan sus visitas).
$externos = [
 'luis'  => ['Luis Fernando Acosta', 'invitado@netx.example',  'invitado'],
 'elena' => ['Elena Campos Rivas',   'prospecto@netx.example', 'prospecto'],
];

/* ---------------------------------------------------------------------------
 * 2. Calendario: 8 reuniones semanales pasadas (martes) y 2 próximas.
 * ------------------------------------------------------------------------- */
$proximo = $hoy->modify('next tuesday');
$pasadas = [];                              // k => fecha; k=8 es la más antigua, k=1 la más reciente
for ($k = 8; $k >= 1; $k--) $pasadas[$k] = $proximo->modify('-' . (7 * $k) . ' days');
// Héctor visitó en k=6 y se incorporó a partir de k=3; Patricia se dio de baja tras k=7;
// Roberto acumuló faltas en k=8..5 y quedó suspendido.
$ingreso = array_fill_keys(array_keys($socios), $fundacion);
$ingreso['hector'] = $pasadas[3]->modify('-2 days');

$ids = ['usuario' => [], 'miembro' => []];
$db->beginTransaction();
try {
    $roles = $db->query('SELECT nombre,id_rol FROM roles')->fetchAll(PDO::FETCH_KEY_PAIR);
    $insU  = $db->prepare('INSERT INTO usuarios (nombre,correo,password_hash,id_rol,activo) VALUES (?,?,?,?,?)');
    $selC  = $db->prepare('SELECT id_categoria FROM categorias WHERE nombre=?');
    $insC  = $db->prepare('INSERT INTO categorias (nombre) VALUES (?)');
    $usada = $db->prepare('SELECT COUNT(*) FROM miembros WHERE id_categoria=? AND activo=1');
    $insM  = $db->prepare('INSERT INTO miembros (id_usuario,id_categoria,nombre,telefono,empresa,fecha_ingreso,activo,estatus,id_referido_por) VALUES (?,?,?,?,?,?,?,?,?)');

    $estatus = ['roberto' => 'Suspendido', 'patricia' => 'Baja'];
    foreach ($socios as $k => [$nombre, $correo, $rol, $giro, $empresa, $tel]) {
        $activo = !isset($estatus[$k]);
        $insU->execute([$nombre, $correo, $hash, $roles[$rol], $activo ? 1 : 0]);
        $ids['usuario'][$k] = (int)$db->lastInsertId();
        $selC->execute([$giro]); $cat = $selC->fetchColumn();
        if (!$cat) { $insC->execute([$giro]); $cat = $db->lastInsertId(); }
        // Si otro socio activo ya tiene ese giro (p. ej. datos previos), se usa una variante.
        $usada->execute([$cat]);
        if ($activo && (int)$usada->fetchColumn()) {
            $giro .= ' (demo)'; $socios[$k][3] = $giro;
            $selC->execute([$giro]); $cat = $selC->fetchColumn();
            if (!$cat) { $insC->execute([$giro]); $cat = $db->lastInsertId(); }
        }
        $insM->execute([$ids['usuario'][$k], $cat, $nombre, $tel, $empresa, $d($ingreso[$k]), $activo ? 1 : 0,
                        $estatus[$k] ?? 'Activo', null]);
        $ids['miembro'][$k] = (int)$db->lastInsertId();
    }
    // Giros libres (sin socio activo): permiten registrar o incorporar un socio durante la demostración.
    foreach (['Consultoría Ambiental', 'Energía Solar', 'Mantenimiento Industrial', 'Consultoría de Negocios', 'Pilates y Acondicionamiento'] as $giro) {
        $selC->execute([$giro]); if (!$selC->fetchColumn()) $insC->execute([$giro]);
    }
    // Héctor llegó como invitado de Carlos: cuenta como ingreso originado por Carlos.
    $db->prepare('UPDATE miembros SET id_referido_por=? WHERE id_miembro=?')->execute([$ids['miembro']['carlos'], $ids['miembro']['hector']]);
    foreach ($externos as $k => [$nombre, $correo, $rol]) {
        $insU->execute([$nombre, $correo, $hash, $roles[$rol], 1]);
        $ids['usuario'][$k] = (int)$db->lastInsertId();
    }
    $M = $ids['miembro']; $admin = $ids['usuario']['laura']; $adminNombre = $socios['laura'][0];

    /* -----------------------------------------------------------------------
     * 3. Reuniones pasadas (finalizadas) con asistencia, pitch y ponencias.
     * --------------------------------------------------------------------- */
    $agenda    = ['Bienvenida y networking abierto', 'Pitch de 2 minutos por socio', 'Capacitación',
                  'Presentaciones principales', 'Entrega de referidos', 'Cierre y anuncios'];
    $tiempos   = [10, 30, 15, 20, 15, 5];
    $sede      = 'Salón Cantera · Centro Histórico, Morelia';
    $capacitaciones = [
     8 => ['Cómo dar un referido de calidad', 'Ricardo Salgado Villaseñor'],
     7 => ['El pitch de 2 minutos que se recuerda', 'Mariana Torres Aguilar'],
     6 => ['Seguimiento a prospectos en 48 horas', 'Laura Méndez Ortiz'],
     5 => ['Reuniones 1 a 1 efectivas', 'Sofía Ramírez León'],
     4 => ['Redes sociales para generar confianza', 'Gabriela Navarro Paz'],
     3 => ['Negociar sin bajar precios', 'Ricardo Salgado Villaseñor'],
     2 => ['Medir resultados del capítulo', 'Laura Méndez Ortiz'],
     1 => ['Testimonios: cómo pedirlos y usarlos', 'Mariana Torres Aguilar'],
    ];
    // Turnos de ponencia en orden de rotación (Roberto y Patricia ya no están activos hoy).
    $turnos = ['laura','ricardo','mariana','carlos','sofia','andres','gabriela','javier','valeria','fernando','daniela','carlos','sofia','hector','andres','gabriela'];
    // Excepciones de asistencia: [k][socio] => [tipo, puntualidad, causa/suplente]
    $excepciones = [
     8 => ['roberto' => ['Inasistencia', 'Sin aviso'], 'javier' => ['Retardo']],
     7 => ['roberto' => ['Inasistencia', 'Sin aviso'], 'valeria' => ['Suplente', 'Dra. Paula Soto (nutrióloga asociada)']],
     6 => ['roberto' => ['Inasistencia', 'Sin aviso'], 'fernando' => ['Inasistencia', 'Servicio de emergencia con un cliente']],
     5 => ['roberto' => ['Inasistencia', 'Sin aviso'], 'gabriela' => ['Suplente', 'Tomás Navarro (Lumen Estudio)'], 'javier' => ['Retardo']],
     4 => ['fernando' => ['Inasistencia', 'Sin aviso'], 'andres' => ['Retardo']],
     3 => ['daniela' => ['Inasistencia', 'Enfermedad; entregó justificante']],
     2 => ['fernando' => ['Inasistencia', 'Viaje de trabajo sin suplente'], 'gabriela' => ['Suplente', 'Tomás Navarro (Lumen Estudio)']],
     1 => ['javier' => ['Retardo']],
    ];
    $presenteEn = function (string $k, int $kk) use ($socios): bool {
        if ($k === 'hector')   return $kk <= 3;
        if ($k === 'patricia') return $kk >= 7;
        if ($k === 'roberto')  return $kk >= 5;
        return isset($socios[$k]);
    };
    // Socios que ya existían antes de la demo (p. ej. de seed_users.php) también aparecen como presentes.
    $previos = $db->prepare("SELECT id_miembro,fecha_ingreso FROM miembros WHERE activo=1 AND id_miembro NOT IN (" . implode(',', array_values($M)) . ")");
    $previos->execute(); $previos = $previos->fetchAll();

    $insR = $db->prepare('INSERT INTO reuniones (fecha,hora_inicio,hora_fin,sede,estado,datos) VALUES (?,?,?,?,?,?)');
    $insA = $db->prepare('INSERT INTO asistencias (reunion_id,miembro_id,estado,tipo,hora_registro,suplente,pitch_realizado,pitch_tiempo_seg,puntualidad,causa,observaciones) VALUES (?,?,?,?,?,?,?,?,?,?,?)');
    $reunion = []; $turno = 0; $n = 0;
    foreach ($pasadas as $kk => $fecha) {
        $f = $d($fecha); $ponentes = [];
        foreach ([0, 1] as $i) {
            $k = $turnos[$turno++];
            $cancelada = ($kk === 6 && $i === 1);
            $ponentes[] = ['miembroId' => $M[$k], 'nombre' => $socios[$k][0], 'tema' => $socios[$k][6],
                'estadoPonencia' => $cancelada ? 'Cancelada' : 'Realizada', 'duracionMinutos' => 10,
                'fechaRealizacion' => $cancelada ? null : $f, 'fechaConfirmacion' => "$f 09:20:00",
                'confirmadoPor' => $admin, 'confirmadoPorNombre' => $adminNombre,
                'observacionesPonencia' => $cancelada ? 'El ponente avisó un viaje de trabajo; se le asignará un nuevo turno.' : ''];
        }
        [$tema, $instructor] = $capacitaciones[$kk];
        $datos = ['ordenDelDia' => $agenda, 'duracionesAgenda' => $tiempos,
            'capacitacion' => ['tema' => $tema, 'instructor' => $instructor, 'duracionMinutos' => 15, 'material' => ''],
            'ponentesPrincipales' => $ponentes, 'presentacionesObjetivo' => 2, 'capacidad' => 40, 'invitados' => []];
        $insR->execute([$f, '07:45', '09:30', $sede, 'Finalizada', json_encode($datos, JSON_UNESCAPED_UNICODE)]);
        $rid = $reunion[$kk] = (int)$db->lastInsertId();

        foreach ($socios as $k => $_) {
            if (!$presenteEn($k, $kk)) continue;
            [$tipo, $extra] = ($excepciones[$kk][$k] ?? ['Presente']) + [1 => null];
            $retardo = $tipo === 'Retardo'; if ($retardo) $tipo = 'Presente';
            $pitch   = $tipo === 'Presente' && !$retardo;
            $seg     = $pitch ? 75 + (($M[$k] * 17 + $kk * 13) % 46) : 0;   // 75–120 s
            $hora    = match (true) { $tipo === 'Inasistencia' => '09:30:00', $retardo => '07:58:00', default => sprintf('07:%02d:00', 30 + ($n++ % 14)) };
            $insA->execute([$rid, $M[$k], 'Confirmada', $tipo, "$f $hora", $tipo === 'Suplente' ? $extra : null,
                $pitch ? 1 : 0, $seg, $tipo === 'Inasistencia' ? 'No aplica' : ($retardo ? 'Retardo' : 'Puntual'),
                $tipo === 'Inasistencia' ? $extra : '', $retardo ? 'Llegó durante la ronda de pitch.' : '']);
        }
        foreach ($previos as $p) if (($p['fecha_ingreso'] ?? '1900-01-01') <= $f)
            $insA->execute([$rid, (int)$p['id_miembro'], 'Confirmada', 'Presente', "$f 07:40:00", null, 1, 100, 'Puntual', '', '']);
    }

    /* -----------------------------------------------------------------------
     * 4. Próximas reuniones: la rotación real del sistema elige a los ponentes.
     * --------------------------------------------------------------------- */
    $temas = array_column(array_map(fn($k) => [$M[$k], $socios[$k][6]], array_keys($socios)), 1, 0);
    $proximas = [];
    foreach ([[$proximo, 'Alianzas entre giros complementarios', 'Andrés Morales Cruz'],
              [$proximo->modify('+7 days'), 'Cierre de año: metas del capítulo', 'Ricardo Salgado Villaseñor']] as [$fecha, $tema, $instructor]) {
        $ponentes = array_map(fn($p) => netx_presentation(['miembroId' => $p['miembroId'], 'nombre' => $p['nombre'], 'tema' => $temas[$p['miembroId']] ?? $p['tema']], 10),
                              array_slice(netx_rotation(0), 0, 2));
        $datos = ['ordenDelDia' => $agenda, 'duracionesAgenda' => $tiempos,
            'capacitacion' => ['tema' => $tema, 'instructor' => $instructor, 'duracionMinutos' => 15, 'material' => ''],
            'ponentesPrincipales' => $ponentes, 'presentacionesObjetivo' => 2, 'capacidad' => 40, 'invitados' => []];
        $insR->execute([$d($fecha), '07:45', '09:30', $sede, 'Programada', json_encode($datos, JSON_UNESCAPED_UNICODE)]);
        $proximas[] = ['id' => (int)$db->lastInsertId(), 'fecha' => $d($fecha), 'ponentes' => $ponentes];
    }

    /* -----------------------------------------------------------------------
     * 5. Invitados (visitas). Uno se convirtió en socio (Héctor); Elena es prospecto.
     * --------------------------------------------------------------------- */
    $insV = $db->prepare('INSERT INTO visitas (reunion_id,anfitrion_id,nombre,empresa,giro,email,telefono,estado,asistencia,miembro_convertido_id,creado) VALUES (?,?,?,?,?,?,?,?,?,?,?)');
    $visitas = [
     [$reunion[7], 'mariana', 'Marco Antonio Ruiz',   'Consultores MAR',        'Consultoría de negocios', 'marco.ruiz@netx.example',     '443-410-2001', 'Asistio',    'Presente',     null],
     [$reunion[6], 'carlos',  'Héctor Guzmán Pineda', 'Arquitectura GP',        'Arquitectura y Construcción', $socios['hector'][1],     $socios['hector'][5], 'Convertido', 'Presente', $M['hector']],
     [$reunion[5], 'laura',   'Irene Salas Pérez',    'Salas Diseño de Interiores', 'Diseño de interiores', 'irene.salas@netx.example',    '443-410-2003', 'Cancelado',  'Pendiente',    null],
     [$reunion[4], 'ricardo', 'Óscar Medina Flores',  'Medina Agroexport',      'Exportación agrícola',    'oscar.medina@netx.example',   '443-410-2004', 'Asistio',    'Presente',     null],
     [$reunion[4], 'daniela', 'Lucía Fuentes Vega',   'Floristería Fuentes',    'Florería',                'lucia.fuentes@netx.example',  '443-410-2005', 'Confirmado', 'Inasistencia', null],
     [$reunion[2], 'sofia',   $externos['elena'][0],  'Campos Consultoría Ambiental', 'Consultoría ambiental', $externos['elena'][1],  '443-410-2006', 'Prospecto',  'Presente',     null],
     [$reunion[1], 'fernando','Tomás Herrera Gil',    'Paneles Solares Herrera','Energía solar',           'tomas.herrera@netx.example',  '443-410-2007', 'Asistio',    'Presente',     null],
     [$proximas[0]['id'], 'andres',  $externos['luis'][0], 'Acosta Mantenimiento Industrial', 'Mantenimiento industrial', $externos['luis'][1], '443-410-2008', 'Confirmado', 'Pendiente', null],
     [$proximas[0]['id'], 'valeria', 'Paola Jiménez Arce', 'Pilates Equilibrio',   'Pilates y acondicionamiento', 'paola.jimenez@netx.example', '443-410-2009', 'Registrado', 'Pendiente', null],
    ];
    foreach ($visitas as [$rid, $anf, $nombre, $empresa, $giro, $email, $tel, $estado, $asis, $conv]) {
        $st = $db->prepare('SELECT fecha FROM reuniones WHERE id=?'); $st->execute([$rid]);
        $insV->execute([$rid, $M[$anf], $nombre, $empresa, $giro, $email, $tel, $estado, $asis, $conv,
                        min($ahora, new DateTimeImmutable($st->fetchColumn() . ' 07:00:00'))->modify('-3 days')->format('Y-m-d H:i:s')]);
    }

    /* -----------------------------------------------------------------------
     * 6. Referidos en todas las etapas del embudo; tres registrados hoy.
     * --------------------------------------------------------------------- */
    $insRef = $db->prepare('INSERT INTO referidos (id_generador,id_receptor,prospecto_nombre,prospecto_empresa,prospecto_telefono,prospecto_email,giro_requerido,necesidad,es_urgente,estado,monto_ganado,fecha_registro,fecha_actualizacion) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)');
    // [generador, receptor, prospecto, empresa, necesidad, urgente, estado, monto, días atrás (0 = hoy)]
    $referidos = [
     ['carlos',  'laura',    'Jorge Ibarra',      'Panadería La Espiga',     'Regularizar su contabilidad y facturación electrónica.',          false, 'Ganado',        18500,  52],
     ['mariana', 'ricardo',  'Silvia Ochoa',      'Constructora Ochoa',      'Revisión de contratos con proveedores de obra.',                  false, 'Ganado',        45000,  45],
     ['andres',  'mariana',  'Raúl Esquivel',     'Clínica Dental Sonríe',   'Busca un local comercial en renta cerca del centro.',             true,  'Ganado',        120000, 38],
     ['sofia',   'carlos',   'Beatriz Lara',      'Escuela Montessori Lara', 'Sistema web de inscripciones y pagos.',                           false, 'Ganado',        68000,  31],
     ['laura',   'andres',   'Miguel Ángel Paz',  'Transportes Paz',         'Seguro de flotilla para 6 camionetas.',                           false, 'Perdido',       0,      40],
     ['javier',  'gabriela', 'Nora Villalobos',   'Boutique Nora',           'Sesión de fotos para catálogo de temporada.',                     false, 'Perdido',       0,      27],
     ['ricardo', 'sofia',    'Ernesto Calderón',  'Calderón Autopartes',     'Reclutar 3 vendedores y un supervisor.',                          true,  'Cotización',    0,      20],
     ['valeria', 'fernando', 'Adriana Pineda',    'Gimnasio Vital',          'Mantenimiento de aire acondicionado en 2 sucursales.',            false, 'Cotización',    0,      16],
     ['daniela', 'javier',   'Pablo Cervantes',   'Restaurante El Fogón',    'Menús, lonas y señalética para la nueva sucursal.',               false, 'Oportunidad',   0,      13],
     ['gabriela','daniela',  'Karla Montes',      'Montes & Asociados',      'Organizar la posada de fin de año para 80 personas.',             true,  'Oportunidad',   0,      11],
     ['fernando','valeria',  'Rosa Elena Guzmán', 'Corporativo Guzmán',      'Programa de bienestar para 40 colaboradores.',                    false, 'Reunión 1-a-1', 0,      9],
     ['hector',  'mariana',  'Alfredo Rentería',  'Rentería Abogados',       'Busca oficinas en renta de 120 m².',                              false, 'Reunión 1-a-1', 0,      8],
     ['carlos',  'andres',   'Mónica Arriaga',    'Arriaga Logística',       'Seguro de responsabilidad civil para su bodega.',                 false, 'Contacto',      0,      6],
     ['sofia',   'hector',   'Gustavo Pedraza',   'Hotel Pedraza',           'Remodelación de 12 habitaciones.',                                true,  'Contacto',      0,      5],
     ['mariana', 'carlos',   'Liliana Reyes',     'Reyes Distribuciones',    'Tienda en línea con inventario.',                                 false, 'Referido',      0,      0],
     ['laura',   'gabriela', 'Diego Salazar',     'Café Salazar',            'Fotos y video para redes sociales.',                              false, 'Referido',      0,      0],
     ['ricardo', 'daniela',  'Teresa Bautista',   'Bautista Seguros',        'Evento de lanzamiento para 150 invitados.',                       true,  'Referido',      0,      0],
    ];
    foreach ($referidos as $i => [$gen, $rec, $pros, $emp, $nec, $urg, $estado, $monto, $dias]) {
        $alta = $dias ? $hoy->modify("-$dias days")->setTime(10, 15) : $ahora->modify('-' . (30 + $i) . ' minutes');
        $act  = in_array($estado, ['Referido'], true) ? $alta : min($ahora, $alta->modify('+' . min(6, max(1, intdiv($dias, 3))) . ' days'));
        $insRef->execute([$M[$gen], $M[$rec], $pros, $emp, '443-5' . sprintf('%02d', $i) . '-' . (3000 + $i * 7),
            'prospecto' . ($i + 1) . '@netx.example', $socios[$rec][3], $nec, $urg ? 1 : 0, $estado,
            $monto, $alta->format('Y-m-d H:i:s'), $act->format('Y-m-d H:i:s')]);
        $refId = (int)$db->lastInsertId();
        if ($estado === 'Referido') netx_notify_member($M[$rec], 'referidos', "Referido #$refId · $emp · Referido", 'referidos.html', "referido:$refId:Referido");
        if ($estado === 'Ganado' && $dias <= 31) netx_notify_member($M[$gen], 'negocios', "Tu referido #$refId se cerró como Ganado.", 'referidos.html?ver=ganados', "ganado:$refId");
    }

    /* -----------------------------------------------------------------------
     * 7. Finanzas: cuota mensual (3 meses) y un evento. Daniela tiene un adeudo vencido.
     * --------------------------------------------------------------------- */
    $insCon = $db->prepare('INSERT INTO conceptos_cuota (nombre,periodicidad,importe_centavos,inicio,fin) VALUES (?,?,?,?,?)');
    $insCon->execute(['Cuota mensual de membresía', 'Mensual', 120000, $d($hoy->modify('first day of this month')->modify('-12 months')), null]);
    $cMensual = (int)$db->lastInsertId();
    $finEvento = $hoy->modify('+20 days');
    $insCon->execute(['Cena de fin de año del capítulo', 'Eventual', 65000, $d($hoy->modify('-10 days')), $d($finEvento)]);
    $cCena = (int)$db->lastInsertId();
    $insCar = $db->prepare('INSERT INTO cargos (concepto_id,miembro_id,concepto_nombre,periodo,importe_centavos,vencimiento) VALUES (?,?,?,?,?,?)');
    $insPag = $db->prepare('INSERT INTO pagos (cargo_id,importe_centavos,fecha,metodo,referencia,responsable_id,clave) VALUES (?,?,?,?,?,?,?)');
    $pagar = function (int $cargo, int $centavos, DateTimeImmutable $fecha, int $i) use ($insPag, $admin, $hoy): void {
        $metodo = $i % 3 ? 'Transferencia' : 'Efectivo';
        $insPag->execute([$cargo, $centavos, (min($fecha, $hoy))->format('Y-m-d'), $metodo,
            $metodo === 'Efectivo' ? sprintf('Recibo A-%04d', 100 + $cargo) : sprintf('SPEI %010d', 4300000000 + $cargo * 37),
            $admin, sprintf('demo-pago-%06d-%02d', $cargo, $i)]);
    };
    $activos = array_keys(array_diff_key($socios, ['roberto' => 1, 'patricia' => 1]));
    $i = 0;
    foreach ([2, 1, 0] as $atras) {
        $mes = $hoy->modify('first day of this month')->modify("-$atras months");
        $vence = $mes->modify('last day of this month');
        foreach ($activos as $k) {
            if ($ingreso[$k] > $vence) continue;
            $insCar->execute([$cMensual, $M[$k], 'Cuota mensual de membresía', $mes->format('Y-m'), 120000, $d($vence)]);
            $cargo = (int)$db->lastInsertId(); $i++;
            if ($atras === 1 && $k === 'daniela') continue;                          // adeudo vencido
            if ($atras === 0 && $k === 'javier') { $pagar($cargo, 60000, $mes->modify('+3 days'), $i); continue; } // abono parcial
            if ($atras === 0 && in_array($k, ['fernando', 'daniela', 'hector', 'valeria'], true)) continue; // aún no vence
            $pagar($cargo, 120000, $atras ? $vence->modify('-' . (3 + $i % 6) . ' days') : $mes->modify('+' . ($i % 5) . ' days'), $i);
        }
    }
    foreach (['laura', 'ricardo', 'mariana', 'carlos', 'sofia', 'andres'] as $j => $k) {
        $insCar->execute([$cCena, $M[$k], 'Cena de fin de año del capítulo', 'cena-' . $hoy->format('Y'), 65000, $d($finEvento)]);
        $cargo = (int)$db->lastInsertId();
        if ($j < 3) $pagar($cargo, 65000, $hoy->modify('-' . ($j + 1) . ' days'), 50 + $j);
    }

    /* -----------------------------------------------------------------------
     * 8. Cumplimiento: suspensión aplicada de Roberto (decisión de la directiva) y,
     *    después, la evaluación automática del sistema (faltas y adeudos).
     * --------------------------------------------------------------------- */
    $db->prepare('INSERT INTO incidencias (miembro_id,regla,nivel,motivo,evidencia,estado,resolucion,responsable_id,resuelto_por,clave,creado,resuelto) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)')
       ->execute([$M['roberto'], 'faltas', 'Suspensión', '4 inasistencias consecutivas sin aviso ni suplente.',
                  'Reuniones #' . $reunion[8] . ', #' . $reunion[7] . ', #' . $reunion[6] . ' y #' . $reunion[5] . ' sin registro de asistencia ni suplente.',
                  'Aplicada', 'Suspensión aprobada por la directiva hasta que presente un plan de asistencia.', $admin,
                  $ids['usuario']['ricardo'], 'demo:suspension:roberto', $d($pasadas[5]) . ' 10:00:00', $d($pasadas[4]) . ' 09:45:00']);
    netx_audit('Cargar datos de demostración', 'sistema', 'demo', ['socios' => count($socios), 'reuniones' => count($pasadas) + count($proximas), 'referidos' => count($referidos)], $admin);
    $incidencias = netx_evaluate_compliance($admin);

    // Avisos a los ponentes de la próxima reunión (como el recordatorio del sistema).
    foreach ($proximas[0]['ponentes'] as $p)
        netx_notify_member($p['miembroId'], 'presentaciones', 'Tienes presentación en la reunión #' . $proximas[0]['id'] . ' · ' . $proximas[0]['fecha'] . ' · ' . $p['tema'],
                           'reuniones.html?id=' . $proximas[0]['id'], 'recordatorio-ponente:' . $proximas[0]['id'] . ':' . $p['miembroId'] . ':demo');

    $db->commit();
} catch (Throwable $e) {
    if ($db->inTransaction()) $db->rollBack();
    demo_fail('No se cargó nada (se revirtió todo): ' . $e->getMessage());
}

echo "Datos de demostración cargados.\n";
echo '  Socios: ' . count($socios) . ' (12 activos, 1 suspendido, 1 baja) · cuentas externas: ' . count($externos) . "\n";
echo '  Reuniones: ' . count($pasadas) . ' finalizadas (' . $d($pasadas[8]) . ' a ' . $d($pasadas[1]) . ') y 2 programadas (' . $proximas[0]['fecha'] . ', ' . $proximas[1]['fecha'] . ")\n";
echo '  Referidos: ' . count($referidos) . " · invitados: " . count($visitas) . " · incidencias automáticas: $incidencias\n";
echo "  Contraseña de todas las cuentas: $password\n";
echo "  Credenciales: docs/USUARIOS_DEMO.md\n";
