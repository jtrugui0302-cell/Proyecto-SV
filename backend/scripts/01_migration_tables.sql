BEGIN;

-- 1. Crear nueva tabla de categorizacion
CREATE TABLE IF NOT EXISTS muebles_categorizacion (
    cod_categoria VARCHAR(2) NOT NULL,
    cod_subcategoria VARCHAR(1) NOT NULL,
    nombre_categoria VARCHAR(100) NOT NULL,
    nombre_subcategoria VARCHAR(100) NOT NULL,
    altura INT NOT NULL,
    url_imagen TEXT NOT NULL,
    CONSTRAINT pk_muebles_categorizacion PRIMARY KEY (cod_categoria, cod_subcategoria)
);

-- 2. Migrar los datos de la vieja categorizacion a la nueva
INSERT INTO muebles_categorizacion (cod_categoria, cod_subcategoria, nombre_categoria, nombre_subcategoria, altura, url_imagen)
SELECT DISTINCT cod_categoria, cod_subcategoria, nombre_categoria, nombre_subcategoria, altura, url 
FROM articulos_categorizacion
ON CONFLICT DO NOTHING;

-- 3. Crear nueva tabla de mapeo de medidas inmutable
CREATE TABLE IF NOT EXISTS mapeo_medidas_mueble (
    cod_categoria VARCHAR(2) NOT NULL,
    cod_subcategoria VARCHAR(1) NOT NULL,
    codigo_medida VARCHAR(2) NOT NULL,
    valor_medida VARCHAR(20) NOT NULL,
    CONSTRAINT pk_mapeo_medidas PRIMARY KEY (cod_categoria, cod_subcategoria, codigo_medida),
    CONSTRAINT fk_mapeo_medidas_mueble FOREIGN KEY (cod_categoria, cod_subcategoria) 
        REFERENCES muebles_categorizacion(cod_categoria, cod_subcategoria)
        ON DELETE CASCADE
);

-- 4. Migrar los datos "desenrollando" los arrays de la tabla medidas
INSERT INTO mapeo_medidas_mueble (cod_categoria, cod_subcategoria, codigo_medida, valor_medida)
SELECT 
    cat_cod,
    m.cod_subcategoria,
    LPAD((idx * 5)::text, 2, '0') as codigo_medida,
    medida_valor as valor_medida
FROM medidas m
CROSS JOIN LATERAL unnest(m.codigos_categoria) as cat_cod
CROSS JOIN LATERAL unnest(m.medidas_disponibles) WITH ORDINALITY as t(medida_valor, idx)
ON CONFLICT DO NOTHING;

-- 5. Eliminar las tablas viejas que ya no sirven (y sus relaciones si las tuvieran)
DROP TABLE IF EXISTS medidas CASCADE;
DROP TABLE IF EXISTS articulos_categorizacion CASCADE;

COMMIT;
