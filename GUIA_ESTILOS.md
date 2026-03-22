# Guía de Estilos y UI - Cristo Chanchos Frontend

Este documento resume los estilos, paleta de colores, animaciones, iconos y componentes reutilizables extraídos de los módulos principales (Dashboard, Madres, Sementales, Cochinitos) para mantener la consistencia visual en toda la aplicación.

## 1. Tipografía y Configuración Base
- **Fuente Principal:** `Outfit`, sans-serif.
- **Body Base:** `bg-[#F8FAFC] text-slate-600 antialiased`
- **Encabezados (H1-H6):** `text-slate-800` (con `tracking-tight` en títulos principales).

## 2. Paleta de Colores
El proyecto utiliza una estética "Premium", con fondos claros y acentos vibrantes basados en la paleta de Tailwind.

### Fondo y Superficies
- **Fondo de Aplicación:** `bg-[#F8FAFC]` (Gris azulado muy claro).
- **Tarjetas/Contenedores:** `bg-white` con bordes suaves `border-slate-100`.

### Color Primario (Brand)
La familia `indigo` está personalizada en `tailwind.config.js`:
- Botones principales: `bg-indigo-600 hover:bg-indigo-700`
- Sombras de acento: `shadow-indigo-200` (para botones) o `shadow-indigo-100` (para tarjetas oscuras).

### Colores de Estado y Categorías
Se utiliza el patrón clásico de Tailwind de combinar el fondo `50` o `100` con el texto `600` o `700` para componentes de estado:
- **Éxito / Confirmado:** `bg-emerald-50 text-emerald-600` o `bg-emerald-100 text-emerald-700`
- **Alerta / Crítico / Fallido:** `bg-red-50 text-red-600`
- **Advertencia / Atención:** `bg-amber-50 text-amber-600`
- **Informativo / En Curso:** `bg-indigo-100 text-indigo-700` o `bg-blue-50 text-blue-600`
- **Femenino (Madres):** `bg-pink-50 text-pink-600`
- **Masculino (Padrillos):** `bg-blue-100 text-blue-600` (Frecuentemente contrastado).

## 3. Disposición y Contenedores (Layout)
- **Contenedor Principal de Página:**
  ```html
  <div className="bg-[#F8FAFC] p-10 font-sans min-h-screen">
    <div className="max-w-7xl mx-auto">
      {/* Contenido */}
    </div>
  </div>
  ```
- **Encabezado de Página (Header):**
  ```html
  <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
    <div>
      <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Título</h1>
      <p className="text-slate-500 font-medium mt-1">Subtítulo descriptivo</p>
    </div>
    <!-- Botones de Acción -->
  </div>
  ```

## 4. Tarjetas (Cards)
El estilo "Premium" de las tarjetas usa bordes muy redondeados y sombras suaves. En el `index.css` global tienes la clase `.card-premium`, pero las clases de utilidad completas suelen ser:
- **Card Premium Estándar:** 
  `bg-white p-6 rounded-3xl shadow-premium border border-slate-100`
- **Card Interactiva (Hover):**
  `bg-white p-6 rounded-3xl shadow-premium border border-slate-100 transition-all duration-300 hover:shadow-lg hover:-translate-y-1`
- **Sombra Premium (definida en tailwind config):** `shadow-premium: '0 10px 40px -6px rgba(0, 0, 0, 0.08)'`

## 5. Botones y Controles
- **Botón Primario (Call to Action):**
  `flex items-center px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95`
- **Botón Secundario (Filtro/Fecha):**
  `flex items-center px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 transition-all`
- **Botones de Acción en Listas/Tablas:**
  `px-4 py-2 bg-emerald-50 text-emerald-600 rounded-lg text-xs font-bold hover:bg-emerald-100 transition-colors`

## 6. Buscadores e Inputs
El diseño es limpio, con un ligero anillo enfocado:
```html
<div className="relative flex-1 group w-full">
  <MdSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-2xl transition-colors group-focus-within:text-indigo-600" />
  <input 
    type="text" 
    placeholder="Buscar..." 
    className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium placeholder-slate-400 text-slate-800 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none transition-all shadow-sm"
  />
</div>
```

## 7. Iconos
La librería empleada es `react-icons`.
- **Set Principal:** `react-icons/md` (Material Design).
  - Ejemplos comunes: `MdAddCircle`, `MdSearch`, `MdFilterList`, `MdCalendarToday`, `MdChevronRight`.
  - Entidades: `MdFemale` (Madres), `MdMale` (Sementales), `MdChildCare` (Lechones/Cochinitos), `MdMedicalServices` (Sanidad), `MdInventory` (Alimento).
- **Set Secundario:** `react-icons/bi` (BoxIcons).
  - Principalmente usado para el loader: `BiLoaderAlt`.

## 8. Animaciones y Transiciones (Microinteracciones)
- **Efectos Hover en Elementos (Cards):** 
  `transition-all duration-300 hover:shadow-lg hover:-translate-y-1` (sombra extra y levitación).
- **Clic en Botones:** 
  `active:scale-95` (efecto de "hundimiento" al hacer clic).
- **Transiciones de color genéricas:**
  `transition-colors` (para estados de `hover` en textos y fondos de botones secundarios).
- **Carga (Loader):**
  `animate-spin` aplicado al icono `BiLoaderAlt`.

## 9. Badges / Etiquetas de Estado
Se emplean para denotar condiciones (crítico, en curso, finalizado).
- **Estructura Base:** `inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold`
- O también su variante de bloque: `px-2 py-1 rounded-lg text-xs font-bold uppercase`

---
*Nota: Reutiliza estas clases tal cual en los nuevos módulos para asegurar que cualquier añadido al proyecto (ej. Alimentación, Corrales) mantenga un aspecto consistente, premium y profesional, en línea con el Dashboard original.*
