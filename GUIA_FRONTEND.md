# Guía de Arquitectura Frontend - Cristo Chanchos

Este documento detalla cómo está estructurado el lado del cliente (Frontend) construido con **React** y **Tailwind CSS**. Está diseñado para que cualquier desarrollador entienda el flujo y sepa exactamente dónde insertar nuevos módulos.

---

## 1. Estructura de Directorios Principal (`frontend/src/`)

- **`assets/`**: Imágenes estáticas o logos.
- **`components/`**: Componentes reutilizables de UI.
  - `layout/`: Contiene `MainLayout.jsx` (Sidebar y Header).
  - `[modulo]/`: (Ej. `cerdas/`, `sanidad/`) Subcarpetas con Modales (formularios) o tarjetas específicas.
- **`pages/`**: Vistas completas que representan una ruta URL (ej. `MadresPage.jsx`, `PelaPage.jsx`). Cada nuevo módulo principal debe tener su archivo aquí.
- **`services/`**: Archivos que manejan la comunicación HTTP con el backend usando Axios (`api.js`, `pelaService.js`). Aislar esto mantiene las páginas limpias.
- **`App.jsx`**: Punto de entrada de las rutas. Define qué URL carga qué componente `Page`.
- **`main.jsx`**: Archivo de arranque de React. Renderiza `App` dentro de `BrowserRouter`.
- **`index.css`**: Configuración global de Tailwind (directivas `@tailwind` y clases base personalizadas como `.scrollbar-hide`).

---

## 2. Bibliotecas y Ecosistema Utilizado

Al integrar un nuevo módulo, emplea estas librerías que ya están configuradas:

- **Estilos:** `Tailwind CSS`. Todo el layout usa utilidades de Tailwind (clases).
- **Iconos:** `react-icons/md` (Material Design) y `react-icons/bi` (BoxIcons para el loader `BiLoaderAlt`).
- **Navegación:** `react-router-dom` (`useNavigate`, `useLocation`, `Link`).
- **Modales Rápidos y Alertas:** `sweetalert2` (`Swal.fire`). Ideal para confirmar acciones de borrado o formularios pequeños inyectando HTML.
- **Notificaciones Toast:** `react-hot-toast` (`toast.success('Mensaje')`).
- **Gráficos (Dashboard):** `recharts`.

---

## 3. ¿Cómo funciona el Enrutamiento (Router)?

Toda la navegación está centralizada en `src/App.jsx`.

1. **Rutas Públicas vs Protegidas:**
   El componente `<ProtectedRoute>` intercepta la carga. Si el usuario no tiene un `token` en su `localStorage`, es enviado automáticamente a `/login`.
2. **Uso de MainLayout:**
   Para las pantallas del dashboard, las rutas se envuelven en `<MainLayout>`. Este componente dibuja la barra lateral (Sidebar) y la cabecera, y renderiza la página actual dentro de su etiqueta `<main className="flex-1 overflow-y-auto">`.

---

## 4. Paso a Paso: Integrar un Nuevo Módulo Frontend

Si vas a agregar un módulo llamado **"Almacén"** (`/almacen`), sigue esta receta exacta:

### Paso 1: Crear el Servicio de Datos
*Crea `src/services/almacenService.js`*
```javascript
import api from './api';

const almacenService = {
  getAll: async () => {
    const response = await api.get('/almacen');
    return response.data;
  },
  // create, update, delete...
};
export default almacenService;
```

### Paso 2: Crear la Página
*Crea `src/pages/AlmacenPage.jsx`*
- Respeta la estructura visual basada en la `GUIA_ESTILOS.md` (Fondo gris claro `bg-[#F8FAFC]`, maxWidth `max-w-7xl`, tarjetas `rounded-3xl shadow-premium`, tipografías legibles).
```jsx
import React, { useState, useEffect } from 'react';
import { MdInventory, MdAdd } from 'react-icons/md';
import { BiLoaderAlt } from 'react-icons/bi';
import almacenService from '../services/almacenService';

const AlmacenPage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await almacenService.getAll();
        setItems(data);
      } catch (error) {
        console.error("Error", error);
      } finally {
         setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="bg-[#F8FAFC] p-4 md:p-10 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Cabecera */}
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
              <MdInventory className="text-indigo-600" /> Almacén General
            </h1>
            <p className="text-slate-500 font-medium mt-1">Gestión de inventario de equipos y materiales</p>
          </div>
          <button className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-200">
            <MdAdd /> Nuevo Ítem
          </button>
        </div>

        {/* Contenedor Principal (Tarjeta Premium) */}
        <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-premium">
            {loading ? <BiLoaderAlt className="animate-spin text-indigo-500 mx-auto text-3xl" /> : 
             <div>Renderizar lista aquí...</div>}
        </div>
      </div>
    </div>
  );
};

export default AlmacenPage;
```

### Paso 3: Registrar la Ruta en App.jsx
Abre `src/App.jsx` y añade el componente dentro de tus `<Routes>` protegidas:
```jsx
import AlmacenPage from './pages/AlmacenPage';

// Dentro del return, junto a las otras rutas:
<Route path="/almacen" element={
  <ProtectedRoute>
    <MainLayout>
      <AlmacenPage />
    </MainLayout>
  </ProtectedRoute>
} />
```

### Paso 4: Añadir el Enlace en el Menú Lateral
Abre `src/components/layout/MainLayout.jsx`.
En la zona del elemento `<nav>`, agrega un nuevo `<SidebarItem>`:
```jsx
// Cerca de los imports:
import { MdInventory } from 'react-icons/md'; // verifica que el icono sea coherente

// Dentro del <nav>:
<SidebarItem icon={<MdInventory size={22} />} label="Almacén General" href="/almacen" isCollapsed={isCollapsed} />
```

---

## 5. Patrón de Diseño para Formularios
Para evitar sobrecargar la navegación, en este proyecto se utilizan **dos estilos principales** para formularios de creación/edición de registros:

### Opcíon A: Modales React Puros (Para alta complejidad)
Si el formulario es grande (como `MadreFormModal.jsx`):
- Se construye un componente `<MiModuloModal isOpen={isOpen} onClose={...} />`.
- Se usa renderizado condicional con backgrounds transparentes (`bg-slate-900/40 backdrop-blur-sm`).

### Opción B: SweetAlert2 Inyectando HTML (Para rapidez y baja o media complejidad)
Utilizado fuertemente en el módulo de Pela (`PelaPage.jsx`). Es excelente para formularios rápidos de un par de inputs, insertando clases de Tailwind en la propiedad `html` del `Swal.fire`.

```javascript
import Swal from 'sweetalert2';

const handleCreate = async () => {
    const { value: formValues } = await Swal.fire({
      title: `<h2 class="text-2xl font-bold text-slate-800">Nuevo <span class="text-indigo-600">Registro</span></h2>`,
      html: `
        <div class="text-left mt-4">
          <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Nombre</label>
          <input id="swal-input-nombre" class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-indigo-500/10">
        </div>
      `,
      showCancelButton: true,
      confirmButtonColor: '#4f46e5',
      customClass: {
        popup: 'rounded-[2rem] border-none shadow-2xl',
        confirmButton: 'px-8 py-3 rounded-xl font-bold text-sm',
        cancelButton: 'px-8 py-3 rounded-xl font-bold text-sm'
      },
      preConfirm: () => {
        return {
           nombre: document.getElementById('swal-input-nombre').value
        }
      }
    });

    if (formValues) {
        // Enviar a api usando: await almacenService.create(formValues)
    }
}
```

Con esta arquitectura y herramientas, la adición de módulos es mecánica, rápida, y garantiza que todas las nuevas vistas mantendrán la consistencia de estilos premium de inmediato.
