function Resolve-NetxPhp {
    param([string]$ExplicitPath)
    if ($ExplicitPath) {
        if (-not (Test-Path -LiteralPath $ExplicitPath -PathType Leaf)) { throw 'No existe el ejecutable PHP indicado.' }
        return (Resolve-Path -LiteralPath $ExplicitPath).Path
    }
    $packages = Join-Path $env:LOCALAPPDATA 'Microsoft/WinGet/Packages'
    if (Test-Path -LiteralPath $packages) {
        $package = Get-ChildItem -LiteralPath $packages -Directory -Filter 'PHP.PHP.8.3_*' | Select-Object -First 1
        if ($package -and (Test-Path -LiteralPath (Join-Path $package.FullName 'php.exe'))) { return Join-Path $package.FullName 'php.exe' }
    }
    $command = Get-Command php -ErrorAction SilentlyContinue
    if ($command) { return $command.Source }
    throw 'Falta PHP. Instala PHP 8.3 y consulta docs/INSTALACION_LOCAL.md.'
}

function Test-NetxPhp {
    param([string]$Php)
    $modules = & $Php -m
    if ($LASTEXITCODE -ne 0) { throw 'PHP no pudo ejecutarse. Revisa el mensaje de Windows.' }
    $version = & $Php -r 'echo PHP_VERSION_ID;'
    if ($LASTEXITCODE -ne 0 -or [int]($version -join '') -lt 80300 -or $modules -notcontains 'pdo_mysql' -or $modules -notcontains 'mbstring') { throw 'Se requiere PHP 8.3 o posterior con pdo_mysql y mbstring activados. Consulta docs/INSTALACION_LOCAL.md.' }
}

function Start-NetxDatabaseIfConfigured {
    param([string]$Php)
    # Arranque opcional de una instancia ya inicializada. Nunca inicializa ni borra datos.
    $json = & $Php backend/scripts/doctor.php --connection
    if ($LASTEXITCODE -ne 0) { throw 'No fue posible leer la configuración local.' }
    $config = ($json -join "`n") | ConvertFrom-Json
    if (-not $config.dir -or $config.host -notin @('127.0.0.1','localhost')) { return }
    if ([int]$config.port -lt 1 -or [int]$config.port -gt 65535) { throw 'Puerto MySQL inválido.' }
    $client = [System.Net.Sockets.TcpClient]::new()
    try { $task=$client.ConnectAsync('127.0.0.1',[int]$config.port); if ($task.Wait(1000) -and $client.Connected) { return } } catch {} finally { $client.Dispose() }
    $data = (Resolve-Path -LiteralPath $config.dir -ErrorAction Stop).Path
    if (-not (Test-Path -LiteralPath (Join-Path $data 'auto.cnf'))) { throw 'La carpeta MySQL indicada no contiene una instancia inicializada.' }
    $mysqlRoot = Join-Path $env:ProgramFiles 'MySQL'
    $server = Get-ChildItem -LiteralPath $mysqlRoot -Directory -Filter 'MySQL Server 8*' -ErrorAction SilentlyContinue | Select-Object -First 1
    if (-not $server) { throw 'No se encontró MySQL Server 8. Inícialo manualmente.' }
    $arguments = @('--no-defaults', ('--basedir="{0}"' -f $server.FullName), ('--datadir="{0}"' -f $data), "--port=$($config.port)", '--bind-address=127.0.0.1', '--mysqlx=OFF', '--console')
    $logRoot = Join-Path $env:LOCALAPPDATA 'NETX/logs'
    New-Item -ItemType Directory -Force -Path $logRoot | Out-Null
    $stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
    Start-Process -FilePath (Join-Path $server.FullName 'bin/mysqld.exe') -ArgumentList $arguments -WindowStyle Hidden -RedirectStandardOutput (Join-Path $logRoot "mysql-$stamp.log") -RedirectStandardError (Join-Path $logRoot "mysql-$stamp-error.log") | Out-Null
    for ($attempt=0; $attempt -lt 30; $attempt++) {
        Start-Sleep -Milliseconds 500
        $probe=[System.Net.Sockets.TcpClient]::new()
        try { $task=$probe.ConnectAsync('127.0.0.1',[int]$config.port); if ($task.Wait(300) -and $probe.Connected) { return } } catch {} finally { $probe.Dispose() }
    }
    throw "MySQL no inició. Consulta los registros en $logRoot."
}
