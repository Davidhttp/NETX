-- Ampliación incremental del reto NETX. Importes financieros en centavos MXN.
CREATE TABLE IF NOT EXISTS conceptos_cuota (
 id INT AUTO_INCREMENT PRIMARY KEY, nombre VARCHAR(150) NOT NULL,
 periodicidad ENUM('Eventual','Semanal','Mensual','Anual') NOT NULL,
 importe_centavos BIGINT UNSIGNED NOT NULL, inicio DATE NOT NULL, fin DATE NULL,
 activo BOOLEAN NOT NULL DEFAULT TRUE, creado TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS cargos (
 id INT AUTO_INCREMENT PRIMARY KEY, concepto_id INT NOT NULL, miembro_id INT NOT NULL,
 concepto_nombre VARCHAR(150) NOT NULL, periodo VARCHAR(30) NOT NULL,
 importe_centavos BIGINT UNSIGNED NOT NULL, vencimiento DATE NOT NULL,
 anulado BOOLEAN NOT NULL DEFAULT FALSE, motivo_anulacion VARCHAR(500) NULL,
 creado TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 UNIQUE KEY cargo_periodo (concepto_id,miembro_id,periodo),
 FOREIGN KEY (concepto_id) REFERENCES conceptos_cuota(id),
 FOREIGN KEY (miembro_id) REFERENCES miembros(id_miembro)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS pagos (
 id INT AUTO_INCREMENT PRIMARY KEY, cargo_id INT NOT NULL, importe_centavos BIGINT UNSIGNED NOT NULL,
 fecha DATE NOT NULL, metodo ENUM('Efectivo','Transferencia') NOT NULL,
 referencia VARCHAR(150) NOT NULL, responsable_id INT NOT NULL,
 clave VARCHAR(80) NOT NULL UNIQUE, anulado BOOLEAN NOT NULL DEFAULT FALSE,
 motivo_anulacion VARCHAR(500) NULL, creado TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (cargo_id) REFERENCES cargos(id), FOREIGN KEY (responsable_id) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS visitas (
 id INT AUTO_INCREMENT PRIMARY KEY, reunion_id INT NOT NULL, anfitrion_id INT NOT NULL,
 nombre VARCHAR(100) NOT NULL, empresa VARCHAR(150) NOT NULL, giro VARCHAR(100) NOT NULL,
 email VARCHAR(150) NOT NULL, telefono VARCHAR(30) NOT NULL,
 estado ENUM('Registrado','Confirmado','Asistio','Prospecto','Convertido','Cancelado') NOT NULL DEFAULT 'Registrado',
 miembro_convertido_id INT NULL, creado TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 UNIQUE KEY visita_reunion_email (reunion_id,email),
 FOREIGN KEY (reunion_id) REFERENCES reuniones(id), FOREIGN KEY (anfitrion_id) REFERENCES miembros(id_miembro),
 FOREIGN KEY (miembro_convertido_id) REFERENCES miembros(id_miembro)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS incidencias (
 id INT AUTO_INCREMENT PRIMARY KEY, miembro_id INT NOT NULL, regla VARCHAR(100) NOT NULL,
 nivel ENUM('Advertencia','Sanción','Suspensión','Baja propuesta') NOT NULL,
 motivo VARCHAR(1000) NOT NULL, evidencia VARCHAR(2000) NOT NULL,
 estado ENUM('Abierta','Aplicada','Resuelta','Revocada') NOT NULL DEFAULT 'Abierta',
 resolucion VARCHAR(1000) NULL, responsable_id INT NOT NULL, resuelto_por INT NULL,
 clave VARCHAR(180) NOT NULL UNIQUE, creado TIMESTAMP DEFAULT CURRENT_TIMESTAMP, resuelto TIMESTAMP NULL,
 FOREIGN KEY (miembro_id) REFERENCES miembros(id_miembro),
 FOREIGN KEY (responsable_id) REFERENCES usuarios(id_usuario), FOREIGN KEY (resuelto_por) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS preferencias_notificacion (
 usuario_id INT PRIMARY KEY, datos JSON NOT NULL, FOREIGN KEY (usuario_id) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS notificaciones (
 id INT AUTO_INCREMENT PRIMARY KEY, usuario_id INT NOT NULL, categoria VARCHAR(40) NOT NULL,
 texto VARCHAR(1000) NOT NULL, href VARCHAR(200) NOT NULL, clave VARCHAR(200) NOT NULL,
 leida BOOLEAN NOT NULL DEFAULT FALSE, creado TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 UNIQUE KEY notificacion_clave (usuario_id,clave), FOREIGN KEY (usuario_id) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS correo_salida (
 id INT AUTO_INCREMENT PRIMARY KEY, notificacion_id INT NOT NULL UNIQUE, destinatario VARCHAR(150) NOT NULL,
 asunto VARCHAR(200) NOT NULL, cuerpo TEXT NOT NULL,
 estado ENUM('Pendiente','Local','Enviado','Error') NOT NULL DEFAULT 'Pendiente',
 intentos INT NOT NULL DEFAULT 0, error VARCHAR(500) NULL, creado TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 enviado TIMESTAMP NULL, FOREIGN KEY (notificacion_id) REFERENCES notificaciones(id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS auditoria_cabeza (id TINYINT PRIMARY KEY, hash CHAR(64) NOT NULL) ENGINE=InnoDB;
INSERT IGNORE INTO auditoria_cabeza VALUES(1,REPEAT('0',64));
CREATE TABLE IF NOT EXISTS auditoria (
 id BIGINT AUTO_INCREMENT PRIMARY KEY, usuario_id INT NULL, accion VARCHAR(150) NOT NULL,
 entidad VARCHAR(80) NOT NULL, entidad_id VARCHAR(80) NOT NULL, datos JSON NOT NULL,
 fecha VARCHAR(30) NOT NULL, anterior CHAR(64) NOT NULL, hash CHAR(64) NOT NULL
) ENGINE=InnoDB;
INSERT IGNORE INTO roles(nombre,descripcion) VALUES
 ('administrador_general','Administración general del capítulo instalado'),
 ('presidente','Presidencia: desempeño, cumplimiento y ratificación'),
 ('invitado','Consulta y registro limitado de sus visitas'),
 ('prospecto','Seguimiento previo a incorporación');
