# Requisitos Funcionales - Sistema Web de Gestión Porcina (SWGP)

## RF-01:  Gestión de Dueños

### RF-01.1: Registro de Dueños
**Descripción**: El sistema debe permitir registrar dueños con su información personal y de contacto.

**Criterios de aceptación**:
- El sistema debe validar que el documento sea único
- Un animal puede tener de 1 a 3 dueños asociados
- Los campos obligatorios son: nombre completo y documento
- Los campos opcionales son:  teléfono, correo, dirección, observaciones

**Datos a capturar**:
- Nombre completo
- Documento (DNI/RUC) - Único
- Teléfono
- Correo electrónico
- Dirección
- Observaciones
- Fecha de registro (auto)

### RF-01.2: Consulta de Dueños
**Descripción**: El sistema debe permitir buscar y filtrar dueños. 

**Criterios de aceptación**:
- Búsqueda por nombre, documento
- Visualización de cantidad de animales por dueño
- Listado paginado

### RF-01.3: Modificación de Dueños
**Descripción**: El sistema debe permitir actualizar información de dueños existentes.

### RF-01.4: Consulta de Animales por Dueño
**Descripción**: El sistema debe mostrar todos los animales asociados a un dueño (cerdas, padrillos, cochinitos).

---

## RF-02: Gestión de Madres (Cerdas)

### RF-02.1: Registro de Cerdas
**Descripción**:  El sistema debe permitir registrar cerdas con información completa.

**Datos a capturar**:
- Número de ARETE (único, identificador visual)
- Nombre o código interno
- Fecha de nacimiento /lugar de procedencia (en caso no haya nacido en la granja)
- Raza
- Peso actual
- Estado reproductivo (activa, gestante, lactante, descanso)
- Dueños asociados (1-3)
- Observaciones

**Criterios de aceptación**:
- El ARETE debe ser único en el sistema
- La edad se calcula automáticamente desde fecha de nacimiento (en caso haya venido  de otra granja se debe colocar la edad desde el dia que llega)
- Debe permitir asignar de 1 a 3 dueños

### RF-02.2: Control de Estado Reproductivo
**Descripción**: El sistema debe actualizar automáticamente el estado de la cerda según eventos. 

**Estados posibles**:
- Activa (disponible para reproducción)
- Gestante (preñada)
- Lactante (con crías)
- Descanso (recuperación post-parto)

**Reglas de negocio**:
- Al registrar un parto → cambia a "Lactante"
- Después del destete → cambia a "Descanso"
- Período de descanso → cambia a "Activa"

### RF-02.3: Índice de Parición
**Descripción**: El sistema debe llevar un contador automático de pariciones por cerda.

**Criterios de aceptación**:
- Se incrementa automáticamente al registrar un nuevo parto
- Se muestra en el perfil de la cerda
- Se usa para análisis reproductivo

### RF-02.4: Historial Reproductivo
**Descripción**: El sistema debe registrar y mostrar el historial completo de partos de cada cerda.

**Información del historial**:
- Fecha de cada parto
- Número de crías vivas
- Número de crías muertas
- Padrillo utilizado
- Observaciones

---

## RF-03: Gestión de Padrillos

### RF-03.1: Registro de Padrillos
**Descripción**: El sistema debe permitir registrar padrillos con información completa.

**Datos a capturar**:
- Número de ARETE (único)
- Nombre o código interno
- Fecha de nacimiento (lugar de procedencia)
- Raza
- Peso actual
- Estado (activo, descanso)
- Dueños asociados (1-3)
- Observaciones

### RF-03.2: Trazabilidad Genética
**Descripción**: El sistema debe asociar padrillos con pariciones para trazabilidad.

**Criterios de aceptación**:
- Al registrar una parición se puede especificar el padrillo usado
- El sistema debe mostrar descendencia por padrillo
- Análisis de líneas genéticas
- asignarle al macho las crias que tuvo la embra con la que se emparejo  para saber cuan efectivo  es. 

---

## RF-04: Gestión de Pariciones

### RF-04.1: Registro de Parto
**Descripción**: El sistema debe permitir registrar eventos de parto. 

**Datos a capturar**:
- Cerda madre (obligatorio)
- Padrillo (obligatorio)
- Fecha del parto
- Número de crías vivas
- Número de crías muertas
- Observaciones

**Acciones automáticas al registrar**:
1. Incrementar índice de parición de la cerda
2. Imcrementar el índice de pariciones al  macho con la que se emparejo la embra
3. Crear registros individuales de cochinitos (por cada cría viva)
4. Actualizar última fecha de parto de la cerda
5. Cambiar estado de cerda a "Lactante"
6. Agrupar cochinitos por camada

### RF-04.2: Historial de Partos
**Descripción**: El sistema debe mantener historial completo de pariciones.

---

## RF-05: Gestión de Cochinitos

### RF-05.1: Creación Automática desde Parición
**Descripción**: Los cochinitos se crean automáticamente al registrar una parición.

**Datos iniciales**:
- Cerda madre (heredado de parición)
- Padrillo (heredado de parición)
- Fecha de nacimiento (fecha del parto)
- Número de ARETE (asignado manualmente después)
- Dueños (heredados de la madre con opción a cambiar)
- Estado:  "crianza"

### RF-05.2: Seguimiento Individual
**Descripción**: El sistema debe permitir dar seguimiento individual a cada cochinito.

**Información por cochinito**:
- ARETE único
- Edad calculada (días, semanas, meses)
- Estado (crianza, engorde, vendido, muerto)
- Dueños
- Observaciones

### RF-05.3: Agrupaciones Automáticas
**Descripción**:  El sistema debe agrupar cochinitos automáticamente. 

**Tipos de agrupación**:
- Por madre (camada)
- Por fecha de nacimiento
- Por mes de nacimiento
- Por padrillo

**Criterios de aceptación**: 
- Las agrupaciones se calculan dinámicamente
- Se pueden filtrar y visualizar por grupo
- Útil para análisis comparativos

---

## RF-06: Control de Crecimiento y Peso

### RF-06.1: Registro de Peso
**Descripción**: El sistema debe permitir registrar el peso de cualquier animal en cualquier momento.

**Datos a capturar**:
- Animal (cerda, padrillo o cochinito)
- Fecha de pesaje
- Peso en kg
- Observaciones

**Criterios de aceptación**: 
- Se pueden registrar múltiples pesajes por animal
- El peso actual del animal se actualiza con el último registro
- Se mantiene historial completo

### RF-06.2: Gráficos de Crecimiento
**Descripción**: El sistema debe generar gráficos de evolución de peso. 

**Tipos de gráficos**: 
- Crecimiento individual (línea de tiempo)
- Comparación de camada
- Promedio por mes
- Comparación entre diferentes madres

---

## RF-07: Gestión de Alimentación

### RF-07.1: Catálogo de Alimentos
**Descripción**: El sistema debe mantener un catálogo de tipos de alimento.

**Datos del alimento**:
- Nombre comercial
- Tipo (inicio, crecimiento, engorde, gestación, lactancia)
- Composición nutricional
- Proveedor
- Observaciones

### RF-07.2: Registro de Alimentación
**Descripción**: El sistema debe registrar la alimentación proporcionada.

**Datos a capturar**:
- Animal o grupo de animales
- Tipo de alimento
- Cantidad (kg)
- Frecuencia (diaria, semanal, mensual, anual)
- Fecha
- Responsable
- Observaciones

**Criterios de aceptación**:
- Se puede registrar alimentación individual o grupal
- Se lleva control de consumo por animal
- Se genera historial de alimentación

### RF-07.3: Planificación de Alimentación
**Descripción**: El sistema debe sugerir tipo de alimento según etapa del animal.

**Reglas**:
- Cochinitos 0-30 días → Alimento inicio
- Cochinitos 31-90 días → Alimento crecimiento
- Cochinitos 90+ días → Alimento engorde
- Cerdas gestantes → Alimento gestación
- Cerdas lactantes → Alimento lactancia
- macho -> asignarle manualmente
- cerdas que van a quedar para madres -> asignar manualmente
---

## RF-08: Gestión de Salud y Medicina

### RF-08.1: Catálogo de Medicamentos
**Descripción**: El sistema debe mantener catálogo de vacunas, vitaminas y medicamentos.

**Datos**:
- Nombre
- Tipo (vacuna, vitamina, antibiótico, desparasitante)
- Dosis recomendada
- Vía de administración
- Frecuencia
- Observaciones

### RF-08.2: Registro Sanitario
**Descripción**: El sistema debe registrar todas las intervenciones médicas.

**Datos a capturar**:
- Animal
- Tipo de intervención (vacuna, vitamina, tratamiento)
- Medicamento aplicado
- Dosis aplicada
- Fecha de aplicación
- Próxima fecha (para refuerzos)
- Responsable
- Observaciones

**Criterios de aceptación**:
- Se aplica a cerdas, padrillos y cochinitos
- Se mantiene historial médico completo por animal
- Se generan alertas para próximas aplicaciones

### RF-08.3: Calendario de Vacunación
**Descripción**:  El sistema debe generar calendario de vacunación automático según edad.

**Ejemplo de esquema**:
- Día 3: Hierro
- Día 21: Destete + Vacuna A
- Día 45: Refuerzo vacuna A
- Día 60: Desparasitante
[que el usuario pueda crear este esquema]
---

## RF-09: Sistema de Calendario

### RF-09.1: Calendario Sanitario
**Descripción**: El sistema debe mostrar calendario con eventos sanitarios.

**Eventos mostrados**:
- Vacunas pendientes
- Refuerzos pendientes
- Desparasitaciones programadas
- Controles de peso

### RF-09.2: Calendario Reproductivo
**Descripción**: El sistema debe mostrar calendario con eventos reproductivos.

**Eventos mostrados**:
- Próximos partos estimados (110 días desde monta)
- Destetes programados
- Cerdas en celo (ciclo de 21 días)
- Cerdas disponibles para monta

### RF-09.3: Recordatorios
**Descripción**:  El sistema debe generar recordatorios automáticos.

**Tipos de recordatorios**:
- Vacunas próximas (3 días antes)
- Partos estimados (7 días antes)
- Controles pendientes
- Alertas personalizadas

---

## RF-10: Sistema de Reportes

### RF-10.1: Reportes Reproductivos
**Descripción**:  El sistema debe generar reportes de producción reproductiva.

**Reportes incluidos**:
- Índice de parición por cerda
- Promedio de crías por parto
- Historial de pariciones
- Tasa de mortalidad neonatal
- Productividad por madre
- Análisis de padrillos (fertilidad)

### RF-10.2: Reportes de Crecimiento
**Descripción**: El sistema debe generar reportes de desarrollo.

**Reportes incluidos**:
- Evolución de peso promedio
- Ganancia diaria de peso
- Comparación entre camadas
- Rendimiento por mes
- Animales con bajo crecimiento (alertas)

### RF-10.3: Reportes de Alimentación
**Descripción**: El sistema debe generar reportes de consumo alimenticio.

**Reportes incluidos**:
- Consumo total por período
- Consumo por animal
- Consumo por tipo de alimento
- Conversión alimenticia (kg alimento / kg ganancia peso)
- Costos de alimentación

### RF-10.4: Reportes de Salud
**Descripción**: El sistema debe generar reportes sanitarios.

**Reportes incluidos**:
- Vacunas aplicadas en el período
- Próximas vacunas
- Tratamientos médicos realizados
- Historial médico por animal
- Animales con tratamientos activos

### RF-10.5: Reportes por Dueño
**Descripción**:  El sistema debe generar reportes de propiedad.

**Reportes incluidos**:
- Cantidad de animales por dueño
- Producción por dueño (crías nacidas)
- Valor del inventario por dueño

### RF-10.6: Exportación
**Descripción**:  Todos los reportes deben ser exportables. 

**Formatos soportados**:
- PDF
- Excel (XLSX)
- CSV

---

## RF-11: Gestión de Usuarios

### RF-11.1: Registro de Usuarios
**Descripción**: El sistema debe permitir crear cuentas de usuario.

**Datos del usuario**:
- Nombre de usuario
- Correo electrónico
- Contraseña (encriptada)
- Rol (Administrador, Operador)
- Teléfono
- Estado (activo, inactivo)

### RF-11.2: Autenticación
**Descripción**: El sistema debe validar credenciales para acceso.

**Criterios de aceptación**:
- Login con usuario/email y contraseña
- Token JWT para sesiones
- Cierre de sesión
- Recuperación de contraseña

### RF-11.3: Control de Permisos
**Descripción**:  El sistema debe controlar acceso según rol.

**Permisos por rol**: 

**Administrador**:
- Acceso total a todos los módulos
- Gestión de usuarios
- Configuración del sistema
- Eliminación de registros

**Operador**: 
- Registro de animales
- Registro de alimentación
- Registro de medicina
- Registro de peso
- Consulta de reportes
- SIN eliminación de registros

---

## RF-12: Auditoría

### RF-12.1: Registro de Cambios
**Descripción**: El sistema debe registrar quién y cuándo hizo cada cambio.

**Datos de auditoría**:
- Usuario que realizó la acción
- Fecha y hora
- Tipo de acción (creación, edición, eliminación)
- Entidad afectada
- Valores anteriores y nuevos

### RF-12.2: Trazabilidad
**Descripción**: El sistema debe permitir rastrear la historia de cualquier registro.

---

## RF-13: Configuración del Sistema

### RF-13.1: Parámetros Generales
**Descripción**: El sistema debe permitir configurar parámetros operativos.

**Parámetros configurables**:
- Días de gestación (por defecto: 114 días)
- Días para destete (por defecto: 21 días)
- Peso objetivo de venta
- Esquema de vacunación por defecto
- Alertas automáticas

---

## Resumen de Módulos

1. ✅ **Dueños** - Gestión de propietarios
2. ✅ **Cerdas** - Madres reproductoras
3. ✅ **Padrillos** - Reproductores machos
4. ✅ **Pariciones** - Eventos de parto
5. ✅ **Cochinitos** - Crías desde día 1
6. ✅ **Peso** - Control de crecimiento
7. ✅ **Alimentación** - Control nutricional
8. ✅ **Salud** - Control sanitario
9. ✅ **Calendario** - Planificación y recordatorios
10. ✅ **Reportes** - Análisis y KPIs
11. ✅ **Usuarios** - Seguridad y acceso
12. ✅ **Auditoría** - Trazabilidad de cambios