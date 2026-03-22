# 🗓️ PLANIFICACIÓN DEL PROYECTO - Sistema Web de Gestión Porcina

## 📚 ÍNDICE

1. [Información General del Proyecto](#1-información-general-del-proyecto)
2. [Metodología de Trabajo](#2-metodología-de-trabajo)
3. [Equipo y Roles](#3-equipo-y-roles)
4. [Product Backlog (EPICs)](#4-product-backlog-epics)
5. [Planificación por Sprints](#5-planificación-por-sprints)
6. [Roadmap Visual](#6-roadmap-visual)
7. [Estimaciones y Cronograma](#7-estimaciones-y-cronograma)
8. [Definición de Hecho (DoD)](#8-definición-de-hecho-dod)
9. [Riesgos y Mitigación](#9-riesgos-y-mitigación)

---

## 1. INFORMACIÓN GENERAL DEL PROYECTO

### 1.1 Datos del Proyecto

```yaml
Nombre: Sistema Web de Gestión Porcina (SWGP)
Versión Objetivo: 1.0
Fecha Inicio: 2026-01-21
Duración Estimada: 24 semanas (6 meses)
Fecha Entrega Objetivo: 2026-07-21

Stack Tecnológico: 
  Backend: 
    - Python 3.11+
    - Django 4.2 LTS
    - Django REST Framework 3.14+
    - PostgreSQL 15+
  
  Frontend:
    - React 18+
    - Vite
    - Material-UI / TailwindCSS
    - Axios, React Query, Zustand
  
  DevOps:
    - Docker + Docker Compose
    - GitHub Actions (CI/CD)
    - PostgreSQL (Base de Datos)

Repositorio: pruizru15-byte/swgp
```

---

### 1.2 Objetivos del Proyecto

#### **Objetivo General**
Desarrollar un sistema web completo para la gestión integral de una granja porcina, permitiendo el seguimiento de animales, reproducción, alimentación, sanidad y reportes.

#### **Objetivos Específicos**
1. ✅ Implementar gestión completa de cerdas, padrillos y cochinitos
2. ✅ Automatizar el registro de pariciones y creación de camadas
3. ✅ Controlar alimentación y consumo por animal
4. ✅ Gestionar calendario sanitario con alertas
5. ✅ Generar reportes reproductivos, de crecimiento y económicos
6. ✅ Permitir múltiples dueños por animal (1-3 dueños)
7. ✅ Proveer interfaz intuitiva y responsive

---

### 1.3 Alcance del Proyecto

#### **Dentro del Alcance (v1.0)**
- ✅ CRUD completo de todas las entidades principales
- ✅ Sistema de autenticación y autorización
- ✅ Gestión de pariciones con creación automática de cochinitos
- ✅ Registro de peso, alimentación y sanidad
- ✅ Calendario de eventos con recordatorios
- ✅ Reportes básicos en pantalla
- ✅ Exportación a PDF y Excel
- ✅ Dashboard con KPIs principales
- ✅ Búsqueda y filtros avanzados
- ✅ Historial de auditoría

#### **Fuera del Alcance (v1.0)**
- ❌ Aplicación móvil nativa
- ❌ Integración con sensores IoT
- ❌ Inteligencia Artificial para predicciones
- ❌ Módulo de contabilidad completo
- ❌ Multi-granja (multi-tenant)
- ❌ Integración con ERPs externos
- ❌ Sistema de facturación electrónica

#### **Futuras Versiones (v2.0+)**
- 🔮 App móvil (React Native)
- 🔮 Predicción de partos con ML
- 🔮 Multi-tenant para múltiples granjas
- 🔮 Integración con báscula digital
- 🔮 Sistema de inventarios de insumos
- 🔮 Módulo financiero completo

---

## 2. METODOLOGÍA DE TRABAJO

### 2.1 Framework:  Scrum Adaptado

```
┌─────────────────────────────────────────────────────────────┐
│                    CICLO DE SPRINTS                         │
└─────────────────────────────────────────────────────────────┘

Sprint Planning          Development           Sprint Review
(Lunes Semana 1)        (2 semanas)         (Viernes Semana 2)
     ↓                      ↓                       ↓
┌─────────┐          ┌──────────┐            ┌──────────┐
│ Planear │   →      │ Ejecutar │     →      │ Revisar  │
│ Sprint  │          │  Tareas  │            │ Avances  │
└─────────┘          └──────────┘            └──────────┘
     ↑                                              ↓
     │                                         ┌──────────┐
     │                                         │Retrospect│
     └─────────────────────────────────────────┤   iva    │
                                               └──────────┘
```

### 2.2 Duración de Sprints

```yaml
Duración Sprint: 2 semanas
Total Sprints: 12 sprints
Horas por Sprint: 80 horas (2 personas × 40h)

Estructura del Sprint:
  - Día 1 (Lunes): Sprint Planning (2h)
  - Día 2-9:  Desarrollo
    - Daily Standup:  15 min/día (virtual)
  - Día 10 (Viernes): 
    - Sprint Review: 1h
    - Sprint Retrospective: 1h
    - Preparación siguiente sprint: 1h
```

### 2.3 Ceremonias Scrum

#### **Sprint Planning**
```
Objetivo: Planificar el trabajo del sprint

Duración: 2 horas
Participantes: Todo el equipo
Salida: Sprint Backlog definido

Agenda:
1. Revisar objetivos del sprint
2. Seleccionar User Stories del Product Backlog
3. Desglosar en tareas técnicas
4. Asignar Story Points
5. Definir criterios de aceptación
```

#### **Daily Standup (Opcional para equipo pequeño)**
```
Objetivo: Sincronización diaria

Duración: 15 minutos
Formato: Virtual (chat o videollamada)

Preguntas: 
1. ¿Qué hice ayer?
2. ¿Qué haré hoy?
3. ¿Tengo algún impedimento?
```

#### **Sprint Review**
```
Objetivo: Demostrar el trabajo completado

Duración: 1 hora
Participantes:  Equipo + Stakeholders
Salida:  Feedback documentado

Actividades:
1. Demo de funcionalidades completadas
2. Revisión de criterios de aceptación
3. Feedback de stakeholders
4. Actualización del Product Backlog
```

#### **Sprint Retrospective**
```
Objetivo: Mejorar el proceso

Duración: 1 hora
Participantes: Solo el equipo
Salida:  Acciones de mejora

Formato (Start-Stop-Continue):
1. ¿Qué empezar a hacer?
2. ¿Qué dejar de hacer?
3. ¿Qué continuar haciendo?
```

---

### 2.4 Tablero Kanban (GitHub Projects)

```
┌─────────────────────────────────────────────────────────────┐
│                    TABLERO DE TRABAJO                       │
└─────────────────────────────────────────────────────────────┘

┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐
│  BACKLOG │  │   TODO   │  │   DOING  │  │  REVIEW  │  │   DONE   │
└──────────┘  └──────────┘  └──────────┘  └──────────┘  └──────────┘
│ Issue #1  │  │ Issue #5 │  │ Issue #8 │  │ Issue #12│  │ Issue #15│
│ Issue #2  │  │ Issue #6 │  │ Issue #9 │  │ Issue #13│  │ Issue #16│
│ Issue #3  │  │ Issue #7 │  │ Issue #10│  │ Issue #14│  │ Issue #17│
│ Issue #4  │  │          │  │ Issue #11│  │          │  │ Issue #18│
└───────────┘  └──────────┘  └──────────┘  └──────────┘  └──────────┘

Límites WIP (Work In Progress):
- TODO: Sin límite
- DOING:  Máximo 4 issues simultáneos
- REVIEW: Máximo 3 issues esperando revisión
```

---

## 3. EQUIPO Y ROLES

### 3.1 Estructura del Equipo

```yaml
Equipo Core:
  - Desarrollador Full Stack (Piero): 
      Responsabilidades: 
        - Backend Django
        - Frontend React
        - Integración
        - Code Review
  
  - Desarrollador Full Stack (Asistente):
      Responsabilidades:
        - Backend Django
        - Frontend React
        - Testing
        - Documentación

Roles Compartidos:
  - Product Owner: Piero
  - Scrum Master:  Piero
  - DevOps:  Piero
  - QA:  Ambos
```

---

## 4. PRODUCT BACKLOG (EPICs)

### 4.1 Lista de EPICs Priorizados

```
┌─────────────────────────────────────────────────────────────┐
│  PRIORIDAD  │  EPIC                    │  STORY POINTS      │
├─────────────────────────────────────────────────────────────┤
│  CRÍTICO    │  EPIC-01: Infraestructura│      13 SP         │
│  CRÍTICO    │  EPIC-02: Autenticación  │      8 SP          │
│  ALTA       │  EPIC-03: Gestión Dueños │      13 SP         │
│  CRÍTICO    │  EPIC-04: Gestión Cerdas │      21 SP         │
│  CRÍTICO    │  EPIC-05: Gestión Padrillos│    13 SP         │
│  CRÍTICO    │  EPIC-06: Gestión Pariciones│  21 SP          │
│  CRÍTICO    │  EPIC-07: Gestión Cochinitos│  21 SP          │
│  ALTA       │  EPIC-08: Control Peso   │      13 SP         │
│  ALTA       │  EPIC-09: Alimentación   │      21 SP         │
│  ALTA       │  EPIC-10: Sanidad        │      21 SP         │
│  MEDIA      │  EPIC-11: Calendario     │      13 SP         │
│  ALTA       │  EPIC-12: Reportes       │      21 SP         │
│  MEDIA      │  EPIC-13: Dashboard      │      13 SP         │
│  BAJA       │  EPIC-14: Optimización   │      8 SP          │
└─────────────────────────────────────────────────────────────┘

TOTAL STORY POINTS: 219 SP
```

---

### 4.2 Detalle de EPICs

#### **EPIC-01: Infraestructura Base** [13 SP]

```yaml
EPIC-01: Infraestructura Base
Descripción: Configurar el entorno completo de desarrollo y despliegue
Prioridad: CRÍTICO
Story Points: 13

User Stories:
  US-01. 1: Setup del repositorio Git [2 SP]
    - Crear repositorio en GitHub
    - Configurar . gitignore
    - Configurar estructura de ramas (main, develop)
    - Documentar README inicial
  
  US-01.2: Configurar Backend Django [3 SP]
    - Crear proyecto Django
    - Configurar Django REST Framework
    - Configurar PostgreSQL
    - Configurar variables de entorno
    - Estructura de apps modular
  
  US-01.3: Configurar Frontend React [3 SP]
    - Inicializar proyecto con Vite
    - Configurar ESLint y Prettier
    - Configurar React Router
    - Configurar Axios
    - Estructura de carpetas
  
  US-01.4: Configurar Docker [2 SP]
    - Dockerfile para backend
    - Dockerfile para frontend
    - docker-compose.yml
    - Documentar comandos
  
  US-01.5: CI/CD con GitHub Actions [3 SP]
    - Pipeline de testing backend
    - Pipeline de testing frontend
    - Pipeline de linting
    - Pipeline de build

Criterios de Aceptación: 
  ✅ Proyecto Django corre en http://localhost:8000
  ✅ Proyecto React corre en http://localhost:5173
  ✅ PostgreSQL accesible desde Django
  ✅ Docker Compose levanta todo el stack
  ✅ Tests pasan en GitHub Actions
```

---

#### **EPIC-02: Autenticación y Usuarios** [8 SP]

```yaml
EPIC-02: Autenticación y Usuarios
Descripción: Sistema de login, registro y gestión de usuarios
Prioridad: CRÍTICO
Story Points: 8

User Stories:
  US-02.1: Modelo de Usuario [2 SP]
    - Crear modelo User personalizado
    - Migración de base de datos
    - Admin de Django configurado
  
  US-02.2: API de Autenticación [3 SP]
    - Endpoint de Login (JWT)
    - Endpoint de Logout
    - Endpoint de Refresh Token
    - Endpoint de Usuario Actual
  
  US-02.3: Frontend de Login [2 SP]
    - Pantalla de Login
    - Manejo de tokens (localStorage)
    - Redirección después de login
    - Manejo de errores
  
  US-02.4: Sistema de Permisos [1 SP]
    - Permisos por rol (admin, operador, consultor)
    - Middleware de autenticación
    - Guards en el frontend

Criterios de Aceptación:
  ✅ Usuario puede hacer login
  ✅ Token JWT se genera correctamente
  ✅ Frontend guarda token y lo envía en requests
  ✅ Usuario puede cerrar sesión
  ✅ Rutas protegidas funcionan
  ✅ Roles limitan acceso correctamente
```

---

#### **EPIC-03: Gestión de Dueños** [13 SP]

```yaml
EPIC-03: Gestión de Dueños
Descripción:  CRUD completo de dueños/propietarios
Prioridad:  ALTA
Story Points: 13

User Stories:
  US-03.1: Modelo y API de Dueños [3 SP]
    - Modelo Dueno
    - Serializers
    - ViewSet con CRUD completo
    - URLs
  
  US-03.2: Lista de Dueños (Frontend) [2 SP]
    - Página con tabla de dueños
    - Búsqueda por nombre/documento
    - Paginación
    - Filtros (activo/inactivo)
  
  US-03.3: Crear/Editar Dueño (Frontend) [3 SP]
    - Formulario de creación
    - Formulario de edición
    - Validaciones
    - Mensajes de éxito/error
  
  US-03.4: Detalle de Dueño [2 SP]
    - Vista de detalle
    - Mostrar animales asociados
    - Estadísticas del dueño
  
  US-03.5: Relación Dueño-Animal (M:N) [3 SP]
    - Modelo PropiedadAnimal
    - Asignar 1-3 dueños por animal
    - Validar porcentaje de propiedad
    - Interface para asignación

Criterios de Aceptación:
  ✅ CRUD completo de dueños funciona
  ✅ Búsqueda encuentra dueños correctamente
  ✅ Se puede asignar hasta 3 dueños por animal
  ✅ Suma de porcentajes no excede 100%
  ✅ Se visualizan animales por dueño
```

---

#### **EPIC-04: Gestión de Cerdas** [21 SP]

```yaml
EPIC-04: Gestión de Cerdas
Descripción: CRUD de cerdas con información reproductiva
Prioridad:  CRÍTICO
Story Points: 21

User Stories:
  US-04.1: Modelo y API de Cerdas [5 SP]
    - Modelo Cerda
    - Serializers (básico, detalle, estadísticas)
    - ViewSet con acciones personalizadas
    - Repository pattern
    - Service layer
    - URLs
  
  US-04.2: Lista de Cerdas (Frontend) [3 SP]
    - Tabla con cerdas
    - Filtros (estado, raza, edad)
    - Búsqueda por arete/nombre
    - Paginación
    - Ordenamiento
  
  US-04.3: Crear/Editar Cerda [4 SP]
    - Formulario completo
    - Validaciones
    - Asignación de dueños
    - Subida de foto (opcional)
  
  US-04.4: Detalle de Cerda [4 SP]
    - Vista detallada
    - Información reproductiva
    - Historial de partos
    - Gráfico de peso
    - Calendario sanitario
  
  US-04.5: Estadísticas de Cerda [2 SP]
    - Índice de parición
    - Promedio lechones por parto
    - Tasa de supervivencia
    - Productividad
  
  US-04.6: Acciones Especiales [3 SP]
    - Registrar monta
    - Calcular fecha parto esperado
    - Cambiar estado
    - Retirar de reproducción

Criterios de Aceptación:
  ✅ CRUD completo funciona
  ✅ Estados se actualizan automáticamente
  ✅ Fecha de parto se calcula (monta + 114 días)
  ✅ Se visualiza historial completo
  ✅ Estadísticas se calculan correctamente
  ✅ Filtros y búsqueda funcionan
```

---

#### **EPIC-05: Gestión de Padrillos** [13 SP]

```yaml
EPIC-05: Gestión de Padrillos
Descripción:  CRUD de padrillos/verracos
Prioridad: CRÍTICO
Story Points: 13

User Stories:
  US-05.1: Modelo y API de Padrillos [3 SP]
    - Modelo Padrillo
    - Serializers
    - ViewSet con CRUD
    - Service layer
  
  US-05.2: Lista de Padrillos (Frontend) [2 SP]
    - Tabla con padrillos
    - Filtros por estado y raza
    - Búsqueda
  
  US-05.3: Crear/Editar Padrillo [3 SP]
    - Formulario completo
    - Validaciones
    - Asignación de dueños
  
  US-05.4: Detalle de Padrillo [3 SP]
    - Vista detallada
    - Descendencia (cochinitos)
    - Estadísticas reproductivas
    - Tasa de fertilidad
  
  US-05.5: Trazabilidad Genética [2 SP]
    - Visualizar línea genética
    - Listar todos los descendientes
    - Árbol genealógico básico

Criterios de Aceptación:
  ✅ CRUD completo funciona
  ✅ Se visualiza descendencia
  ✅ Tasa de fertilidad se calcula
  ✅ Información genética disponible
```

---

#### **EPIC-06: Gestión de Pariciones** [21 SP]

```yaml
EPIC-06: Gestión de Pariciones
Descripción:  Registro de partos con creación automática de cochinitos
Prioridad: CRÍTICO
Story Points: 21

User Stories:
  US-06.1: Modelo y API de Pariciones [5 SP]
    - Modelo Paricion
    - Trigger para crear cochinitos
    - Trigger para actualizar cerda
    - Serializers
    - ViewSet
  
  US-06.2:  Registrar Parto (Frontend) [5 SP]
    - Modal/Formulario de registro
    - Selección de cerda
    - Selección de padrillo
    - Ingresar datos del parto
    - Confirmación de cochinitos creados
  
  US-06.3: Lista de Pariciones [3 SP]
    - Tabla con pariciones
    - Filtros por cerda, fecha
    - Vista de cochinitos generados
  
  US-06.4: Detalle de Parición [3 SP]
    - Información completa del parto
    - Listado de cochinitos de la camada
    - Estado de lactancia/destete
  
  US-06.5: Lógica de Negocio [5 SP]
    - Incrementar número de partos de cerda
    - Cambiar estado a 'lactante'
    - Crear N cochinitos según lechones vivos
    - Programar evento de destete
    - Validaciones de estado

Criterios de Aceptación:
  ✅ Al registrar parto se crean cochinitos automáticamente
  ✅ Estado de cerda cambia a 'lactante'
  ✅ Índice de parición se incrementa
  ✅ Se programa destete automáticamente (21 días)
  ✅ No se puede registrar parto si cerda no está gestante
```

---

#### **EPIC-07: Gestión de Cochinitos** [21 SP]

```yaml
EPIC-07: Gestión de Cochinitos
Descripción: Seguimiento individual y por camada de cochinitos
Prioridad:  CRÍTICO
Story Points: 21

User Stories:
  US-07.1: Modelo y API de Cochinitos [4 SP]
    - Modelo Cochinito
    - Serializers (básico, con estadísticas)
    - ViewSet
    - Repository con queries optimizadas
  
  US-07.2: Lista de Cochinitos [4 SP]
    - Tabla con cochinitos
    - Filtros (estado, madre, edad, fecha)
    - Agrupación por camada
    - Agrupación por mes
  
  US-07.3: Detalle de Cochinito [3 SP]
    - Información completa
    - Genealogía (madre, padre)
    - Gráfico de crecimiento
    - Historial de peso
  
  US-07.4: Asignar Arete [2 SP]
    - Asignar número de arete único
    - Validar unicidad
    - Impresión de etiqueta (opcional)
  
  US-07.5: Registrar Destete [3 SP]
    - Formulario de destete
    - Peso al destete
    - Cambio de estado a 'destetado'
    - Calcular días de lactancia
  
  US-07.6: Registrar Venta [3 SP]
    - Formulario de venta
    - Fecha, peso, precio
    - Nombre del comprador
    - Cambio de estado a 'vendido'
  
  US-07.7: Agrupaciones y Estadísticas [2 SP]
    - Vista por camada
    - Vista por mes de nacimiento
    - Comparación de crecimiento
    - Promedio de peso por edad

Criterios de Aceptación:
  ✅ Cochinitos se crean automáticamente al parir
  ✅ Se puede asignar arete único
  ✅ Destete actualiza peso y estado
  ✅ Venta registra todos los datos
  ✅ Agrupaciones muestran datos correctos
  ✅ Gráfico de crecimiento funciona
```

---

#### **EPIC-08: Control de Peso** [13 SP]

```yaml
EPIC-08: Control de Peso
Descripción: Registro de pesajes y seguimiento de crecimiento
Prioridad:  ALTA
Story Points: 13

User Stories:
  US-08.1: Modelo y API de Peso [3 SP]
    - Modelo RegistroPeso
    - API genérica (cerda, padrillo, cochinito)
    - Trigger para actualizar peso_actual
  
  US-08.2: Registrar Peso (Frontend) [3 SP]
    - Modal de registro rápido
    - Seleccionar animal
    - Ingresar peso y tipo de medición
    - Validaciones
  
  US-08.3:  Historial de Peso [3 SP]
    - Tabla con historial por animal
    - Filtros por fecha
    - Exportar a Excel
  
  US-08.4: Gráficos de Crecimiento [4 SP]
    - Gráfico lineal de peso vs tiempo
    - Comparación entre animales
    - Comparación con promedio
    - Ganancia diaria calculada

Criterios de Aceptación:
  ✅ Se puede registrar peso de cualquier animal
  ✅ Peso actual se actualiza automáticamente
  ✅ Gráfico muestra evolución correcta
  ✅ Ganancia diaria se calcula correctamente
```

---

#### **EPIC-09: Gestión de Alimentación** [21 SP]

```yaml
EPIC-09: Gestión de Alimentación
Descripción:  Control de alimentación individual y grupal
Prioridad:  ALTA
Story Points: 21

User Stories:
  US-09.1: Catálogo de Alimentos [3 SP]
    - Modelo TipoAlimento
    - CRUD de tipos de alimento
    - Información nutricional
    - Precios
  
  US-09.2: Registro de Alimentación [5 SP]
    - Modelo RegistroAlimentacion
    - API para registrar alimentación
    - Alimentación individual
    - Alimentación grupal
  
  US-09.3: Frontend de Alimentación [5 SP]
    - Formulario de registro
    - Selección de alimento
    - Selección de animales (individual/grupo)
    - Cantidad y frecuencia
  
  US-09.4: Historial de Alimentación [3 SP]
    - Ver historial por animal
    - Ver consumo por período
    - Filtros por tipo de alimento
  
  US-09.5: Reportes de Alimentación [5 SP]
    - Consumo total por período
    - Consumo por animal
    - Conversión alimenticia (kg alimento / kg ganancia peso)
    - Costos de alimentación

Criterios de Aceptación:
  ✅ Catálogo de alimentos funciona
  ✅ Se puede registrar alimentación individual
  ✅ Se puede registrar alimentación grupal
  ✅ Historial muestra datos correctos
  ✅ Conversión alimenticia se calcula bien
```

---

#### **EPIC-10: Gestión Sanitaria** [21 SP]

```yaml
EPIC-10: Gestión Sanitaria
Descripción: Control de vacunas, vitaminas y tratamientos
Prioridad:  ALTA
Story Points: 21

User Stories:
  US-10.1: Catálogo de Medicamentos [3 SP]
    - Modelo TipoMedicamento
    - CRUD de medicamentos
    - Categorías (vacuna, vitamina, antibiótico)
    - Período de retiro
  
  US-10.2: Registro Sanitario [5 SP]
    - Modelo RegistroSanitario
    - API para registrar aplicaciones
    - Fecha de aplicación
    - Próxima fecha (refuerzos)
  
  US-10.3: Frontend Sanitario [5 SP]
    - Formulario de registro
    - Selección de medicamento
    - Selección de animal
    - Dosis, lote, vencimiento
  
  US-10.4: Calendario de Vacunación [4 SP]
    - Vista de calendario sanitario
    - Próximas vacunas
    - Alertas de refuerzos
    - Filtros por tipo
  
  US-10.5: Historial Sanitario [4 SP]
    - Historial completo por animal
    - Ficha médica
    - Exportar a PDF

Criterios de Aceptación:
  ✅ Catálogo de medicamentos funciona
  ✅ Se registran aplicaciones correctamente
  ✅ Próximas aplicaciones se calculan
  ✅ Alertas se generan automáticamente
  ✅ Historial completo disponible
```

---

#### **EPIC-11: Calendario y Eventos** [13 SP]

```yaml
EPIC-11: Calendario y Eventos
Descripción: Calendario de eventos con recordatorios
Prioridad: MEDIA
Story Points: 13

User Stories:
  US-11.1: Modelo y API de Eventos [3 SP]
    - Modelo EventoCalendario
    - Tipos de evento
    - Estados y prioridades
    - API CRUD
  
  US-11.2: Vista de Calendario [5 SP]
    - Calendario mensual
    - Eventos por día
    - Filtros por tipo
    - Crear evento desde calendario
  
  US-11.3: Eventos Automáticos [3 SP]
    - Crear evento de destete al parir
    - Crear evento de vacuna al registrar
    - Actualizar estado de eventos
  
  US-11.4: Notificaciones (Opcional v1.0) [2 SP]
    - Badge con eventos pendientes
    - Lista de eventos próximos
    - Marcar como completado

Criterios de Aceptación:
  ✅ Calendario muestra todos los eventos
  ✅ Se pueden crear eventos manualmente
  ✅ Eventos se crean automáticamente
  ✅ Estados se actualizan correctamente
```

---

#### **EPIC-12: Reportes** [21 SP]

```yaml
EPIC-12: Reportes
Descripción: Generación de reportes y análisis
Prioridad: ALTA
Story Points: 21

User Stories:
  US-12.1: Reporte Reproductivo [5 SP]
    - Índice de parición por cerda
    - Comparativo entre cerdas
    - Promedio lechones por parto
    - Tasa de mortalidad
    - Filtros por período
  
  US-12.2: Reporte de Crecimiento [5 SP]
    - Evolución de peso
    - Ganancia diaria promedio
    - Comparación entre camadas
    - Rendimiento por mes
  
  US-12.3: Reporte Económico [5 SP]
    - Costos de alimentación
    - Reporte de ventas
    - Ganancia por animal
    - Rentabilidad por dueño
  
  US-12.4: Reporte Sanitario [3 SP]
    - Vacunas aplicadas en período
    - Próximas vacunas
    - Tratamientos por animal
  
  US-12.5: Exportación [3 SP]
    - Exportar a PDF
    - Exportar a Excel
    - Gráficos incluidos

Criterios de Aceptación:
  ✅ Todos los reportes muestran datos correctos
  ✅ Filtros funcionan
  ✅ Exportación a PDF funciona
  ✅ Exportación a Excel funciona
  ✅ Gráficos se visualizan correctamente
```

---

#### **EPIC-13: Dashboard** [13 SP]

```yaml
EPIC-13: Dashboard
Descripción: Panel principal con KPIs y resúmenes
Prioridad: MEDIA
Story Points: 13

User Stories:
  US-13.1: KPIs Principales [4 SP]
    - Total de animales (cerdas, padrillos, cochinitos)
    - Cerdas gestantes / lactantes
    - Próximos partos (7 días)
    - Cochinitos en engorde
  
  US-13.2: Gráficos del Dashboard [5 SP]
    - Gráfico de pariciones por mes
    - Gráfico de crecimiento promedio
    - Distribución por estado
    - Alertas pendientes
  
  US-13.3: Actividad Reciente [2 SP]
    - Últimos partos
    - Últimos pesajes
    - Últimas vacunas
  
  US-13.4: Alertas y Notificaciones [2 SP]
    - Eventos atrasados
    - Próximos eventos (3 días)
    - Animales con bajo crecimiento

Criterios de Aceptación:
  ✅ Dashboard carga rápido (<2s)
  ✅ KPIs muestran datos correctos
  ✅ Gráficos se visualizan bien
  ✅ Alertas son relevantes
```

---

#### **EPIC-14: Optimización y Pulido** [8 SP]

```yaml
EPIC-14: Optimización y Pulido
Descripción:  Mejoras de rendimiento y UX
Prioridad:  BAJA
Story Points: 8

User Stories:
  US-14.1: Optimización de Queries [3 SP]
    - Implementar select_related
    - Implementar prefetch_related
    - Índices en BD
    - Cache de queries frecuentes
  
  US-14.2: Optimización Frontend [2 SP]
    - Code splitting
    - Lazy loading de componentes
    - Optimización de imágenes
  
  US-14.3: Mejoras de UX [2 SP]
    - Loading states
    - Mensajes de error mejorados
    - Confirmaciones de acciones destructivas
  
  US-14.4: Accesibilidad [1 SP]
    - Contraste de colores (WCAG AA)
    - Navegación por teclado
    - Labels en formularios

Criterios de Aceptación:
  ✅ Tiempo de respuesta de API <500ms
  ✅ Carga de página <2s
  ✅ No hay N+1 queries
  ✅ Accesibilidad básica cumplida
```

---

## 5.  PLANIFICACIÓN POR SPRINTS

### 5.1 Distribución de Sprints

```
┌────────────────────────────────────────────────────────────────┐
│  SPRINT  │  FECHAS          │  EPICs             │  SP  │ Acum │
├────────────────────────────────────────────────────────────────┤
│  Sprint 0│  21/01 - 03/02   │  EPIC-01           │  13  │  13  │
│  Sprint 1│  04/02 - 17/02   │  EPIC-02, EPIC-03  │  21  │  34  │
│  Sprint 2│  18/02 - 03/03   │  EPIC-04           │  21  │  55  │
│  Sprint 3│  04/03 - 17/03   │  EPIC-05, EPIC-08  │  26  │  81  │
│  Sprint 4│  18/03 - 31/03   │  EPIC-06           │  21  │ 102  │
│  Sprint 5│  01/04 - 14/04   │  EPIC-07           │  21  │ 123  │
│  Sprint 6│  15/04 - 28/04   │  EPIC-09           │  21  │ 144  │
│  Sprint 7│  29/04 - 12/05   │  EPIC-10           │  21  │ 165  │
│  Sprint 8│  13/05 - 26/05   │  EPIC-11, EPIC-13  │  26  │ 191  │
│  Sprint 9│  27/05 - 09/06   │  EPIC-12           │  21  │ 212  │
│ Sprint 10│  10/06 - 23/06   │  EPIC-14, Testing  │  15  │ 227  │
│ Sprint 11│  24/06 - 07/07   │  Correcciones, Docs│  10  │ 237  │
│ Sprint 12│  08/07 - 21/07   │  Deploy, Capacitación│ 8 │ 245  │
└────────────────────────────────────────────────────────────────┘
```

---

### 5.2 Detalle de Sprints

#### **SPRINT 0: Infraestructura (21/01 - 03/02)** [13 SP]

```yaml
Objetivo: Levantar toda la infraestructura del proyecto

Issues a crear:
  #1: Setup del repositorio Git
  #2: Configurar Backend Django
  #3: Configurar Frontend React
  #4: Configurar Docker y docker-compose
  #5: Configurar CI/CD con GitHub Actions
  #6: Documentar setup en README

Entregables:
  ✅ Repositorio configurado
  ✅ Backend corre en local
  ✅ Frontend corre en local
  ✅ Docker compose funciona
  ✅ Tests pasan en GitHub Actions
  ✅ README completo

Demo:
  - Levantar proyecto completo con un comando
  - Mostrar pipeline de CI/CD funcionando
```

---

#### **SPRINT 1: Autenticación y Dueños (04/02 - 17/02)** [21 SP]

```yaml
Objetivo: Implementar login y gestión básica de dueños

Issues a crear: 
  #7: Modelo de Usuario personalizado
  #8: API de autenticación (Login/Logout/Token)
  #9: Frontend de Login
  #10: Sistema de permisos por rol
  #11: Modelo y API de Dueños
  #12: Frontend CRUD de Dueños
  #13: Tests de autenticación

Entregables:
  ✅ Login funcional
  ✅ Token JWT funciona
  ✅ CRUD de dueños completo
  ✅ Tests unitarios pasando

Demo:
  - Login como administrador
  - Crear/editar/eliminar dueño
  - Mostrar permisos funcionando
```

---

#### **SPRINT 2: Gestión de Cerdas (18/02 - 03/03)** [21 SP]

```yaml
Objetivo: CRUD completo de cerdas con información reproductiva

Issues a crear: 
  #14: Modelo Cerda con campos reproductivos
  #15: API de Cerdas (ViewSet + Serializers)
  #16: Service Layer para lógica de cerdas
  #17: Repository Pattern para queries optimizadas
  #18: Frontend:  Lista de Cerdas con filtros
  #19: Frontend:  Formulario Crear/Editar Cerda
  #20: Frontend:  Vista de detalle de Cerda
  #21: Relación Dueño-Cerda (M: N)
  #22: Tests de Cerdas

Entregables: 
  ✅ CRUD completo de cerdas
  ✅ Filtros y búsqueda funcionan
  ✅ Asignación de dueños (hasta 3)
  ✅ Cálculo automático de edad
  ✅ Estados reproductivos funcionan

Demo:
  - Crear cerda
  - Asignar 2 dueños con %
  - Filtrar por estado/raza
  - Ver detalle completo
```

---

#### **SPRINT 3: Padrillos y Control de Peso (04/03 - 17/03)** [26 SP]

```yaml
Objetivo: Implementar padrillos y sistema de pesaje

Issues a crear:
  #23: Modelo y API de Padrillos
  #24: Frontend CRUD de Padrillos
  #25: Vista de descendencia de Padrillo
  #26: Modelo RegistroPeso (polimórfico)
  #27: API de registro de peso
  #28: Frontend: Modal de registro de peso
  #29: Frontend: Historial de peso
  #30: Gráfico de crecimiento con Recharts
  #31: Tests

Entregables:
  ✅ CRUD de padrillos completo
  ✅ Sistema de peso funcional para todos los animales
  ✅ Gráficos de crecimiento
  ✅ Ganancia diaria calculada

Demo: 
  - Crear padrillo
  - Registrar peso de cerda
  - Ver gráfico de evolución
  - Comparar crecimiento
```

---

#### **SPRINT 4: Gestión de Pariciones (18/03 - 31/03)** [21 SP]

```yaml
Objetivo: Registrar partos con creación automática de cochinitos

Issues a crear:
  #32: Modelo Paricion
  #33: Trigger para crear cochinitos automáticamente
  #34: Trigger para actualizar estado de cerda
  #35: Service de registro de parto (lógica compleja)
  #36: API de Pariciones
  #37: Frontend: Modal de registro de parto
  #38: Frontend: Lista de pariciones
  #39: Frontend:  Detalle de parición con cochinitos
  #40: Validaciones de negocio
  #41: Tests completos

Entregables: 
  ✅ Registro de parto funcional
  ✅ Cochinitos se crean automáticamente
  ✅ Estado de cerda se actualiza
  ✅ Índice de parición incrementa
  ✅ Evento de destete se programa

Demo:
  - Registrar un parto
  - Mostrar cochinitos creados
  - Ver estado actualizado de cerda
  - Mostrar evento de destete programado
```

---

#### **SPRINT 5: Gestión de Cochinitos (01/04 - 14/04)** [21 SP]

```yaml
Objetivo: Seguimiento completo de cochinitos

Issues a crear:
  #42: Modelo Cochinito
  #43: API de Cochinitos con agrupaciones
  #44: Frontend: Lista de cochinitos
  #45: Frontend: Filtros y agrupaciones (camada, mes)
  #46: Frontend:  Detalle de cochinito
  #47: Funcionalidad:  Asignar arete
  #48: Funcionalidad: Registrar destete
  #49: Funcionalidad: Registrar venta
  #50: Gráfico de crecimiento por camada
  #51: Tests

Entregables:
  ✅ CRUD de cochinitos
  ✅ Asignación de arete único
  ✅ Registro de destete
  ✅ Registro de venta
  ✅ Agrupaciones funcionan
  ✅ Comparación de crecimiento

Demo:
  - Mostrar cochinitos de una camada
  - Asignar aretes
  - Registrar destete masivo
  - Registrar venta individual
  - Ver comparativa de crecimiento
```

---

#### **SPRINT 6: Gestión de Alimentación (15/04 - 28/04)** [21 SP]

```yaml
Objetivo: Control completo de alimentación

Issues a crear:
  #52: Modelo TipoAlimento
  #53:  CRUD de tipos de alimento
  #54: Modelo RegistroAlimentacion
  #55: API de alimentación (individual y grupal)
  #56: Frontend: Catálogo de alimentos
  #57: Frontend: Registro de alimentación
  #58: Frontend:  Historial por animal
  #59: Reporte de consumo por período
  #60: Cálculo de conversión alimenticia
  #61: Tests

Entregables:
  ✅ Catálogo de alimentos
  ✅ Registro individual y grupal
  ✅ Historial de alimentación
  ✅ Reportes de consumo
  ✅ Conversión alimenticia

Demo:
  - Crear tipo de alimento
  - Registrar alimentación individual
  - Registrar alimentación grupal
  - Ver consumo total del mes
  - Ver conversión alimenticia
```

---

#### **SPRINT 7: Gestión Sanitaria (29/04 - 12/05)** [21 SP]

```yaml
Objetivo: Control sanitario completo

Issues a crear:
  #62: Modelo TipoMedicamento
  #63: CRUD de medicamentos
  #64: Modelo RegistroSanitario
  #65: API de registros sanitarios
  #66: Frontend: Catálogo de medicamentos
  #67: Frontend:  Registro de aplicación
  #68: Frontend:  Calendario de vacunación
  #69: Alertas de refuerzos
  #70: Historial médico por animal
  #71: Exportar ficha médica a PDF
  #72: Tests

Entregables:
  ✅ Catálogo de medicamentos
  ✅ Registro de aplicaciones
  ✅ Calendario sanitario
  ✅ Alertas automáticas
  ✅ Historial completo
  ✅ Exportación a PDF

Demo:
  - Registrar vacuna
  - Mostrar calendario con próximas vacunas
  - Ver alertas de refuerzos
  - Exportar ficha médica
```

---

#### **SPRINT 8: Calendario y Dashboard (13/05 - 26/05)** [26 SP]

```yaml
Objetivo: Calendario de eventos y panel principal

Issues a crear:
  #73: Modelo EventoCalendario
  #74: API de eventos
  #75: Frontend: Vista de calendario
  #76: Frontend: Crear evento manual
  #77: Lógica para eventos automáticos
  #78: Actualización de estado de eventos
  #79: Dashboard con KPIs
  #80: Gráficos del dashboard
  #81: Actividad reciente
  #82: Alertas en dashboard
  #83: Tests

Entregables:
  ✅ Calendario funcional
  ✅ Eventos automáticos se crean
  ✅ Dashboard con KPIs
  ✅ Gráficos de resumen
  ✅ Alertas visibles

Demo:
  - Ver calendario del mes
  - Crear evento personalizado
  - Mostrar eventos automáticos
  - Ver dashboard completo
```

---

#### **SPRINT 9: Reportes (27/05 - 09/06)** [21 SP]

```yaml
Objetivo: Sistema completo de reportes

Issues a crear:
  #84: Reporte reproductivo por cerda
  #85: Comparativo de índices de parición
  #86: Reporte de crecimiento
  #87: Reporte económico
  #88: Reporte sanitario
  #89: Exportación a PDF
  #90: Exportación a Excel
  #91: Gráficos en reportes
  #92: Tests

Entregables:
  ✅ Todos los tipos de reportes
  ✅ Exportación funcional
  ✅ Gráficos incluidos
  ✅ Filtros funcionan

Demo:
  - Generar reporte reproductivo
  - Comparar cerdas
  - Exportar a PDF
  - Exportar a Excel
```

---

#### **SPRINT 10: Optimización y Testing (10/06 - 23/06)** [15 SP]

```yaml
Objetivo: Optimizar rendimiento y completar tests

Issues a crear: 
  #93: Optimizar queries con select_related
  #94: Implementar prefetch_related
  #95: Agregar índices faltantes en BD
  #96: Code splitting en frontend
  #97: Lazy loading de componentes
  #98: Mejoras de UX (loaders, mensajes)
  #99: Completar tests unitarios (>80% coverage)
  #100: Tests de integración
  #101: Tests E2E básicos (opcional)
  #102: Accesibilidad básica

Entregables:
  ✅ API responde en <500ms
  ✅ Cobertura de tests >80%
  ✅ No hay N+1 queries
  ✅ UX mejorada

Demo:
  - Mostrar tiempos de respuesta
  - Mostrar reporte de coverage
  - Navegar por la app (fluido)
```

---

#### **SPRINT 11: Correcciones y Documentación (24/06 - 07/07)** [10 SP]

```yaml
Objetivo: Resolver bugs y completar documentación

Issues a crear: 
  #103: Corregir bugs encontrados en testing
  #104: Documentar API (Swagger/OpenAPI)
  #105: Documentar código (docstrings)
  #106: Manual de usuario básico
  #107: Guía de instalación
  #108: Guía de contribución
  #109: Preparar ambiente de demo

Entregables:
  ✅ Bugs críticos resueltos
  ✅ API documentada
  ✅ Manual de usuario
  ✅ Guías completas

Demo:
  - Mostrar documentación de API
  - Recorrer manual de usuario
```

---

#### **SPRINT 12: Deploy y Capacitación (08/07 - 21/07)** [8 SP]

```yaml
Objetivo: Desplegar en producción y capacitar

Issues a crear:
  #110: Configurar servidor de producción
  #111: Configurar dominio y SSL
  #112: Deploy de backend
  #113: Deploy de frontend
  #114: Configurar backups automáticos
  #115: Monitoreo con Sentry
  #116: Preparar presentación final
  #117: Sesión de capacitación

Entregables:
  ✅ Sistema en producción
  ✅ HTTPS configurado
  ✅ Backups funcionando
  ✅ Monitoreo activo
  ✅ Usuarios capacitados

Demo:
  - Presentación final del sistema
  - Capacitación a usuarios finales
```

---

## 6. ROADMAP VISUAL

```
ENERO 2026                FEBRERO                  MARZO
├─────────────────────────┼───────────────────────┼──────────────────────┤
│ SPRINT 0              │ SPRINT 1              │ SPRINT 2             │
│ Infraestructura       │ Auth + Dueños         │ Cerdas               │
│                       │                       │                      │
└─────────────────────────┴───────────────────────┴──────────────────────┘

MARZO                    ABRIL                    MAYO
├─────────────────────────┼───────────────────────┼──────────────────────┤
│ SPRINT 3              │ SPRINT 4   SPRINT 5   │ SPRINT 6   SPRINT 7  │
│ Padrillos + Peso      │ Pariciones Cochinitos │ Alimentación Sanidad │
│                       │                       │                      │
└─────────────────────────┴───────────────────────┴──────────────────────┘

MAYO                     JUNIO                    JULIO
├─────────────────────────┼───────────────────────┼──────────────────────┤
│ SPRINT 8              │ SPRINT 9    SPRINT 10 │ SPRINT 11  SPRINT 12 │
│ Calendario+Dashboard  │ Reportes    Testing   │ Docs       Deploy    │
│                       │                       │                      │
└─────────────────────────┴───────────────────────┴──────────────────────┘

HITOS: 
🏁 Sprint 0:  Infraestructura lista
🏁 Sprint 2:  Módulo core (animales) funcional
🏁 Sprint 5:  Gestión reproductiva completa
🏁 Sprint 7:  Gestión sanitaria y alimentación
🏁 Sprint 9:  Reportes completos
🏁 Sprint 12: LANZAMIENTO v1.0
```

---

## 7. ESTIMACIONES Y CRONOGRAMA

### 7.1 Velocidad del Equipo

```yaml
Equipo:  2 desarrolladores full-stack
Horas por sprint:  80 horas (2 personas × 40h)
Velocidad estimada: 20 Story Points por sprint
Sprints totales: 12 sprints
Story Points totales: 245 SP

Cálculo:
  - 1 Story Point = ~4 horas de trabajo
  - Sprint de 2 semanas = 80 horas
  - Capacidad:  20 SP por sprint
```

### 7.2 Cronograma Detallado

```
┌──────────────────────────────────────────────────────────┐
│ FASE               │ SPRINTS │ DURACIÓN │ FECHA FIN      │
├──────────────────────────────────────────────────────────┤
│ Fase 1: Setup      │ 0       │ 2 sem    │ 03/02/2026     │
│ Fase 2: Core       │ 1-2     │ 4 sem    │ 03/03/2026     │
│ Fase 3: Animales   │ 3-5     │ 6 sem    │ 14/04/2026     │
│ Fase 4: Gestión    │ 6-7     │ 4 sem    │ 12/05/2026     │
│ Fase 5: Análisis   │ 8-9     │ 4 sem    │ 09/06/2026     │
│ Fase 6: Cierre     │ 10-12   │ 6 sem    │ 21/07/2026     │
└──────────────────────────────────────────────────────────┘

DURACIÓN TOTAL: 26 semanas (6 meses)
```

---

## 8. DEFINICIÓN DE HECHO (DoD)

### 8.1 Definition of Done para User Stories

```yaml
Una User Story se considera "DONE" cuando: 

Backend:
  ✅ Código implementado según especificación
  ✅ Models, Serializers, Views escritos
  ✅ Tests unitarios escritos y pasando (>80% coverage)
  ✅ Tests de integración pasando
  ✅ Documentación de API actualizada (docstrings)
  ✅ Code review aprobado
  ✅ Sin warnings de linter (flake8, black)
  ✅ Migraciones de BD creadas y probadas

Frontend:
  ✅ Componente implementado según diseño
  ✅ Responsive (mobile, tablet, desktop)
  ✅ Tests unitarios pasando
  ✅ Sin errores de ESLint
  ✅ Sin warnings en consola
  ✅ Accesibilidad básica (labels, contraste)
  ✅ Code review aprobado

General:
  ✅ Integración backend-frontend funcional
  ✅ Criterios de aceptación cumplidos
  ✅ Demo preparada para Sprint Review
  ✅ Documentación de usuario actualizada (si aplica)
  ✅ Merged a rama develop
  ✅ CI/CD pasa exitosamente
```

---

### 8.2 Definition of Done para Sprints

```yaml
Un Sprint se considera "DONE" cuando:

  ✅ Todas las User Stories del sprint están "DONE"
  ✅ Todos los tests pasando (backend + frontend)
  ✅ Coverage de tests mantenido o mejorado
  ✅ Sin bugs críticos abiertos
  ✅ Deploy en ambiente de desarrollo exitoso
  ✅ Demo realizada en Sprint Review
  ✅ Retrospectiva completada
  ✅ Product Backlog actualizado
  ✅ Rama del sprint merged a develop
```

---

### 8.3 Definition of Done para Releases

```yaml
Un Release (versión) se considera "DONE" cuando:

  ✅ Todos los sprints del release completados
  ✅ Todos los EPICs planificados implementados
  ✅ Tests E2E pasando
  ✅ Pruebas de aceptación de usuario (UAT) completadas
  ✅ Bugs críticos y altos resueltos
  ✅ Documentación completa (API + Usuario)
  ✅ Guía de instalación actualizada
  ✅ Changelog generado
  ✅ Deploy en ambiente de staging exitoso
  ✅ Deploy en producción exitoso
  ✅ Backups configurados y probados
  ✅ Monitoreo activo
  ✅ Capacitación a usuarios completada
```

---

## 9. RIESGOS Y MITIGACIÓN

### 9.1 Matriz de Riesgos

```
┌────────────────────────────────────────────────────────────────┐
│ ID │ RIESGO                    │ PROB │ IMPACTO │ MITIGACIÓN   │
├────────────────────────────────────────────────────────────────┤
│ R1 │ Requerimientos cambian    │ ALTA │ ALTO    │ Backlog flex │
│ R2 │ Problemas técnicos inesper│ MED  │ ALTO    │ Spikes, POCs │
│ R3 │ Estimaciones incorrectas  │ ALTA │ MEDIO   │ Re-estimar   │
│ R4 │ Falta de experiencia tech │ MED  │ MEDIO   │ Capacitación │
│ R5 │ Problemas de rendimiento  │ MED  │ ALTO    │ Sprint dedic │
│ R6 │ Bugs en producción        │ BAJA │ ALTO    │ Tests, QA    │
│ R7 │ Scope creep               │ ALTA │ ALTO    │ PO firme     │
│ R8 │ Disponibilidad del equipo │ BAJA │ ALTO    │ Comunicación │
└────────────────────────────────────────────────────────────────┘
```

### 9.2 Plan de Mitigación Detallado

#### **R1: Cambios en Requerimientos**
```yaml
Probabilidad: ALTA
Impacto: ALTO

Mitigación:
  - Mantener Product Backlog flexible
  - Priorizar constantemente
  - Comunicación frecuente con stakeholders
  - Sprints cortos (2 semanas) para adaptarse rápido

Contingencia:
  - Re-priorizar backlog
  - Mover features a v2.0
```

#### **R2: Problemas Técnicos Inesperados**
```yaml
Probabilidad:  MEDIA
Impacto:  ALTO

Mitigación: 
  - Sprint 0 dedicado a setup
  - Spikes técnicos cuando sea necesario
  - POCs para tecnologías nuevas
  - Documentación continua

Contingencia:
  - Timebox de 1 día para investigación
  - Buscar ayuda externa si es necesario
  - Considerar alternativas técnicas
```

#### **R3: Estim