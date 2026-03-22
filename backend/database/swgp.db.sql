BEGIN TRANSACTION;
CREATE TABLE IF NOT EXISTS auditoria (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER REFERENCES usuario(id) ON DELETE
    SET NULL,
        accion TEXT NOT NULL CHECK(
            accion IN (
                'CREAR',
                'ACTUALIZAR',
                'ELIMINAR',
                'INICIAR_SESION',
                'CERRAR_SESION',
                'EXPORTAR',
                'IMPORTAR'
            )
        ),
        nombre_tabla TEXT NOT NULL,
        registro_id INTEGER,
        valores_anteriores TEXT,
        -- JSON string
        valores_nuevos TEXT,
        -- JSON string
        direccion_ip TEXT,
        fecha_hora DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS cerda (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    arete TEXT UNIQUE NOT NULL,
    codigo_interno TEXT,
    nombre TEXT,
    fecha_nacimiento DATE NOT NULL,
    raza TEXT,
    procedencia TEXT,
    fecha_adquisicion DATE,
    peso_adquisicion REAL,
    peso_actual REAL,
    estado TEXT NOT NULL DEFAULT 'activa' CHECK(
        estado IN (
            'activa',
            'gestante',
            'lactante',
            'descanso',
            'retirada',
            'vendida',
            'muerta'
        )
    ),
    numero_partos INTEGER DEFAULT 0,
    fecha_ultimo_parto DATE,
    fecha_ultima_monta DATE,
    fecha_parto_esperado DATE,
    linea_genetica TEXT,
    arete_madre TEXT,
    arete_padre TEXT,
    observaciones TEXT,
    activo INTEGER DEFAULT 1,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    creado_por_id INTEGER REFERENCES usuario(id) ON DELETE
    SET NULL
);
CREATE TABLE IF NOT EXISTS cochinito (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    arete TEXT UNIQUE,
    codigo_interno TEXT,
    paricion_id INTEGER NOT NULL REFERENCES paricion(id) ON DELETE CASCADE,
    cerda_id INTEGER NOT NULL REFERENCES cerda(id) ON DELETE CASCADE,
    padrillo_id INTEGER REFERENCES padrillo(id) ON DELETE
    SET NULL,
        fecha_nacimiento DATE NOT NULL,
        peso_nacimiento REAL,
        peso_actual REAL,
        sexo TEXT DEFAULT 'desconocido' CHECK(sexo IN ('macho', 'hembra', 'desconocido')),
        estado TEXT NOT NULL DEFAULT 'lactando' CHECK(
            estado IN (
                'lactando',
                'destetado',
                'crecimiento',
                'engorde',
                'vendido',
                'muerto'
            )
        ),
        fecha_destete DATE,
        peso_destete REAL,
        fecha_venta DATE,
        peso_venta REAL,
        precio_venta REAL,
        nombre_comprador TEXT,
        fecha_muerte DATE,
        causa_muerte TEXT,
        observaciones TEXT,
        activo INTEGER DEFAULT 1,
        fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
        fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP,
        creado_por_id INTEGER REFERENCES usuario(id) ON DELETE
    SET NULL
);
CREATE TABLE IF NOT EXISTS dueno (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre_completo TEXT NOT NULL,
    tipo_documento TEXT DEFAULT 'DNI' CHECK(
        tipo_documento IN ('DNI', 'RUC', 'CE', 'PASAPORTE')
    ),
    numero_documento TEXT UNIQUE NOT NULL,
    telefono TEXT,
    correo TEXT,
    direccion TEXT,
    ciudad TEXT,
    observaciones TEXT,
    activo INTEGER DEFAULT 1,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    creado_por_id INTEGER REFERENCES usuario(id) ON DELETE
    SET NULL
);
CREATE TABLE IF NOT EXISTS evento_calendario (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    tipo_evento TEXT NOT NULL CHECK(
        tipo_evento IN (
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
        )
    ),
    fecha_evento DATE NOT NULL,
    hora_evento TIME,
    tipo_animal TEXT CHECK(
        tipo_animal IN ('cerda', 'padrillo', 'cochinito', 'grupo')
    ),
    animal_id INTEGER,
    estado TEXT NOT NULL DEFAULT 'pendiente' CHECK(
        estado IN (
            'pendiente',
            'completado',
            'cancelado',
            'atrasado'
        )
    ),
    prioridad TEXT DEFAULT 'media' CHECK(
        prioridad IN ('baja', 'media', 'alta', 'urgente')
    ),
    descripcion TEXT,
    dias_recordatorio_previo INTEGER DEFAULT 3,
    recordatorio_enviado INTEGER DEFAULT 0,
    fecha_completado DATETIME,
    completado_por_id INTEGER REFERENCES usuario(id) ON DELETE
    SET NULL,
        fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
        creado_por_id INTEGER REFERENCES usuario(id) ON DELETE
    SET NULL
);
CREATE TABLE IF NOT EXISTS padrillo (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    arete TEXT UNIQUE NOT NULL,
    codigo_interno TEXT,
    nombre TEXT,
    fecha_nacimiento DATE NOT NULL,
    raza TEXT,
    procedencia TEXT,
    fecha_adquisicion DATE,
    peso_adquisicion REAL,
    peso_actual REAL,
    estado TEXT NOT NULL DEFAULT 'activo' CHECK(
        estado IN (
            'activo',
            'descanso',
            'retirado',
            'vendido',
            'muerto'
        )
    ),
    total_montas INTEGER DEFAULT 0,
    fecha_ultima_monta DATE,
    tasa_fertilidad REAL,
    linea_genetica TEXT,
    numero_pedigree TEXT,
    arete_madre TEXT,
    arete_padre TEXT,
    observaciones TEXT,
    activo INTEGER DEFAULT 1,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    creado_por_id INTEGER REFERENCES usuario(id) ON DELETE
    SET NULL
);
CREATE TABLE IF NOT EXISTS paricion (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cerda_id INTEGER NOT NULL REFERENCES cerda(id) ON DELETE CASCADE,
    padrillo_id INTEGER REFERENCES padrillo(id) ON DELETE
    SET NULL,
        numero_parto INTEGER NOT NULL,
        fecha_parto DATE NOT NULL,
        fecha_monta DATE,
        dias_gestacion INTEGER,
        lechones_vivos INTEGER NOT NULL DEFAULT 0,
        lechones_muertos INTEGER DEFAULT 0,
        lechones_momificados INTEGER DEFAULT 0,
        peso_promedio_nacimiento REAL,
        tipo_parto TEXT DEFAULT 'natural' CHECK(tipo_parto IN ('natural', 'asistido', 'cesarea')),
        fecha_destete DATE,
        dias_lactancia INTEGER,
        observaciones TEXT,
        fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
        fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP,
        creado_por_id INTEGER REFERENCES usuario(id) ON DELETE
    SET NULL,
        UNIQUE(cerda_id, numero_parto)
);
CREATE TABLE IF NOT EXISTS propiedad_animal (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dueno_id INTEGER NOT NULL REFERENCES dueno(id) ON DELETE CASCADE,
    tipo_animal TEXT NOT NULL CHECK(
        tipo_animal IN ('cerda', 'padrillo', 'cochinito')
    ),
    animal_id INTEGER NOT NULL,
    porcentaje_propiedad REAL DEFAULT 100.00,
    fecha_inicio DATE NOT NULL DEFAULT CURRENT_DATE,
    fecha_fin DATE,
    activo INTEGER DEFAULT 1,
    observaciones TEXT,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS registro_alimentacion (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tipo_animal TEXT NOT NULL CHECK(
        tipo_animal IN ('cerda', 'padrillo', 'cochinito', 'grupo')
    ),
    animal_id INTEGER,
    tipo_alimento_id INTEGER NOT NULL REFERENCES tipo_alimento(id),
    fecha_alimentacion DATE NOT NULL DEFAULT CURRENT_DATE,
    cantidad REAL NOT NULL,
    frecuencia TEXT DEFAULT 'dos_veces_dia',
    descripcion_grupo TEXT,
    numero_animales INTEGER,
    observaciones TEXT,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    creado_por_id INTEGER REFERENCES usuario(id) ON DELETE
    SET NULL
);
CREATE TABLE IF NOT EXISTS registro_peso (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tipo_animal TEXT NOT NULL CHECK(
        tipo_animal IN ('cerda', 'padrillo', 'cochinito')
    ),
    animal_id INTEGER NOT NULL,
    fecha_pesaje DATE NOT NULL DEFAULT CURRENT_DATE,
    peso REAL NOT NULL,
    tipo_medicion TEXT DEFAULT 'rutinario' CHECK(
        tipo_medicion IN (
            'nacimiento',
            'destete',
            'rutinario',
            'preventa',
            'otro'
        )
    ),
    observaciones TEXT,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    creado_por_id INTEGER REFERENCES usuario(id) ON DELETE
    SET NULL
);
CREATE TABLE IF NOT EXISTS registro_sanitario (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tipo_animal TEXT NOT NULL CHECK(
        tipo_animal IN ('cerda', 'padrillo', 'cochinito')
    ),
    animal_id INTEGER NOT NULL,
    tipo_medicamento_id INTEGER NOT NULL REFERENCES tipo_medicamento(id),
    fecha_aplicacion DATE NOT NULL DEFAULT CURRENT_DATE,
    dosis_aplicada TEXT,
    fecha_proxima_aplicacion DATE,
    motivo TEXT,
    diagnostico TEXT,
    temperatura REAL,
    veterinario TEXT,
    observaciones TEXT,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    creado_por_id INTEGER REFERENCES usuario(id) ON DELETE
    SET NULL
);
CREATE TABLE IF NOT EXISTS tipo_alimento (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    marca TEXT,
    categoria TEXT NOT NULL CHECK(
        categoria IN (
            'inicio',
            'crecimiento',
            'engorde',
            'gestacion',
            'lactancia'
        )
    ),
    porcentaje_proteina REAL,
    energia_kcal REAL,
    proveedor TEXT,
    precio_unitario REAL,
    unidad_medida TEXT DEFAULT 'kg',
    activo INTEGER DEFAULT 1,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS tipo_medicamento (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    categoria TEXT NOT NULL CHECK(
        categoria IN (
            'vacuna',
            'vitamina',
            'antibiotico',
            'antiparasitario',
            'hormona',
            'anestesico',
            'otro'
        )
    ),
    marca TEXT,
    principio_activo TEXT,
    dosis_recomendada TEXT,
    via_administracion TEXT CHECK(
        via_administracion IN (
            'oral',
            'inyectable_im',
            'inyectable_sc',
            'inyectable_iv',
            'topica',
            'intranasal'
        )
    ),
    periodo_retiro_dias INTEGER DEFAULT 0,
    precio_unitario REAL,
    activo INTEGER DEFAULT 1,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP
);
-- 1. Tabla de Proveedores
CREATE TABLE IF NOT EXISTS proveedores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    razon_social TEXT NOT NULL,
    -- Uso TEXT para consistencia con tu DB actual
    ruc TEXT UNIQUE,
    telefono TEXT,
    email TEXT,
    direccion TEXT,
    categoria TEXT,
    -- Ejemplo: Alimento, Medicinas, Genética
    estado TEXT DEFAULT 'activo' CHECK(estado IN ('activo', 'inactivo')),
    activo INTEGER DEFAULT 1,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    creado_por_id INTEGER REFERENCES usuario(id) ON DELETE
    SET NULL
);
-- 2. Tabla de Compras (Abastecimiento)
CREATE TABLE IF NOT EXISTS compras (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    proveedor_id INTEGER NOT NULL REFERENCES proveedores(id) ON DELETE CASCADE,
    fecha DATE NOT NULL,
    tipo_alimento_id INTEGER REFERENCES tipo_alimento(id) ON DELETE
    SET NULL,
        -- Relación con tu tabla existente
        descripcion TEXT,
        -- Para compras que no sean solo alimento
        cantidad REAL,
        precio_unitario REAL,
        total REAL NOT NULL,
        metodo_pago TEXT CHECK(
            metodo_pago IN (
                'efectivo',
                'transferencia',
                'tarjeta',
                'credito'
            )
        ),
        nro_comprobante TEXT,
        observaciones TEXT,
        fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
        creado_por_id INTEGER REFERENCES usuario(id) ON DELETE
    SET NULL
);
-- 3. Tabla de Viáticos / Gastos Operativos
CREATE TABLE IF NOT EXISTS viaticos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    compra_id INTEGER REFERENCES compras(id) ON DELETE CASCADE,
    tipo_gasto TEXT NOT NULL,
    -- Ejemplo: Transporte, Alimentación personal, Peajes
    monto REAL NOT NULL,
    fecha DATE NOT NULL,
    descripcion TEXT,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    creado_por_id INTEGER REFERENCES usuario(id) ON DELETE
    SET NULL
);
CREATE TABLE IF NOT EXISTS usuario (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre_usuario TEXT UNIQUE NOT NULL,
    correo TEXT UNIQUE NOT NULL,
    contrasena_hash TEXT NOT NULL,
    nombre TEXT,
    apellido TEXT,
    telefono TEXT,
    rol TEXT NOT NULL DEFAULT 'operador' CHECK(
        rol IN ('administrador', 'operador', 'consultor')
    ),
    activo INTEGER DEFAULT 1,
    ultimo_acceso DATETIME,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    reset_codigo TEXT,
    reset_expiracion DATETIME
);
INSERT INTO "usuario" (
        "id",
        "nombre_usuario",
        "correo",
        "contrasena_hash",
        "nombre",
        "apellido",
        "telefono",
        "rol",
        "activo",
        "ultimo_acceso",
        "fecha_creacion",
        "fecha_modificacion",
        "reset_codigo",
        "reset_expiracion"
    )
VALUES (
        1,
        'admin',
        'rpieroalexandro@gmail.com',
        '$2a$10$3PANmn5emu/WHMXgZ/zpZeymL2Xcau584GFw8PKcNmqzsDS6aN3rG',
        NULL,
        NULL,
        NULL,
        'administrador',
        1,
        '2026-03-17 17:25:58',
        '2026-03-17 16:23:38',
        '2026-03-17 16:23:38',
        NULL,
        NULL
    );
CREATE VIEW vw_resumen_cerdas AS
SELECT id,
    arete,
    nombre,
    raza,
    fecha_nacimiento,
    (
        strftime('%s', 'now') - strftime('%s', fecha_nacimiento)
    ) / 86400 AS edad_dias,
    estado,
    numero_partos,
    fecha_ultimo_parto
FROM cerda
WHERE activo = 1;
CREATE VIEW vw_resumen_cochinitos AS
SELECT id,
    arete,
    fecha_nacimiento,
    (
        strftime('%s', 'now') - strftime('%s', fecha_nacimiento)
    ) / 86400 AS edad_dias,
    estado,
    cerda_id,
    paricion_id
FROM cochinito
WHERE activo = 1;
COMMIT;