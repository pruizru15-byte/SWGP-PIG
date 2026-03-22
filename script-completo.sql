-- ============================================================================
-- SISTEMA WEB DE GESTIÓN PORCINA (SWGP)
-- Esquema de Base de Datos - PostgreSQL 15+
-- Versión: 1.0
-- Idioma:  Español
-- ============================================================================

-- Configuración inicial
-- NOTA: Si ya ejecutaste este script parcialmente y deseas reiniciar todo limpio,
--       puedes ejecutar antes:
--       DROP SCHEMA public CASCADE; CREATE SCHEMA public;

SET client_encoding = 'UTF8';
SET timezone = 'America/Lima';

-- ============================================================================
-- ELIMINACIÓN DE OBJETOS EXISTENTES (Desarrollo)
-- ============================================================================

DROP TRIGGER IF EXISTS trg_actualizar_cerda_en_paricion ON paricion;
DROP TRIGGER IF EXISTS trg_crear_cochinitos_en_paricion ON paricion;
DROP TRIGGER IF EXISTS trg_actualizar_peso_animal ON registro_peso;
DROP TRIGGER IF EXISTS trg_auditoria ON cerda;
DROP TRIGGER IF EXISTS trg_auditoria ON padrillo;
DROP TRIGGER IF EXISTS trg_auditoria ON cochinito;
DROP TRIGGER IF EXISTS trg_auditoria ON dueno;
DROP TRIGGER IF EXISTS trg_validar_porcentaje_propiedad ON propiedad_animal;
DROP TRIGGER IF EXISTS trg_actualizar_fecha_modificacion ON cerda;
DROP TRIGGER IF EXISTS trg_actualizar_fecha_modificacion ON padrillo;
DROP TRIGGER IF EXISTS trg_actualizar_fecha_modificacion ON cochinito;
DROP TRIGGER IF EXISTS trg_actualizar_fecha_modificacion ON dueno;
DROP TRIGGER IF EXISTS trg_actualizar_estado_evento ON evento_calendario;

DROP FUNCTION IF EXISTS fn_actualizar_cerda_en_paricion();
DROP FUNCTION IF EXISTS fn_crear_cochinitos_en_paricion();
DROP FUNCTION IF EXISTS fn_actualizar_peso_animal();
DROP FUNCTION IF EXISTS fn_auditoria();
DROP FUNCTION IF EXISTS fn_validar_porcentaje_propiedad();
DROP FUNCTION IF EXISTS fn_actualizar_fecha_modificacion();
DROP FUNCTION IF EXISTS fn_calcular_edad_dias(DATE);
DROP FUNCTION IF EXISTS fn_calcular_fecha_parto_esperada(DATE);
DROP FUNCTION IF EXISTS fn_actualizar_estado_eventos();

DROP VIEW IF EXISTS vw_resumen_cerdas;
DROP VIEW IF EXISTS vw_resumen_cochinitos;
DROP VIEW IF EXISTS vw_reporte_pariciones;
DROP VIEW IF EXISTS vw_calendario_sanitario;
DROP VIEW IF EXISTS vw_resumen_padrillos;
DROP VIEW IF EXISTS vw_animales_por_dueno;

DROP TABLE IF EXISTS auditoria CASCADE;
DROP TABLE IF EXISTS evento_calendario CASCADE;
DROP TABLE IF EXISTS registro_sanitario CASCADE;
DROP TABLE IF EXISTS tipo_medicamento CASCADE;
DROP TABLE IF EXISTS registro_alimentacion CASCADE;
DROP TABLE IF EXISTS tipo_alimento CASCADE;
DROP TABLE IF EXISTS registro_peso CASCADE;
DROP TABLE IF EXISTS propiedad_animal CASCADE;
DROP TABLE IF EXISTS cochinito CASCADE;
DROP TABLE IF EXISTS paricion CASCADE;
DROP TABLE IF EXISTS padrillo CASCADE;
DROP TABLE IF EXISTS cerda CASCADE;
DROP TABLE IF EXISTS dueno CASCADE;
DROP TABLE IF EXISTS configuracion_sistema CASCADE;
DROP TABLE IF EXISTS usuario CASCADE;

DROP TYPE IF EXISTS rol_usuario;
DROP TYPE IF EXISTS tipo_documento;
DROP TYPE IF EXISTS estado_cerda;
DROP TYPE IF EXISTS estado_padrillo;
DROP TYPE IF EXISTS estado_cochinito;
DROP TYPE IF EXISTS tipo_animal;
DROP TYPE IF EXISTS tipo_parto;
DROP TYPE IF EXISTS sexo;
DROP TYPE IF EXISTS categoria_alimento;
DROP TYPE IF EXISTS categoria_medicamento;
DROP TYPE IF EXISTS via_administracion;
DROP TYPE IF EXISTS tipo_medicion;
DROP TYPE IF EXISTS frecuencia_alimentacion;
DROP TYPE IF EXISTS tipo_evento;
DROP TYPE IF EXISTS estado_evento;
DROP TYPE IF EXISTS prioridad_evento;
DROP TYPE IF EXISTS accion_auditoria;
DROP TYPE IF EXISTS tipo_dato_config;
DROP TYPE IF EXISTS categoria_config;

-- ============================================================================
-- TIPOS ENUMERADOS (ENUMS) - EN ESPAÑOL
-- ============================================================================

-- Roles de usuario
CREATE TYPE rol_usuario AS ENUM ('administrador', 'operador', 'consultor');

-- Tipos de documento
CREATE TYPE tipo_documento AS ENUM ('DNI', 'RUC', 'CE', 'PASAPORTE');

-- Estados de cerda
CREATE TYPE estado_cerda AS ENUM (
    'activa',      -- Disponible para reproducción
    'gestante',    -- Preñada
    'lactante',    -- Con crías
    'descanso',    -- En descanso post-parto
    'retirada',    -- Retirada de reproducción
    'vendida',     -- Vendida
    'muerta'       -- Muerta
);

-- Estados de padrillo
CREATE TYPE estado_padrillo AS ENUM (
    'activo',      -- Activo para reproducción
    'descanso',    -- En descanso
    'retirado',    -- Retirado
    'vendido',     -- Vendido
    'muerto'       -- Muerto
);

-- Estados de cochinito
CREATE TYPE estado_cochinito AS ENUM (
    'lactando',    -- Lactando (0-21 días)
    'destetado',   -- Destetado (21-60 días)
    'crecimiento', -- Crecimiento (60-90 días)
    'engorde',     -- Engorde (90+ días)
    'vendido',     -- Vendido
    'muerto'       -- Muerto
);

-- Tipo de animal
CREATE TYPE tipo_animal AS ENUM ('cerda', 'padrillo', 'cochinito', 'grupo');

-- Tipo de parto
CREATE TYPE tipo_parto AS ENUM ('natural', 'asistido', 'cesarea');

-- Sexo
CREATE TYPE sexo AS ENUM ('macho', 'hembra', 'desconocido');

-- Categoría de alimento
CREATE TYPE categoria_alimento AS ENUM (
    'inicio',      -- Inicio (0-30 días)
    'crecimiento', -- Crecimiento (31-90 días)
    'engorde',     -- Engorde (90+ días)
    'gestacion',   -- Gestación
    'lactancia'    -- Lactancia
);

-- Categoría de medicamento
CREATE TYPE categoria_medicamento AS ENUM (
    'vacuna',         -- Vacuna
    'vitamina',       -- Vitamina
    'antibiotico',    -- Antibiótico
    'antiparasitario',-- Antiparasitario
    'hormona',        -- Hormona
    'anestesico',     -- Anestésico
    'otro'            -- Otro
);

-- Vía de administración
CREATE TYPE via_administracion AS ENUM (
    'oral',              -- Oral
    'inyectable_im',     -- Intramuscular
    'inyectable_sc',     -- Subcutánea
    'inyectable_iv',     -- Intravenosa
    'topica',            -- Tópica
    'intranasal'         -- Intranasal
);

-- Tipo de medición de peso
CREATE TYPE tipo_medicion AS ENUM (
    'nacimiento',  -- Al nacer
    'destete',     -- Al destete
    'rutinario',   -- Rutinario
    'preventa',    -- Preventa
    'otro'         -- Otro
);

-- Frecuencia de alimentación
CREATE TYPE frecuencia_alimentacion AS ENUM (
    'una_vez_dia',
    'dos_veces_dia',
    'tres_veces_dia',
    'libre_acceso'  -- A voluntad
);

-- Tipo de evento de calendario
CREATE TYPE tipo_evento AS ENUM (
    'vacunacion',
    'desparasitacion',
    'pesaje',
    'parto',
    'destete',
    'monta',
    'revision',
    'medicacion',
    'venta',
    'personalizado'
);

-- Estado de evento
CREATE TYPE estado_evento AS ENUM (
    'pendiente',
    'completado',
    'cancelado',
    'atrasado'
);

-- Prioridad de evento
CREATE TYPE prioridad_evento AS ENUM ('baja', 'media', 'alta', 'urgente');

-- Acción de auditoría
CREATE TYPE accion_auditoria AS ENUM (
    'CREAR',
    'ACTUALIZAR',
    'ELIMINAR',
    'INICIAR_SESION',
    'CERRAR_SESION',
    'EXPORTAR',
    'IMPORTAR'
);

-- Tipo de dato de configuración
CREATE TYPE tipo_dato_config AS ENUM (
    'texto',
    'entero',
    'decimal',
    'booleano',
    'json',
    'fecha'
);

-- Categoría de configuración
CREATE TYPE categoria_config AS ENUM (
    'reproductiva',
    'crecimiento',
    'sanitaria',
    'alimentacion',
    'general',
    'notificaciones'
);

-- ============================================================================
-- TABLA:  usuario (Usuarios del Sistema)
-- ============================================================================

CREATE TABLE usuario (
    id SERIAL PRIMARY KEY,
    nombre_usuario VARCHAR(150) UNIQUE NOT NULL,
    correo VARCHAR(254) UNIQUE NOT NULL,
    contrasena_hash VARCHAR(255) NOT NULL,
    nombre VARCHAR(100),
    apellido VARCHAR(100),
    telefono VARCHAR(20),
    rol rol_usuario NOT NULL DEFAULT 'operador',
    activo BOOLEAN DEFAULT TRUE,
    ultimo_acceso TIMESTAMP,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_modificacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Restricciones
    CONSTRAINT chk_usuario_correo CHECK (correo ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$'),
    CONSTRAINT chk_usuario_nombre_usuario CHECK (LENGTH(nombre_usuario) >= 3)
);

-- Índices
CREATE INDEX idx_usuario_rol ON usuario(rol);
CREATE INDEX idx_usuario_activo ON usuario(activo);
CREATE INDEX idx_usuario_correo ON usuario(correo);

-- Comentarios
COMMENT ON TABLE usuario IS 'Usuarios del sistema con roles y permisos';
COMMENT ON COLUMN usuario.rol IS 'administrador:  acceso total | operador: operaciones diarias | consultor: solo lectura';
COMMENT ON COLUMN usuario.contrasena_hash IS 'Contraseña encriptada con bcrypt';

-- ============================================================================
-- TABLA: dueno (Dueños de Animales)
-- ============================================================================

CREATE TABLE dueno (
    id SERIAL PRIMARY KEY,
    nombre_completo VARCHAR(200) NOT NULL,
    tipo_documento tipo_documento DEFAULT 'DNI',
    numero_documento VARCHAR(20) UNIQUE NOT NULL,
    telefono VARCHAR(20),
    correo VARCHAR(254),
    direccion TEXT,
    ciudad VARCHAR(100),
    observaciones TEXT,
    activo BOOLEAN DEFAULT TRUE,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_modificacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    creado_por_id INTEGER REFERENCES usuario(id) ON DELETE SET NULL,
    
    -- Restricciones
    CONSTRAINT chk_dueno_documento CHECK (LENGTH(numero_documento) >= 8),
    CONSTRAINT chk_dueno_correo CHECK (correo IS NULL OR correo ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$')
);

-- Índices
CREATE UNIQUE INDEX idx_dueno_documento ON dueno(numero_documento);
CREATE INDEX idx_dueno_nombre ON dueno(nombre_completo);
CREATE INDEX idx_dueno_activo ON dueno(activo);
CREATE INDEX idx_dueno_creado_por ON dueno(creado_por_id);

-- Búsqueda de texto completo
CREATE INDEX idx_dueno_nombre_fts ON dueno USING gin(to_tsvector('spanish', nombre_completo));

COMMENT ON TABLE dueno IS 'Dueños/propietarios de animales.  Un animal puede tener de 1 a 3 dueños';

-- ============================================================================
-- TABLA: cerda (Cerdas/Madres Reproductoras)
-- ============================================================================

CREATE TABLE cerda (
    id SERIAL PRIMARY KEY,
    arete VARCHAR(50) UNIQUE NOT NULL,
    codigo_interno VARCHAR(50),
    nombre VARCHAR(100),
    fecha_nacimiento DATE NOT NULL,
    raza VARCHAR(100),
    procedencia VARCHAR(200),
    fecha_adquisicion DATE,
    peso_adquisicion DECIMAL(6,2),
    peso_actual DECIMAL(6,2),
    estado estado_cerda NOT NULL DEFAULT 'activa',
    
    -- Información reproductiva
    numero_partos INTEGER DEFAULT 0,
    fecha_ultimo_parto DATE,
    fecha_ultima_monta DATE,
    fecha_parto_esperado DATE,
    
    -- Genética
    linea_genetica VARCHAR(100),
    arete_madre VARCHAR(50),
    arete_padre VARCHAR(50),
    
    -- Observaciones
    observaciones TEXT,
    
    -- Control
    activo BOOLEAN DEFAULT TRUE,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_modificacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    creado_por_id INTEGER REFERENCES usuario(id) ON DELETE SET NULL,
    
    -- Restricciones
    CONSTRAINT chk_cerda_fecha_nacimiento CHECK (fecha_nacimiento <= CURRENT_DATE),
    CONSTRAINT chk_cerda_fecha_adquisicion CHECK (fecha_adquisicion IS NULL OR fecha_adquisicion >= fecha_nacimiento),
    CONSTRAINT chk_cerda_pesos CHECK (
        (peso_adquisicion IS NULL OR peso_adquisicion > 0) AND
        (peso_actual IS NULL OR peso_actual > 0)
    ),
    CONSTRAINT chk_cerda_numero_partos CHECK (numero_partos >= 0),
    CONSTRAINT chk_cerda_parto_esperado CHECK (
        fecha_parto_esperado IS NULL OR 
        (fecha_ultima_monta IS NOT NULL AND fecha_parto_esperado = (fecha_ultima_monta + INTERVAL '114 days')::DATE)
    )
);

-- Índices
CREATE UNIQUE INDEX idx_cerda_arete ON cerda(arete);
CREATE INDEX idx_cerda_estado ON cerda(estado) WHERE activo = TRUE;
CREATE INDEX idx_cerda_raza ON cerda(raza);
CREATE INDEX idx_cerda_fecha_nacimiento ON cerda(fecha_nacimiento);
CREATE INDEX idx_cerda_ultimo_parto ON cerda(fecha_ultimo_parto DESC);
CREATE INDEX idx_cerda_parto_esperado ON cerda(fecha_parto_esperado) WHERE fecha_parto_esperado IS NOT NULL;
CREATE INDEX idx_cerda_activo ON cerda(activo);
CREATE INDEX idx_cerda_creado_por ON cerda(creado_por_id);

-- Búsqueda de texto completo
CREATE INDEX idx_cerda_observaciones_fts ON cerda USING gin(to_tsvector('spanish', COALESCE(observaciones, '')));

COMMENT ON TABLE cerda IS 'Cerdas reproductoras con control de pariciones';
COMMENT ON COLUMN cerda. numero_partos IS 'Índice de parición - se incrementa automáticamente con cada parto';
COMMENT ON COLUMN cerda.fecha_parto_esperado IS 'Calculado automáticamente:  fecha_ultima_monta + 114 días';
COMMENT ON COLUMN cerda. arete IS 'Número de identificación visual del animal';

-- ============================================================================
-- TABLA: padrillo (Padrillos/Verracos)
-- ============================================================================

CREATE TABLE padrillo (
    id SERIAL PRIMARY KEY,
    arete VARCHAR(50) UNIQUE NOT NULL,
    codigo_interno VARCHAR(50),
    nombre VARCHAR(100),
    fecha_nacimiento DATE NOT NULL,
    raza VARCHAR(100),
    procedencia VARCHAR(200),
    fecha_adquisicion DATE,
    peso_adquisicion DECIMAL(6,2),
    peso_actual DECIMAL(6,2),
    estado estado_padrillo NOT NULL DEFAULT 'activo',
    
    -- Información reproductiva
    total_montas INTEGER DEFAULT 0,
    fecha_ultima_monta DATE,
    tasa_fertilidad DECIMAL(5,2), -- Porcentaje de éxito
    
    -- Genética
    linea_genetica VARCHAR(100),
    numero_pedigree VARCHAR(100),
    arete_madre VARCHAR(50),
    arete_padre VARCHAR(50),
    
    -- Observaciones
    observaciones TEXT,
    
    -- Control
    activo BOOLEAN DEFAULT TRUE,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_modificacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    creado_por_id INTEGER REFERENCES usuario(id) ON DELETE SET NULL,
    
    -- Restricciones
    CONSTRAINT chk_padrillo_fecha_nacimiento CHECK (fecha_nacimiento <= CURRENT_DATE),
    CONSTRAINT chk_padrillo_fecha_adquisicion CHECK (fecha_adquisicion IS NULL OR fecha_adquisicion >= fecha_nacimiento),
    CONSTRAINT chk_padrillo_pesos CHECK (
        (peso_adquisicion IS NULL OR peso_adquisicion > 0) AND
        (peso_actual IS NULL OR peso_actual > 0)
    ),
    CONSTRAINT chk_padrillo_total_montas CHECK (total_montas >= 0),
    CONSTRAINT chk_padrillo_tasa_fertilidad CHECK (tasa_fertilidad IS NULL OR tasa_fertilidad BETWEEN 0 AND 100)
);

-- Índices
CREATE UNIQUE INDEX idx_padrillo_arete ON padrillo(arete);
CREATE INDEX idx_padrillo_estado ON padrillo(estado) WHERE activo = TRUE;
CREATE INDEX idx_padrillo_raza ON padrillo(raza);
CREATE INDEX idx_padrillo_fecha_nacimiento ON padrillo(fecha_nacimiento);
CREATE INDEX idx_padrillo_ultima_monta ON padrillo(fecha_ultima_monta DESC);
CREATE INDEX idx_padrillo_activo ON padrillo(activo);
CREATE INDEX idx_padrillo_creado_por ON padrillo(creado_por_id);

COMMENT ON TABLE padrillo IS 'Padrillos/verracos para reproducción';
COMMENT ON COLUMN padrillo.tasa_fertilidad IS 'Porcentaje de éxito de montas (partos exitosos / montas realizadas * 100)';

-- ============================================================================
-- TABLA: paricion (Pariciones/Partos)
-- ============================================================================

CREATE TABLE paricion (
    id SERIAL PRIMARY KEY,
    cerda_id INTEGER NOT NULL REFERENCES cerda(id) ON DELETE CASCADE,
    padrillo_id INTEGER REFERENCES padrillo(id) ON DELETE SET NULL,
    numero_parto INTEGER NOT NULL, -- Número de parto de esta cerda
    fecha_parto DATE NOT NULL,
    fecha_monta DATE,
    dias_gestacion INTEGER,
    
    -- Resultados del parto
    lechones_vivos INTEGER NOT NULL DEFAULT 0,
    lechones_muertos INTEGER DEFAULT 0,
    lechones_momificados INTEGER DEFAULT 0,
    total_nacidos INTEGER GENERATED ALWAYS AS (lechones_vivos + lechones_muertos + lechones_momificados) STORED,
    
    -- Información adicional
    peso_promedio_nacimiento DECIMAL(5,2),
    tipo_parto tipo_parto DEFAULT 'natural',
    
    -- Lactancia
    dias_lactancia INTEGER,
    fecha_destete DATE,
    lechones_destetados INTEGER,
    
    -- Observaciones
    observaciones TEXT,
    
    -- Control
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_modificacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    creado_por_id INTEGER REFERENCES usuario(id) ON DELETE SET NULL,
    
    -- Restricciones
    CONSTRAINT chk_paricion_fecha CHECK (fecha_parto <= CURRENT_DATE),
    CONSTRAINT chk_paricion_fecha_monta CHECK (
        fecha_monta IS NULL OR 
        fecha_monta < fecha_parto
    ),
    CONSTRAINT chk_paricion_gestacion CHECK (
        dias_gestacion IS NULL OR 
        dias_gestacion BETWEEN 110 AND 120
    ),
    CONSTRAINT chk_paricion_lechones CHECK (
        lechones_vivos >= 0 AND 
        lechones_muertos >= 0 AND 
        lechones_momificados >= 0
    ),
    CONSTRAINT chk_paricion_peso_promedio CHECK (
        peso_promedio_nacimiento IS NULL OR 
        peso_promedio_nacimiento BETWEEN 0.5 AND 3.0
    ),
    CONSTRAINT chk_paricion_destete CHECK (
        fecha_destete IS NULL OR 
        fecha_destete > fecha_parto
    ),
    CONSTRAINT chk_paricion_dias_lactancia CHECK (
        dias_lactancia IS NULL OR 
        dias_lactancia BETWEEN 14 AND 35
    ),
    CONSTRAINT uq_paricion_cerda_numero UNIQUE(cerda_id, numero_parto)
);

-- Índices
CREATE INDEX idx_paricion_cerda ON paricion(cerda_id, fecha_parto DESC);
CREATE INDEX idx_paricion_padrillo ON paricion(padrillo_id);
CREATE INDEX idx_paricion_fecha ON paricion(fecha_parto DESC);
CREATE INDEX idx_paricion_destete ON paricion(fecha_destete) WHERE fecha_destete IS NOT NULL;
CREATE INDEX idx_paricion_creado_por ON paricion(creado_por_id);

COMMENT ON TABLE paricion IS 'Registro de partos.  Al crear un registro se generan automáticamente los cochinitos';
COMMENT ON COLUMN paricion.numero_parto IS 'Número correlativo de parto por cerda (1, 2, 3...)';
COMMENT ON COLUMN paricion.dias_gestacion IS 'Duración de gestación (normal: 114 ± 3 días)';
COMMENT ON COLUMN paricion.lechones_vivos IS 'Número de lechones nacidos vivos';

-- ============================================================================
-- TABLA: cochinito (Cochinitos/Lechones)
-- ============================================================================

CREATE TABLE cochinito (
    id SERIAL PRIMARY KEY,
    arete VARCHAR(50) UNIQUE,
    codigo_interno VARCHAR(50),
    
    -- Genealogía
    paricion_id INTEGER NOT NULL REFERENCES paricion(id) ON DELETE CASCADE,
    cerda_id INTEGER NOT NULL REFERENCES cerda(id) ON DELETE CASCADE, -- Denormalizado para consultas rápidas
    padrillo_id INTEGER REFERENCES padrillo(id) ON DELETE SET NULL,
    
    -- Información básica
    fecha_nacimiento DATE NOT NULL,
    peso_nacimiento DECIMAL(5,2),
    peso_actual DECIMAL(6,2),
    sexo sexo DEFAULT 'desconocido',
    estado estado_cochinito NOT NULL DEFAULT 'lactando',
    
    -- Destete
    fecha_destete DATE,
    peso_destete DECIMAL(5,2),
    
    -- Venta
    fecha_venta DATE,
    peso_venta DECIMAL(6,2),
    precio_venta DECIMAL(10,2),
    nombre_comprador VARCHAR(200),
    
    -- Muerte
    fecha_muerte DATE,
    causa_muerte TEXT,
    edad_muerte_dias INTEGER,
    
    -- Observaciones
    observaciones TEXT,
    
    -- Control
    activo BOOLEAN DEFAULT TRUE,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_modificacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    creado_por_id INTEGER REFERENCES usuario(id) ON DELETE SET NULL,
    
    -- Restricciones
    CONSTRAINT chk_cochinito_fecha_nacimiento CHECK (fecha_nacimiento <= CURRENT_DATE),
    CONSTRAINT chk_cochinito_pesos CHECK (
        (peso_nacimiento IS NULL OR peso_nacimiento > 0) AND
        (peso_actual IS NULL OR peso_actual > 0) AND
        (peso_destete IS NULL OR peso_destete > 0) AND
        (peso_venta IS NULL OR peso_venta > 0)
    ),
    CONSTRAINT chk_cochinito_fecha_destete CHECK (
        fecha_destete IS NULL OR 
        fecha_destete > fecha_nacimiento
    ),
    CONSTRAINT chk_cochinito_fecha_venta CHECK (
        fecha_venta IS NULL OR 
        fecha_venta >= fecha_nacimiento
    ),
    CONSTRAINT chk_cochinito_fecha_muerte CHECK (
        fecha_muerte IS NULL OR 
        fecha_muerte >= fecha_nacimiento
    ),
    CONSTRAINT chk_cochinito_precio_venta CHECK (
        precio_venta IS NULL OR 
        precio_venta > 0
    )
);

-- Índices
CREATE UNIQUE INDEX idx_cochinito_arete ON cochinito(arete) WHERE arete IS NOT NULL;
CREATE INDEX idx_cochinito_paricion ON cochinito(paricion_id);
CREATE INDEX idx_cochinito_cerda ON cochinito(cerda_id);
CREATE INDEX idx_cochinito_padrillo ON cochinito(padrillo_id);
CREATE INDEX idx_cochinito_fecha_nacimiento ON cochinito(fecha_nacimiento DESC);
CREATE INDEX idx_cochinito_estado ON cochinito(estado) WHERE activo = TRUE;
CREATE INDEX idx_cochinito_activo ON cochinito(activo);
CREATE INDEX idx_cochinito_fecha_destete ON cochinito(fecha_destete) WHERE fecha_destete IS NOT NULL;
CREATE INDEX idx_cochinito_fecha_venta ON cochinito(fecha_venta) WHERE fecha_venta IS NOT NULL;
CREATE INDEX idx_cochinito_creado_por ON cochinito(creado_por_id);

-- Índices compuestos para agrupaciones
CREATE INDEX idx_cochinito_cerda_nacimiento ON cochinito(cerda_id, fecha_nacimiento DESC);
CREATE INDEX idx_cochinito_nacimiento_estado ON cochinito(fecha_nacimiento, estado);

COMMENT ON TABLE cochinito IS 'Cochinitos/lechones desde nacimiento.  Se crean automáticamente al registrar una parición';
COMMENT ON COLUMN cochinito.cerda_id IS 'Denormalizado desde paricion para consultas rápidas de "cochinitos por madre"';

-- ============================================================================
-- TABLA: propiedad_animal (Propiedad de Animales M: N)
-- ============================================================================

CREATE TABLE propiedad_animal (
    id SERIAL PRIMARY KEY,
    dueno_id INTEGER NOT NULL REFERENCES dueno(id) ON DELETE CASCADE,
    tipo_animal tipo_animal NOT NULL,
    animal_id INTEGER NOT NULL,
    porcentaje_propiedad DECIMAL(5,2) DEFAULT 100.00,
    fecha_inicio DATE NOT NULL DEFAULT CURRENT_DATE,
    fecha_fin DATE,
    activo BOOLEAN DEFAULT TRUE,
    observaciones TEXT,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Restricciones
    CONSTRAINT chk_propiedad_porcentaje CHECK (porcentaje_propiedad BETWEEN 0.01 AND 100.00),
    CONSTRAINT chk_propiedad_fechas CHECK (fecha_fin IS NULL OR fecha_fin >= fecha_inicio),
    CONSTRAINT chk_propiedad_tipo_animal CHECK (tipo_animal IN ('cerda', 'padrillo', 'cochinito')),
    CONSTRAINT uq_propiedad_activa UNIQUE(dueno_id, tipo_animal, animal_id, fecha_inicio)
);

-- Índices
CREATE INDEX idx_propiedad_dueno ON propiedad_animal(dueno_id);
CREATE INDEX idx_propiedad_animal ON propiedad_animal(tipo_animal, animal_id);
CREATE INDEX idx_propiedad_activo ON propiedad_animal(activo);
CREATE INDEX idx_propiedad_compuesto ON propiedad_animal(dueno_id, tipo_animal, animal_id, activo);

COMMENT ON TABLE propiedad_animal IS 'Relación M:N entre dueños y animales.  Permite 1-3 dueños por animal con % de propiedad';
COMMENT ON COLUMN propiedad_animal.porcentaje_propiedad IS 'Porcentaje de propiedad (debe sumar máximo 100% por animal)';

-- ============================================================================
-- TABLA: registro_peso (Registro de Pesajes)
-- ============================================================================

CREATE TABLE registro_peso (
    id SERIAL PRIMARY KEY,
    tipo_animal tipo_animal NOT NULL,
    animal_id INTEGER NOT NULL,
    fecha_pesaje DATE NOT NULL DEFAULT CURRENT_DATE,
    peso DECIMAL(6,2) NOT NULL,
    tipo_medicion tipo_medicion DEFAULT 'rutinario',
    observaciones TEXT,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    creado_por_id INTEGER REFERENCES usuario(id) ON DELETE SET NULL,
    
    -- Restricciones
    CONSTRAINT chk_peso_valor CHECK (peso > 0 AND peso < 500),
    CONSTRAINT chk_peso_fecha CHECK (fecha_pesaje <= CURRENT_DATE),
    CONSTRAINT chk_peso_tipo_animal CHECK (tipo_animal IN ('cerda', 'padrillo', 'cochinito'))
);

-- Índices
CREATE INDEX idx_peso_animal_fecha ON registro_peso(tipo_animal, animal_id, fecha_pesaje DESC);
CREATE INDEX idx_peso_fecha ON registro_peso(fecha_pesaje DESC);
CREATE INDEX idx_peso_tipo ON registro_peso(tipo_medicion);
CREATE INDEX idx_peso_creado_por ON registro_peso(creado_por_id);

COMMENT ON TABLE registro_peso IS 'Historial de pesajes de todos los animales';
COMMENT ON COLUMN registro_peso.peso IS 'Peso en kilogramos';

-- ============================================================================
-- TABLA: tipo_alimento (Catálogo de Alimentos)
-- ============================================================================

CREATE TABLE tipo_alimento (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(200) NOT NULL,
    marca VARCHAR(100),
    categoria categoria_alimento NOT NULL,
    
    -- Información nutricional
    porcentaje_proteina DECIMAL(5,2),
    energia_kcal DECIMAL(8,2),
    porcentaje_fibra DECIMAL(5,2),
    porcentaje_grasa DECIMAL(5,2),
    composicion TEXT,
    
    -- Información comercial
    proveedor VARCHAR(200),
    precio_unitario DECIMAL(10,2),
    unidad_medida VARCHAR(20) DEFAULT 'kg',
    
    -- Control
    observaciones TEXT,
    activo BOOLEAN DEFAULT TRUE,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_modificacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Restricciones
    CONSTRAINT chk_alimento_nutricional CHECK (
        (porcentaje_proteina IS NULL OR porcentaje_proteina BETWEEN 0 AND 100) AND
        (porcentaje_fibra IS NULL OR porcentaje_fibra BETWEEN 0 AND 100) AND
        (porcentaje_grasa IS NULL OR porcentaje_grasa BETWEEN 0 AND 100)
    ),
    CONSTRAINT chk_alimento_precio CHECK (precio_unitario IS NULL OR precio_unitario > 0)
);

-- Índices
CREATE INDEX idx_alimento_categoria ON tipo_alimento(categoria);
CREATE INDEX idx_alimento_activo ON tipo_alimento(activo);
CREATE INDEX idx_alimento_marca ON tipo_alimento(marca);

COMMENT ON TABLE tipo_alimento IS 'Catálogo de alimentos disponibles';

-- ============================================================================
-- TABLA: registro_alimentacion (Registro de Alimentación)
-- ============================================================================

CREATE TABLE registro_alimentacion (
    id SERIAL PRIMARY KEY,
    tipo_animal tipo_animal NOT NULL,
    animal_id INTEGER, -- NULL si es alimentación grupal
    tipo_alimento_id INTEGER NOT NULL REFERENCES tipo_alimento(id) ON DELETE RESTRICT,
    fecha_alimentacion DATE NOT NULL DEFAULT CURRENT_DATE,
    cantidad DECIMAL(8,2) NOT NULL, -- kilogramos
    frecuencia frecuencia_alimentacion DEFAULT 'dos_veces_dia',
    
    -- Si es alimentación grupal
    descripcion_grupo TEXT,
    numero_animales INTEGER,
    
    observaciones TEXT,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    creado_por_id INTEGER REFERENCES usuario(id) ON DELETE SET NULL,
    
    -- Restricciones
    CONSTRAINT chk_alimentacion_cantidad CHECK (cantidad > 0),
    CONSTRAINT chk_alimentacion_fecha CHECK (fecha_alimentacion <= CURRENT_DATE),
    CONSTRAINT chk_alimentacion_grupo CHECK (
        (animal_id IS NOT NULL AND descripcion_grupo IS NULL) OR
        (animal_id IS NULL AND descripcion_grupo IS NOT NULL)
    ),
    CONSTRAINT chk_alimentacion_tipo_animal CHECK (tipo_animal IN ('cerda', 'padrillo', 'cochinito', 'grupo'))
);

-- Índices
CREATE INDEX idx_alimentacion_animal_fecha ON registro_alimentacion(tipo_animal, animal_id, fecha_alimentacion DESC);
CREATE INDEX idx_alimentacion_tipo_alimento ON registro_alimentacion(tipo_alimento_id);
CREATE INDEX idx_alimentacion_fecha ON registro_alimentacion(fecha_alimentacion DESC);
CREATE INDEX idx_alimentacion_creado_por ON registro_alimentacion(creado_por_id);

COMMENT ON TABLE registro_alimentacion IS 'Historial de alimentación individual o grupal';
COMMENT ON COLUMN registro_alimentacion.cantidad IS 'Cantidad en kilogramos';

-- ============================================================================
-- TABLA: tipo_medicamento (Catálogo de Medicamentos)
-- ============================================================================

CREATE TABLE tipo_medicamento (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(200) NOT NULL,
    categoria categoria_medicamento NOT NULL,
    marca VARCHAR(100),
    principio_activo VARCHAR(200),
    
    -- Dosificación
    dosis_recomendada VARCHAR(100),
    via_administracion via_administracion,
    periodo_retiro_dias INTEGER DEFAULT 0,
    
    -- Información comercial
    proveedor VARCHAR(200),
    precio_unitario DECIMAL(10,2),
    requiere_receta BOOLEAN DEFAULT FALSE,
    
    -- Control
    observaciones TEXT,
    activo BOOLEAN DEFAULT TRUE,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_modificacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Restricciones
    CONSTRAINT chk_medicamento_periodo_retiro CHECK (periodo_retiro_dias >= 0),
    CONSTRAINT chk_medicamento_precio CHECK (precio_unitario IS NULL OR precio_unitario > 0)
);

-- Índices
CREATE INDEX idx_medicamento_categoria ON tipo_medicamento(categoria);
CREATE INDEX idx_medicamento_activo ON tipo_medicamento(activo);
CREATE INDEX idx_medicamento_nombre ON tipo_medicamento(nombre);

COMMENT ON TABLE tipo_medicamento IS 'Catálogo de medicamentos, vacunas y vitaminas';
COMMENT ON COLUMN tipo_medicamento.periodo_retiro_dias IS 'Período de retiro antes de venta/consumo (días)';

-- ============================================================================
-- TABLA: registro_sanitario (Registro Sanitario)
-- ============================================================================

CREATE TABLE registro_sanitario (
    id SERIAL PRIMARY KEY,
    tipo_animal tipo_animal NOT NULL,
    animal_id INTEGER NOT NULL,
    tipo_medicamento_id INTEGER NOT NULL REFERENCES tipo_medicamento(id) ON DELETE RESTRICT,
    
    -- Aplicación
    fecha_aplicacion DATE NOT NULL DEFAULT CURRENT_DATE,
    dosis_aplicada VARCHAR(100),
    fecha_proxima_aplicacion DATE,
    
    -- Trazabilidad del producto
    numero_lote VARCHAR(100),
    fecha_vencimiento DATE,
    
    -- Diagnóstico/Razón
    motivo TEXT,
    diagnostico TEXT,
    temperatura DECIMAL(4,1),
    
    -- Responsable
    veterinario VARCHAR(200),
    
    observaciones TEXT,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    creado_por_id INTEGER REFERENCES usuario(id) ON DELETE SET NULL,
    
    -- Restricciones
    CONSTRAINT chk_sanitario_fecha_aplicacion CHECK (fecha_aplicacion <= CURRENT_DATE),
    CONSTRAINT chk_sanitario_fecha_proxima CHECK (
        fecha_proxima_aplicacion IS NULL OR 
        fecha_proxima_aplicacion > fecha_aplicacion
    ),
    CONSTRAINT chk_sanitario_fecha_vencimiento CHECK (
        fecha_vencimiento IS NULL OR 
        fecha_vencimiento >= fecha_aplicacion
    ),
    CONSTRAINT chk_sanitario_temperatura CHECK (
        temperatura IS NULL OR 
        temperatura BETWEEN 35.0 AND 42.0
    ),
    CONSTRAINT chk_sanitario_tipo_animal CHECK (tipo_animal IN ('cerda', 'padrillo', 'cochinito'))
);

-- Índices
CREATE INDEX idx_sanitario_animal_fecha ON registro_sanitario(tipo_animal, animal_id, fecha_aplicacion DESC);
CREATE INDEX idx_sanitario_medicamento ON registro_sanitario(tipo_medicamento_id);
CREATE INDEX idx_sanitario_fecha_aplicacion ON registro_sanitario(fecha_aplicacion DESC);
DROP INDEX IF EXISTS idx_sanitario_proxima_aplicacion;
CREATE INDEX idx_sanitario_proxima_aplicacion
ON registro_sanitario(fecha_proxima_aplicacion)
WHERE fecha_proxima_aplicacion IS NOT NULL;
CREATE INDEX idx_sanitario_creado_por ON registro_sanitario(creado_por_id);

COMMENT ON TABLE registro_sanitario IS 'Historial sanitario completo de todos los animales';
COMMENT ON COLUMN registro_sanitario.temperatura IS 'Temperatura corporal en grados Celsius';

-- ============================================================================
-- TABLA: evento_calendario (Eventos de Calendario)
-- ============================================================================

CREATE TABLE evento_calendario (
    id SERIAL PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    tipo_evento tipo_evento NOT NULL,
    fecha_evento DATE NOT NULL,
    hora_evento TIME,
    
    -- Relación con animal
    tipo_animal tipo_animal,
    animal_id INTEGER,
    
    -- Relación con registro específico
    tipo_registro_relacionado VARCHAR(50),
    id_registro_relacionado INTEGER,
    
    -- Estado y prioridad
    estado estado_evento NOT NULL DEFAULT 'pendiente',
    prioridad prioridad_evento DEFAULT 'media',
    
    -- Descripción y notas
    descripcion TEXT,
    
    -- Recordatorios
    dias_recordatorio_previo INTEGER DEFAULT 3,
    recordatorio_enviado BOOLEAN DEFAULT FALSE,
    
    -- Completitud
    fecha_completado TIMESTAMP,
    completado_por_id INTEGER REFERENCES usuario(id) ON DELETE SET NULL,
    
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    creado_por_id INTEGER REFERENCES usuario(id) ON DELETE SET NULL,
    
    -- Restricciones
    CONSTRAINT chk_evento_dias_recordatorio CHECK (dias_recordatorio_previo >= 0),
    CONSTRAINT chk_evento_completado CHECK (
        (estado = 'completado' AND fecha_completado IS NOT NULL) OR
        (estado != 'completado' AND fecha_completado IS NULL)
    )
);

-- Índices
CREATE INDEX idx_evento_fecha_estado ON evento_calendario(fecha_evento, estado);
CREATE INDEX idx_evento_animal ON evento_calendario(tipo_animal, animal_id);
CREATE INDEX idx_evento_estado ON evento_calendario(estado);
CREATE INDEX idx_evento_tipo ON evento_calendario(tipo_evento);
CREATE INDEX idx_evento_prioridad ON evento_calendario(prioridad);
CREATE INDEX idx_evento_creado_por ON evento_calendario(creado_por_id);
CREATE INDEX idx_evento_completado_por ON evento_calendario(completado_por_id);

-- Índice para eventos pendientes próximos
DROP INDEX IF EXISTS idx_evento_proximos;
CREATE INDEX idx_evento_proximos
ON evento_calendario(fecha_evento)
WHERE estado = 'pendiente';

COMMENT ON TABLE evento_calendario IS 'Calendario de eventos y recordatorios';

-- ============================================================================
-- TABLA: configuracion_sistema (Configuración del Sistema)
-- ============================================================================

CREATE TABLE configuracion_sistema (
    id SERIAL PRIMARY KEY,
    clave VARCHAR(100) UNIQUE NOT NULL,
    valor TEXT NOT NULL,
    tipo_dato tipo_dato_config NOT NULL DEFAULT 'texto',
    categoria categoria_config NOT NULL DEFAULT 'general',
    descripcion TEXT,
    editable BOOLEAN DEFAULT TRUE,
    fecha_modificacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    modificado_por_id INTEGER REFERENCES usuario(id) ON DELETE SET NULL,
    
    -- Restricciones
    CONSTRAINT chk_config_clave_formato CHECK (clave ~ '^[a-z][a-z0-9_]*$')
);

-- Índices
CREATE UNIQUE INDEX idx_config_clave ON configuracion_sistema(clave);
CREATE INDEX idx_config_categoria ON configuracion_sistema(categoria);

COMMENT ON TABLE configuracion_sistema IS 'Parámetros configurables del sistema';
COMMENT ON COLUMN configuracion_sistema.clave IS 'Clave única en formato snake_case';

-- ============================================================================
-- TABLA: auditoria (Registro de Auditoría)
-- ============================================================================

CREATE TABLE auditoria (
    id BIGSERIAL PRIMARY KEY,
    usuario_id INTEGER REFERENCES usuario(id) ON DELETE SET NULL,
    accion accion_auditoria NOT NULL,
    nombre_tabla VARCHAR(100) NOT NULL,
    registro_id INTEGER,
    valores_anteriores JSONB,
    valores_nuevos JSONB,
    direccion_ip VARCHAR(45),
    agente_usuario TEXT,
    fecha_hora TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices
CREATE INDEX idx_auditoria_usuario_fecha ON auditoria(usuario_id, fecha_hora DESC);
CREATE INDEX idx_auditoria_tabla_registro ON auditoria(nombre_tabla, registro_id);
CREATE INDEX idx_auditoria_fecha ON auditoria(fecha_hora DESC);
CREATE INDEX idx_auditoria_accion ON auditoria(accion);

COMMENT ON TABLE auditoria IS 'Trazabilidad completa de todas las operaciones del sistema';

-- ============================================================================
-- FUNCIONES AUXILIARES
-- ============================================================================

-- Calcular edad en días
CREATE OR REPLACE FUNCTION fn_calcular_edad_dias(fecha_nacimiento DATE)
RETURNS INTEGER AS $$
BEGIN
    RETURN CURRENT_DATE - fecha_nacimiento;
END;
$$ LANGUAGE plpgsql STABLE;

COMMENT ON FUNCTION fn_calcular_edad_dias IS 'Calcula edad en días desde fecha de nacimiento';

-- Calcular fecha esperada de parto
CREATE OR REPLACE FUNCTION fn_calcular_fecha_parto_esperada(fecha_monta DATE)
RETURNS DATE AS $$
BEGIN
    RETURN (fecha_monta + INTERVAL '114 days')::DATE;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

COMMENT ON FUNCTION fn_calcular_fecha_parto_esperada IS 'Calcula fecha esperada de parto (114 días desde monta)';

-- ============================================================================
-- TRIGGERS Y FUNCIONES
-- ============================================================================

-- ============================================================================
-- TRIGGER:  Actualizar fecha_modificacion automáticamente
-- ============================================================================

CREATE OR REPLACE FUNCTION fn_actualizar_fecha_modificacion()
RETURNS TRIGGER AS $$
BEGIN
    NEW.fecha_modificacion = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_actualizar_fecha_modificacion_usuario
    BEFORE UPDATE ON usuario
    FOR EACH ROW
    EXECUTE FUNCTION fn_actualizar_fecha_modificacion();

CREATE TRIGGER trg_actualizar_fecha_modificacion_dueno
    BEFORE UPDATE ON dueno
    FOR EACH ROW
    EXECUTE FUNCTION fn_actualizar_fecha_modificacion();

CREATE TRIGGER trg_actualizar_fecha_modificacion_cerda
    BEFORE UPDATE ON cerda
    FOR EACH ROW
    EXECUTE FUNCTION fn_actualizar_fecha_modificacion();

CREATE TRIGGER trg_actualizar_fecha_modificacion_padrillo
    BEFORE UPDATE ON padrillo
    FOR EACH ROW
    EXECUTE FUNCTION fn_actualizar_fecha_modificacion();

CREATE TRIGGER trg_actualizar_fecha_modificacion_cochinito
    BEFORE UPDATE ON cochinito
    FOR EACH ROW
    EXECUTE FUNCTION fn_actualizar_fecha_modificacion();

CREATE TRIGGER trg_actualizar_fecha_modificacion_tipo_alimento
    BEFORE UPDATE ON tipo_alimento
    FOR EACH ROW
    EXECUTE FUNCTION fn_actualizar_fecha_modificacion();

CREATE TRIGGER trg_actualizar_fecha_modificacion_tipo_medicamento
    BEFORE UPDATE ON tipo_medicamento
    FOR EACH ROW
    EXECUTE FUNCTION fn_actualizar_fecha_modificacion();

CREATE TRIGGER trg_actualizar_fecha_modificacion_config
    BEFORE UPDATE ON configuracion_sistema
    FOR EACH ROW
    EXECUTE FUNCTION fn_actualizar_fecha_modificacion();

-- ============================================================================
-- TRIGGER: Actualizar información de cerda al registrar parición
-- ============================================================================

CREATE OR REPLACE FUNCTION fn_actualizar_cerda_en_paricion()
RETURNS TRIGGER AS $$
BEGIN
    -- Solo ejecutar en INSERT
    IF TG_OP = 'INSERT' THEN
        UPDATE cerda
        SET 
            numero_partos = numero_partos + 1,
            fecha_ultimo_parto = NEW.fecha_parto,
            estado = 'lactante',
            fecha_modificacion = CURRENT_TIMESTAMP
        WHERE id = NEW.cerda_id;
        
        -- Actualizar contador de montas del padrillo
        IF NEW.padrillo_id IS NOT NULL THEN
            UPDATE padrillo
            SET 
                total_montas = total_montas + 1,
                fecha_ultima_monta = NEW.fecha_monta,
                fecha_modificacion = CURRENT_TIMESTAMP
            WHERE id = NEW.padrillo_id;
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_actualizar_cerda_en_paricion
    AFTER INSERT ON paricion
    FOR EACH ROW
    EXECUTE FUNCTION fn_actualizar_cerda_en_paricion();

COMMENT ON FUNCTION fn_actualizar_cerda_en_paricion IS 'Actualiza índice de parición y estado de la cerda al registrar un parto';

-- ============================================================================
-- TRIGGER: Crear cochinitos automáticamente al registrar parición
-- ============================================================================

CREATE OR REPLACE FUNCTION fn_crear_cochinitos_en_paricion()
RETURNS TRIGGER AS $$
DECLARE
    i INTEGER;
BEGIN
    -- Solo ejecutar en INSERT
    IF TG_OP = 'INSERT' AND NEW.lechones_vivos > 0 THEN
        -- Crear un registro por cada cochinito vivo
        FOR i IN 1..NEW.lechones_vivos LOOP
            INSERT INTO cochinito (
                paricion_id,
                cerda_id,
                padrillo_id,
                fecha_nacimiento,
                peso_nacimiento,
                estado,
                creado_por_id
            ) VALUES (
                NEW.id,
                NEW.cerda_id,
                NEW.padrillo_id,
                NEW.fecha_parto,
                NEW.peso_promedio_nacimiento,
                'lactando',
                NEW.creado_por_id
            );
        END LOOP;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_crear_cochinitos_en_paricion
    AFTER INSERT ON paricion
    FOR EACH ROW
    EXECUTE FUNCTION fn_crear_cochinitos_en_paricion();

COMMENT ON FUNCTION fn_crear_cochinitos_en_paricion IS 'Crea registros de cochinitos automáticamente al registrar un parto';

-- ============================================================================
-- TRIGGER: Actualizar peso actual del animal al registrar pesaje
-- ============================================================================

CREATE OR REPLACE FUNCTION fn_actualizar_peso_animal()
RETURNS TRIGGER AS $$
BEGIN
    -- Actualizar peso según tipo de animal
    IF NEW.tipo_animal = 'cerda' THEN
        UPDATE cerda 
        SET peso_actual = NEW.peso, fecha_modificacion = CURRENT_TIMESTAMP
        WHERE id = NEW.animal_id;
        
    ELSIF NEW.tipo_animal = 'padrillo' THEN
        UPDATE padrillo 
        SET peso_actual = NEW.peso, fecha_modificacion = CURRENT_TIMESTAMP
        WHERE id = NEW.animal_id;
        
    ELSIF NEW.tipo_animal = 'cochinito' THEN
        UPDATE cochinito 
        SET peso_actual = NEW.peso, fecha_modificacion = CURRENT_TIMESTAMP
        WHERE id = NEW.animal_id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_actualizar_peso_animal
    AFTER INSERT ON registro_peso
    FOR EACH ROW
    EXECUTE FUNCTION fn_actualizar_peso_animal();

COMMENT ON FUNCTION fn_actualizar_peso_animal IS 'Actualiza el peso actual del animal al registrar un nuevo pesaje';

-- ============================================================================
-- TRIGGER: Validar porcentaje de propiedad
-- ============================================================================

CREATE OR REPLACE FUNCTION fn_validar_porcentaje_propiedad()
RETURNS TRIGGER AS $$
DECLARE
    porcentaje_total DECIMAL(5,2);
BEGIN
    -- Calcular total de propiedad activa para este animal
    SELECT COALESCE(SUM(porcentaje_propiedad), 0)
    INTO porcentaje_total
    FROM propiedad_animal
    WHERE tipo_animal = NEW.tipo_animal
      AND animal_id = NEW.animal_id
      AND activo = TRUE
      AND id != COALESCE(NEW.id, -1); -- Excluir el registro actual si es UPDATE
    
    -- Validar que no exceda 100%
    IF (porcentaje_total + NEW.porcentaje_propiedad) > 100 THEN
        RAISE EXCEPTION
            'El porcentaje total de propiedad no puede exceder 100. Actual: %, intentando agregar: %',
            porcentaje_total,
            NEW.porcentaje_propiedad;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_validar_porcentaje_propiedad
    BEFORE INSERT OR UPDATE ON propiedad_animal
    FOR EACH ROW
    EXECUTE FUNCTION fn_validar_porcentaje_propiedad();

COMMENT ON FUNCTION fn_validar_porcentaje_propiedad IS 'Valida que la suma de porcentajes de propiedad no exceda 100%';

-- ============================================================================
-- TRIGGER: Auditoría automática
-- ============================================================================

CREATE OR REPLACE FUNCTION fn_auditoria()
RETURNS TRIGGER AS $$
DECLARE
    v_usuario_id INTEGER;
    v_accion accion_auditoria;
BEGIN
    -- Obtener usuario_id del contexto (configurado por la aplicación)
    v_usuario_id := NULLIF(current_setting('app.usuario_actual_id', TRUE), '')::INTEGER;
    
    -- Determinar acción
    IF TG_OP = 'INSERT' THEN
        v_accion := 'CREAR';
    ELSIF TG_OP = 'UPDATE' THEN
        v_accion := 'ACTUALIZAR';
    ELSIF TG_OP = 'DELETE' THEN
        v_accion := 'ELIMINAR';
    END IF;
    
    -- Insertar en auditoria
    INSERT INTO auditoria (
        usuario_id,
        accion,
        nombre_tabla,
        registro_id,
        valores_anteriores,
        valores_nuevos
    ) VALUES (
        v_usuario_id,
        v_accion,
        TG_TABLE_NAME,
        CASE 
            WHEN TG_OP = 'DELETE' THEN (OLD.id)
            ELSE (NEW.id)
        END,
        CASE WHEN TG_OP IN ('UPDATE', 'DELETE') THEN row_to_json(OLD) ELSE NULL END,
        CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN row_to_json(NEW) ELSE NULL END
    );
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Aplicar trigger de auditoría a tablas principales
CREATE TRIGGER trg_auditoria_cerda
    AFTER INSERT OR UPDATE OR DELETE ON cerda
    FOR EACH ROW
    EXECUTE FUNCTION fn_auditoria();

CREATE TRIGGER trg_auditoria_padrillo
    AFTER INSERT OR UPDATE OR DELETE ON padrillo
    FOR EACH ROW
    EXECUTE FUNCTION fn_auditoria();

CREATE TRIGGER trg_auditoria_cochinito
    AFTER INSERT OR UPDATE OR DELETE ON cochinito
    FOR EACH ROW
    EXECUTE FUNCTION fn_auditoria();

CREATE TRIGGER trg_auditoria_dueno
    AFTER INSERT OR UPDATE OR DELETE ON dueno
    FOR EACH ROW
    EXECUTE FUNCTION fn_auditoria();

CREATE TRIGGER trg_auditoria_paricion
    AFTER INSERT OR UPDATE OR DELETE ON paricion
    FOR EACH ROW
    EXECUTE FUNCTION fn_auditoria();

COMMENT ON FUNCTION fn_auditoria IS 'Registra automáticamente todos los cambios en la tabla auditoria';

-- ============================================================================
-- TRIGGER: Actualizar estado de eventos atrasados
-- ============================================================================

CREATE OR REPLACE FUNCTION fn_actualizar_estado_eventos()
RETURNS TRIGGER AS $$
BEGIN
    -- Si la fecha del evento ya pasó y sigue pendiente, marcarlo como atrasado
    IF NEW.fecha_evento < CURRENT_DATE AND NEW.estado = 'pendiente' THEN
        NEW.estado := 'atrasado';
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_actualizar_estado_evento
    BEFORE INSERT OR UPDATE ON evento_calendario
    FOR EACH ROW
    EXECUTE FUNCTION fn_actualizar_estado_eventos();

-- ============================================================================
-- VISTAS (VIEWS)
-- ============================================================================

-- ============================================================================
-- VISTA: Resumen de cerdas con información calculada
-- ============================================================================

CREATE OR REPLACE VIEW vw_resumen_cerdas AS
SELECT 
    c.id,
    c.arete,
    c.nombre,
    c.raza,
    c.fecha_nacimiento,
    fn_calcular_edad_dias(c.fecha_nacimiento) AS edad_dias,
    FLOOR(fn_calcular_edad_dias(c.fecha_nacimiento) / 30) AS edad_meses,
    c.peso_actual,
    c.estado,
    c.numero_partos,
    c.fecha_ultimo_parto,
    c.fecha_parto_esperado,
    
    -- Estadísticas de pariciones
    COALESCE(p.total_lechones_vivos, 0) AS total_lechones_nacidos,
    CASE 
        WHEN c.numero_partos > 0 
        THEN ROUND(COALESCE(p.total_lechones_vivos, 0)::NUMERIC / c.numero_partos, 2)
        ELSE 0 
    END AS promedio_lechones_por_parto,
    
    -- Última parición
    up.lechones_vivos AS lechones_vivos_ultimo_parto,
    up.lechones_muertos AS lechones_muertos_ultimo_parto,
    
    -- Dueños
    COALESCE(d.duenos, '[]'::json) AS duenos,
    
    -- Control
    c.activo,
    c.fecha_creacion
FROM cerda c

-- Total de lechones nacidos
LEFT JOIN (
    SELECT 
        cerda_id,
        SUM(lechones_vivos) AS total_lechones_vivos
    FROM paricion
    GROUP BY cerda_id
) p ON c.id = p.cerda_id

-- Última parición
LEFT JOIN LATERAL (
    SELECT lechones_vivos, lechones_muertos
    FROM paricion
    WHERE cerda_id = c.id
    ORDER BY fecha_parto DESC
    LIMIT 1
) up ON TRUE

-- Dueños (JSON)
LEFT JOIN LATERAL (
    SELECT json_agg(json_build_object(
        'id', d.id,
        'nombre', d.nombre_completo,
        'porcentaje_propiedad', pa.porcentaje_propiedad
    )) AS duenos
    FROM propiedad_animal pa
    JOIN dueno d ON pa.dueno_id = d.id
    WHERE pa.tipo_animal = 'cerda' 
      AND pa.animal_id = c.id 
      AND pa.activo = TRUE
) d ON TRUE;

COMMENT ON VIEW vw_resumen_cerdas IS 'Vista consolidada de cerdas con estadísticas calculadas';

-- ============================================================================
-- VISTA: Resumen de cochinitos con información calculada
-- ============================================================================

CREATE OR REPLACE VIEW vw_resumen_cochinitos AS
SELECT 
    co.id,
    co.arete,
    co.fecha_nacimiento,
    fn_calcular_edad_dias(co.fecha_nacimiento) AS edad_dias,
    FLOOR(fn_calcular_edad_dias(co.fecha_nacimiento) / 7) AS edad_semanas,
    co.peso_nacimiento,
    co.peso_actual,
    
    -- Ganancia de peso
    CASE 
        WHEN co.peso_nacimiento IS NOT NULL AND co.peso_actual IS NOT NULL
        THEN ROUND(co.peso_actual - co.peso_nacimiento, 2)
        ELSE NULL
    END AS ganancia_peso_total,
    
    -- Ganancia diaria promedio
    CASE 
        WHEN co.peso_nacimiento IS NOT NULL 
             AND co.peso_actual IS NOT NULL 
             AND fn_calcular_edad_dias(co.fecha_nacimiento) > 0
        THEN ROUND((co.peso_actual - co.peso_nacimiento) / fn_calcular_edad_dias(co.fecha_nacimiento), 3)
        ELSE NULL
    END AS ganancia_diaria_promedio,
    
    co.sexo,
    co.estado,
    
    -- Información de madre
    c.arete AS arete_madre,
    c.nombre AS nombre_madre,
    c.raza AS raza_madre,
    
    -- Información de padrillo
    p.arete AS arete_padre,
    p.nombre AS nombre_padre,
    
    -- Información de camada
    pa.numero_parto,
    pa.lechones_vivos AS tamano_camada,
    
    -- Destete
    co.fecha_destete,
    co.peso_destete,
    
    -- Venta
    co.fecha_venta,
    co.peso_venta,
    co.precio_venta,
    
    -- Dueños
    COALESCE(d.duenos, '[]'::json) AS duenos,
    
    co.activo
FROM cochinito co
JOIN paricion pa ON co.paricion_id = pa.id
JOIN cerda c ON co.cerda_id = c.id
LEFT JOIN padrillo p ON co.padrillo_id = p.id

-- Dueños (JSON)
LEFT JOIN LATERAL (
    SELECT json_agg(json_build_object(
        'id', d.id,
        'nombre', d.nombre_completo,
        'porcentaje_propiedad', pa.porcentaje_propiedad
    )) AS duenos
    FROM propiedad_animal pa
    JOIN dueno d ON pa.dueno_id = d.id
    WHERE pa.tipo_animal = 'cochinito' 
      AND pa.animal_id = co.id 
      AND pa.activo = TRUE
) d ON TRUE;

COMMENT ON VIEW vw_resumen_cochinitos IS 'Vista consolidada de cochinitos con cálculos de crecimiento';

-- ============================================================================
-- VISTA: Reporte de pariciones
-- ============================================================================

CREATE OR REPLACE VIEW vw_reporte_pariciones AS
SELECT 
    p.id,
    p.numero_parto,
    p.fecha_parto,

    -- Información de cerda
    c.arete AS arete_cerda,
    c.nombre AS nombre_cerda,
    c.raza AS raza_cerda,
    fn_calcular_edad_dias(c.fecha_nacimiento) AS edad_cerda_dias_al_parto,

    -- Información de padrillo
    pa.arete AS arete_padrillo,
    pa.nombre AS nombre_padrillo,
    pa.raza AS raza_padrillo,

    -- Resultados del parto
    p.lechones_vivos,
    p.lechones_muertos,
    p.lechones_momificados,
    p.total_nacidos,
    p.peso_promedio_nacimiento,
    p.tipo_parto,

    -- Gestación
    p.fecha_monta,
    p.dias_gestacion

FROM paricion p
JOIN cerda c ON p.cerda_id = c.id
LEFT JOIN padrillo pa ON p.padrillo_id = pa.id;
 - -   = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = 
 - -   T A B L A :   g e s t a c i o n   ( C o n t r o l   d e   C i c l o s   R e p r o d u c t i v o s ) 
 - -   = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = 
 C R E A T E   T A B L E   I F   N O T   E X I S T S   g e s t a c i o n   ( 
         i d   I N T E G E R   P R I M A R Y   K E Y   A U T O I N C R E M E N T , 
         c e r d a _ i d   I N T E G E R   N O T   N U L L   R E F E R E N C E S   c e r d a ( i d ) , 
         p a d r i l l o _ i d   I N T E G E R   R E F E R E N C E S   p a d r i l l o ( i d ) , 
         f e c h a _ s e r v i c i o   D A T E   N O T   N U L L , 
         h o r a _ s e r v i c i o   T E X T , 
         f e c h a _ p a r t o _ p r o g r a m a d a   D A T E   N O T   N U L L , 
         e s _ p r i m e r _ p a r t o   I N T E G E R   D E F A U L T   0 , 
         p e s o _ a l _ s e r v i c i o   D E C I M A L ( 6 , 2 ) , 
         t i p o _ a l i m e n t o _ s u g e r i d o   T E X T , 
         p o r c i o n _ s u g e r i d a   D E C I M A L ( 4 , 2 ) , 
         e s t a d o   T E X T   D E F A U L T   ' e n _ c u r s o ' , 
         o b s e r v a c i o n e s   T E X T , 
         f e c h a _ c r e a c i o n   T I M E S T A M P   D E F A U L T   C U R R E N T _ T I M E S T A M P , 
         f e c h a _ m o d i f i c a c i o n   T I M E S T A M P   D E F A U L T   C U R R E N T _ T I M E S T A M P 
 ) ;  
 