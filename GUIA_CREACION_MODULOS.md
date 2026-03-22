# Guía de Arquitectura y Creación de Módulos - Cristo Chanchos

Este documento explica cómo funciona la comunicación entre las capas de la aplicación y sirve como guía estandarizada paso a paso para añadir nuevos módulos al sistema en el futuro.

---

## 1. Arquitectura y Flujo de Datos

El proyecto sigue una arquitectura Cliente-Servidor clásica (SPA + API Rest) con las siguientes tecnologías:

- **Frontend (Cliente):** React.js + TailwindCSS + SweetAlert2.
- **Comunicación HTTP:** Axios (mediante servicios aislados).
- **Backend (API):** Node.js con Express.
- **Base de Datos:** SQLite (mediante la librería `better-sqlite3`).

### Secuencia de Comunicación (Ej. Obtener Lista)
1. **UI (React Page):** Un componente como `PelaPage.jsx` se monta y ejecuta un `useEffect`.
2. **Servicio (Axios):** El componente llama a un método de servicio (ej. `api.get('/pela')` o `pelaService.getAll()`).
3. **Router (Express):** La petición HTTP llega a Node.js. El `authMiddleware` valida el token JWT, y el router dirige a la ruta `/api/pela`.
4. **Controller (Node.js):** El `pelaController.getAll` recibe el Request.
5. **Database (SQLite):** El controlador ejecuta un query SQL crudo usando `db.prepare('SELECT * FROM pelas').all()`.
6. **Respuesta:** Los datos vuelven como JSON al frontend, donde React actualiza el `useState()` y redibuja la interfaz.

---

## 2. Secuencia Limpia para Agregar un Nuevo Módulo

Supongamos que queremos crear un módulo llamado **"Vacunas"**. Sigue estrictamente este orden para mantener el estándar del proyecto.

### FASE 1: BASE DE DATOS Y BACKEND

#### Paso 1.1: Crear la Tabla (Base de Datos)
Debes crear la estructura en tu esquema inicial o ejecutando el SQL directamente en tu cliente SQLite:
```sql
CREATE TABLE vacunas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    estado VARCHAR(20) DEFAULT 'activo',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Paso 1.2: Crear el Controlador (`backend/src/controllers/vacunaController.js`)
Aquí reside la lógica de negocio y las consultas SQL usando `better-sqlite3`.
```javascript
const db = require('../config/database');

exports.getAll = (req, res) => {
    try {
        const query = `SELECT * FROM vacunas ORDER BY created_at DESC`;
        const vacunas = db.prepare(query).all();
        res.json(vacunas);
    } catch (error) {
        console.error('Error al obtener vacunas:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

exports.create = (req, res) => {
    try {
        const { nombre, descripcion } = req.body;
        const stmt = db.prepare(`INSERT INTO vacunas (nombre, descripcion) VALUES (?, ?)`);
        const info = stmt.run(nombre, descripcion);
        
        res.status(201).json({ message: 'Vacuna creada', id: info.lastInsertRowid });
    } catch (error) {
        res.status(500).json({ error: 'Error al crear vacuna' });
    }
};
// Agregar implementaciones de update, delete, getById...
```

#### Paso 1.3: Crear las Rutas (`backend/src/routes/vacunaRoutes.js`)
Enlaza los endpoints con los controladores y protege las rutas si es necesario.
```javascript
const express = require('express');
const router = express.Router();
const vacunaController = require('../controllers/vacunaController');
const authMiddleware = require('../middlewares/authMiddleware');

router.use(authMiddleware); // Protege todas las rutas de este módulo

router.get('/', vacunaController.getAll);
router.post('/', vacunaController.create);
// router.put('/:id', vacunaController.update);
// router.delete('/:id', vacunaController.delete);

module.exports = router;
```

#### Paso 1.4: Registrar la Ruta en el Servidor (`backend/src/server.js`)
Añade el prefijo general del módulo.
```javascript
const vacunaRoutes = require('./routes/vacunaRoutes');
// ...
app.use('/api/vacunas', vacunaRoutes);
```

---

### FASE 2: FRONTEND

#### Paso 2.1: Crear el Servicio (`frontend/src/services/vacunaService.js` o usando `api.js` directo)
Es buena práctica abstraer las llamadas a la API.
```javascript
import api from './api';

const vacunaService = {
  getAll: async () => {
    const response = await api.get('/vacunas');
    return response.data;
  },
  create: async (data) => {
    const response = await api.post('/vacunas', data);
    return response.data;
  }
};

export default vacunaService;
```

#### Paso 2.2: Crear Componente/Modal (Opcional)
Sigue los patrones de diseño (Tailwind/SweetAlert2) de la `GUIA_ESTILOS.md` para los formularios de creación/edición. Puedes aislarlo en `src/components/vacunas/VacunaFormModal.jsx` o disparar `Swal.fire` desde la misma página.

#### Paso 2.3: Crear la Página Principal (`frontend/src/pages/VacunasPage.jsx`)
Esta es la vista donde centralizas el listado y botones de acción.
```jsx
import React, { useState, useEffect } from 'react';
import { MdAdd, MdMedicalServices } from 'react-icons/md';
import { BiLoaderAlt } from 'react-icons/bi';
import vacunaService from '../services/vacunaService';

const VacunasPage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchVacunas = async () => {
    setLoading(true);
    try {
      const response = await vacunaService.getAll();
      setData(response);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVacunas();
  }, []);

  return (
    <div className="bg-[#F8FAFC] p-4 md:p-10 font-sans min-h-screen relative">
      <div className="max-w-7xl mx-auto">
        {/* Cabecera Premium */}
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
              <MdMedicalServices className="text-indigo-600" /> Vacunas
            </h1>
            <p className="text-slate-500 font-medium">Gestión del catálogo de vacunas</p>
          </div>
          <button className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95">
            <MdAdd /> Nueva Vacuna
          </button>
        </div>

        {/* Listado / Tabla */}
        <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-premium">
            {loading ? (
                <BiLoaderAlt className="animate-spin text-indigo-500 text-3xl mx-auto" />
            ) : (
                /* Iterar datos aquí (data.map) siguiendo GUIA_ESTILOS.md */
                <div>Listado de {data.length} vacunas</div>
            )}
        </div>
      </div>
    </div>
  );
};

export default VacunasPage;
```

#### Paso 2.4: Registrar Rutas y Menú
1. **En `App.jsx`:** Importa `VacunasPage` y añádela dentro del `<Routes>` envuelto en tu `<MainLayout>`.
   ```jsx
   <Route path="/vacunas" element={<PrivateRoute><VacunasPage /></PrivateRoute>} />
   ```
2. **En el Sidebar (`MainLayout.jsx`):** Agrega el link al menú lateral para que los usuarios puedan llegar.
   ```jsx
   <NavLink to="/vacunas" className={({isActive}) => isActive ? "..." : "..."}>
      <MdMedicalServices /> Vacunas
   </NavLink>
   ```

---

Con estos pasos aseguras que cualquier módulo nuevo encaje perfectamente con la inyección de dependencias actual, la autenticación JWT por middleware, y la identidad visual de la aplicación.
