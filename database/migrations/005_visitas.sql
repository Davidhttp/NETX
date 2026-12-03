ALTER TABLE visitas ADD COLUMN asistencia ENUM('Pendiente','Presente','Inasistencia') NOT NULL DEFAULT 'Pendiente';
