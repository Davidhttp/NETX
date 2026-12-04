-- Columnas incrementales; migrate.php comprueba su existencia antes de agregarlas.
ALTER TABLE asistencias ADD COLUMN puntualidad ENUM('Puntual','Retardo','No aplica') NOT NULL DEFAULT 'No aplica';
ALTER TABLE asistencias ADD COLUMN causa VARCHAR(500) NOT NULL DEFAULT '';
ALTER TABLE asistencias ADD COLUMN observaciones VARCHAR(1000) NOT NULL DEFAULT '';
