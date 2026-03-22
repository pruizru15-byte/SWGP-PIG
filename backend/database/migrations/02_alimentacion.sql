-- Migración para el módulo de alimentación

CREATE TABLE IF NOT EXISTS tipo_alimento (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    marca TEXT,
    categoria TEXT NOT NULL CHECK(categoria IN ('inicio', 'crecimiento', 'engorde', 'gestacion', 'lactancia')),
    porcentaje_proteina REAL,
    energia_kcal REAL,
    proveedor TEXT,
    precio_unitario REAL,
    unidad_medida TEXT DEFAULT 'kg',
    activo INTEGER DEFAULT 1,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS registro_alimentacion (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tipo_animal TEXT NOT NULL CHECK(tipo_animal IN ('cerda', 'padrillo', 'cochinito', 'grupo')),
    animal_id INTEGER,
    tipo_alimento_id INTEGER NOT NULL REFERENCES tipo_alimento(id),
    fecha_alimentacion DATE NOT NULL DEFAULT CURRENT_DATE,
    cantidad REAL NOT NULL,
    frecuencia TEXT DEFAULT 'dos_veces_dia',
    descripcion_grupo TEXT,
    numero_animales INTEGER,
    observaciones TEXT,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    creado_por_id INTEGER REFERENCES usuario(id) ON DELETE SET NULL
);
