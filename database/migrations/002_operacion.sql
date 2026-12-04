-- Ejecutar una vez, después de NETX_DB.sql, sobre la BD configurada.
ALTER TABLE miembros ADD COLUMN estatus ENUM('Activo','Suspendido','Baja') NOT NULL DEFAULT 'Activo';
UPDATE miembros SET estatus = 'Baja' WHERE activo = FALSE;
CREATE TABLE configuracion_capitulo (
 id TINYINT PRIMARY KEY, datos JSON NOT NULL
) ENGINE=InnoDB;
CREATE TABLE reuniones (
 id INT AUTO_INCREMENT PRIMARY KEY,
 fecha DATE NOT NULL, hora_inicio TIME NOT NULL, hora_fin TIME NOT NULL,
 sede VARCHAR(200) NOT NULL,
 estado ENUM('Programada','En curso','Finalizada') NOT NULL DEFAULT 'Programada',
 datos JSON NOT NULL,
 INDEX idx_reuniones_fecha (fecha, hora_inicio)
) ENGINE=InnoDB;
CREATE TABLE asistencias (
 reunion_id INT NOT NULL, miembro_id INT NOT NULL,
 estado ENUM('Pendiente','Confirmada','Rechazada') NOT NULL,
 tipo ENUM('Presente','Suplente','Inasistencia') NOT NULL,
 hora_registro TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 suplente VARCHAR(200) NULL,
 pitch_realizado BOOLEAN NOT NULL DEFAULT FALSE,
 pitch_tiempo_seg INT NOT NULL DEFAULT 0,
 PRIMARY KEY (reunion_id, miembro_id),
 FOREIGN KEY (reunion_id) REFERENCES reuniones(id),
 FOREIGN KEY (miembro_id) REFERENCES miembros(id_miembro)
) ENGINE=InnoDB;
