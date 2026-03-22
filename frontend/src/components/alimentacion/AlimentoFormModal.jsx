import React, { useState, useEffect } from 'react';
import { MdClose, MdSave, MdRestaurant } from 'react-icons/md';
import { BiLoaderAlt } from 'react-icons/bi';
import alimentoService from '../../services/alimentoService';
import proveedorService from '../../services/proveedorService';
import toast from 'react-hot-toast';

const AlimentoFormModal = ({ isOpen, onClose, initialData, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [proveedores, setProveedores] = useState([]);
  const [formData, setFormData] = useState({
    nombre: '',
    marca: '',
    categoria: 'inicio',
    porcentaje_proteina: 0,
    energia_kcal: 0,
    proveedor: '',
    precio_unitario: 0,
    unidad_medida: 'kg'
  });

  useEffect(() => {
    if (isOpen) {
      fetchProveedores();
    }
  }, [isOpen]);

  const fetchProveedores = async () => {
    try {
      const data = await proveedorService.getAll();
      setProveedores(data);
    } catch (error) {
      console.error("Error cargando proveedores:", error);
    }
  };

  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
        proveedor: initialData.proveedor || ''
      });
    } else {
      setFormData({
        nombre: '',
        marca: '',
        categoria: 'inicio',
        porcentaje_proteina: 0,
        energia_kcal: 0,
        proveedor: '',
        precio_unitario: 0,
        unidad_medida: 'kg'
      });
    }
  }, [initialData, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (initialData) {
        await alimentoService.updateAlimento(initialData.id, formData);
        toast.success('Alimento actualizado correctamente');
      } else {
        await alimentoService.createAlimento(formData);
        toast.success('Alimento registrado exitosamente');
      }
      onSuccess();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error al procesar la solicitud');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/20 backdrop-blur-sm transition-all duration-300 w-full h-full">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-premium overflow-hidden border border-slate-100 animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="bg-slate-50/50 border-b border-slate-100 px-8 py-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
              <MdRestaurant size={28} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800">
                {initialData ? 'Editar Alimento' : 'Nuevo Alimento'}
              </h2>
              <p className="text-sm font-medium text-slate-500 mt-1">Gestión de Alimentación</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all">
            <MdClose size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto scrollbar-hide">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 block mb-1">
                 Nombre del Alimento
              </label>
              <input
                required
                type="text"
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none shadow-sm transition-all placeholder:text-slate-400"
                placeholder="Ej. Purina Engorde"
                value={formData.nombre}
                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 block mb-1">
                 Categoría
              </label>
              <select
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none shadow-sm transition-all appearance-none cursor-pointer"
                value={formData.categoria}
                onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
              >
                <option value="inicio">Inicio</option>
                <option value="crecimiento">Crecimiento</option>
                <option value="engorde">Engorde</option>
                <option value="gestacion">Gestación</option>
                <option value="lactancia">Lactancia</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 block mb-1">
                 Marca
              </label>
              <input
                type="text"
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none shadow-sm transition-all placeholder:text-slate-400"
                placeholder="Ej. Purina"
                value={formData.marca}
                onChange={(e) => setFormData({ ...formData, marca: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 block mb-1">
                 Proveedor
              </label>
              <select
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none shadow-sm transition-all appearance-none cursor-pointer"
                value={formData.proveedor}
                onChange={(e) => setFormData({ ...formData, proveedor: e.target.value })}
              >
                <option value="">Seleccione un proveedor</option>
                {proveedores.map(p => (
                  <option key={p.id} value={p.razon_social}>{p.razon_social}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 block mb-1">
                 Proteína (%)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none shadow-sm transition-all"
                value={formData.porcentaje_proteina}
                onChange={(e) => setFormData({ ...formData, porcentaje_proteina: parseFloat(e.target.value) || 0 })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 block mb-1">
                 Energía (kcal/kg)
              </label>
              <input
                type="number"
                min="0"
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none shadow-sm transition-all"
                value={formData.energia_kcal}
                onChange={(e) => setFormData({ ...formData, energia_kcal: parseFloat(e.target.value) || 0 })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 block mb-1">
                 Precio Unitario
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none shadow-sm transition-all"
                value={formData.precio_unitario}
                onChange={(e) => setFormData({ ...formData, precio_unitario: parseFloat(e.target.value) || 0 })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 block mb-1">
                 Unidad de Medida
              </label>
              <input
                type="text"
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none shadow-sm transition-all placeholder:text-slate-400"
                placeholder="kg, lb, saco, etc."
                value={formData.unidad_medida}
                onChange={(e) => setFormData({ ...formData, unidad_medida: e.target.value })}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-200">
            <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 transition-all shadow-sm active:scale-95"
            >
                Cancelar
            </button>
            <button
              disabled={loading}
              type="submit"
              className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-70 disabled:pointer-events-none"
            >
              {loading ? (
                <>
                  <BiLoaderAlt className="animate-spin" size={20} />
                  Procesando...
                </>
              ) : (
                <>
                  <MdSave size={20} />
                  {initialData ? 'Actualizar Alimento' : 'Guardar Alimento'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AlimentoFormModal;
