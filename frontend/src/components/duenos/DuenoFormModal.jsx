import React, { useState, useEffect } from 'react';
import { MdClose, MdSave, MdPerson, MdCreditCard, MdPhone, MdEmail, MdLocationCity, MdHome, MdComment } from 'react-icons/md';
import { BiLoaderAlt } from 'react-icons/bi';
import duenoService from '../../services/duenoService';
import toast from 'react-hot-toast';

const FormField = ({ label, icon: Icon, children, className = "" }) => (
  <div className={`space-y-2 ${className}`}>
    <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
      <Icon size={14} className="text-indigo-300" />
      {label}
    </label>
    {children}
  </div>
);

const DuenoFormModal = ({ isOpen, onClose, initialData, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    nombre_completo: '',
    tipo_documento: 'DNI',
    numero_documento: '',
    telefono: '',
    correo: '',
    direccion: '',
    ciudad: '',
    observaciones: '',
    activo: 1
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({
        nombre_completo: '',
        tipo_documento: 'DNI',
        numero_documento: '',
        telefono: '',
        correo: '',
        direccion: '',
        ciudad: '',
        observaciones: '',
        activo: 1
      });
    }
  }, [initialData, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (initialData) {
        await duenoService.update(initialData.id, formData);
        toast.success('Dueño actualizado correctamente');
      } else {
        await duenoService.create(formData);
        toast.success('Dueño registrado exitosamente');
      }
      onSuccess();
      onClose();
    } catch (error) {
      const errorMsg = error.response?.data?.error || 'Error al procesar la solicitud';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity" aria-hidden="true" onClick={onClose}>
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"></div>
        </div>

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div className="inline-block align-bottom bg-white rounded-[32px] text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl w-full border border-slate-100">
          <div className="bg-white px-8 pt-8 pb-4 sm:p-10">
            {/* Header */}
            <div className="flex justify-between items-start mb-10">
              <div className="space-y-1">
                <h3 className="text-3xl font-bold text-slate-900 tracking-tight">
                  {initialData ? 'Editar' : 'Nuevo'} <span className="text-indigo-600">Dueño</span>
                </h3>
                <p className="text-slate-500 font-medium">
                  Socio o Propietario de animales en el sistema
                </p>
              </div>
              <button
                onClick={onClose}
                className="text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-2xl p-2.5 transition-all"
              >
                <MdClose size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Nombre Completo */}
                <div className="md:col-span-2 relative group">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Nombre Completo *</label>
                  <div className="relative">
                    <MdPerson className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xl transition-colors group-focus-within:text-indigo-600" />
                    <input
                      type="text"
                      required
                      value={formData.nombre_completo}
                      onChange={(e) => setFormData({ ...formData, nombre_completo: e.target.value })}
                      className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none transition-all shadow-sm"
                      placeholder="Ej. Juan Pérez"
                    />
                  </div>
                </div>

                {/* Tipo Documento */}
                <div className="relative group">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Tipo Doc. *</label>
                  <div className="relative">
                    <MdCreditCard className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xl transition-colors group-focus-within:text-indigo-600" />
                    <select
                      value={formData.tipo_documento}
                      onChange={(e) => setFormData({ ...formData, tipo_documento: e.target.value })}
                      className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none transition-all shadow-sm appearance-none"
                    >
                      <option value="DNI">DNI (Persona)</option>
                      <option value="RUC">RUC (Empresa)</option>
                      <option value="CE">C.E.</option>
                      <option value="PASAPORTE">Pasaporte</option>
                    </select>
                  </div>
                </div>

                {/* Número Documento */}
                <div className="relative group">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Número Doc. *</label>
                  <div className="relative">
                    <MdCreditCard className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xl transition-colors group-focus-within:text-indigo-600" />
                    <input
                      type="text"
                      required
                      value={formData.numero_documento}
                      onChange={(e) => setFormData({ ...formData, numero_documento: e.target.value })}
                      className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none transition-all shadow-sm"
                      placeholder="Ej. 70123456"
                    />
                  </div>
                </div>

                {/* Teléfono */}
                <div className="relative group">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Teléfono</label>
                  <div className="relative">
                    <MdPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xl transition-colors group-focus-within:text-indigo-600" />
                    <input
                      type="text"
                      value={formData.telefono}
                      onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                      className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none transition-all shadow-sm"
                      placeholder="987 654 321"
                    />
                  </div>
                </div>

                {/* Correo */}
                <div className="relative group">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Correo</label>
                  <div className="relative">
                    <MdEmail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xl transition-colors group-focus-within:text-indigo-600" />
                    <input
                      type="email"
                      value={formData.correo}
                      onChange={(e) => setFormData({ ...formData, correo: e.target.value })}
                      className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none transition-all shadow-sm"
                      placeholder="correo@ejemplo.com"
                    />
                  </div>
                </div>

                {/* Ciudad */}
                <div className="relative group">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Ciudad</label>
                  <div className="relative">
                    <MdLocationCity className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xl transition-colors group-focus-within:text-indigo-600" />
                    <input
                      type="text"
                      value={formData.ciudad}
                      onChange={(e) => setFormData({ ...formData, ciudad: e.target.value })}
                      className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none transition-all shadow-sm"
                      placeholder="Ej. Lima"
                    />
                  </div>
                </div>

                {/* Dirección */}
                <div className="md:col-span-2 relative group">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Dirección</label>
                  <div className="relative">
                    <MdHome className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xl transition-colors group-focus-within:text-indigo-600" />
                    <input
                      type="text"
                      value={formData.direccion}
                      onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                      className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none transition-all shadow-sm"
                      placeholder="Calle Las Flores 123"
                    />
                  </div>
                </div>

                {/* Observaciones */}
                <div className="md:col-span-3 relative group">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Observaciones</label>
                  <div className="relative">
                    <MdComment className="absolute left-4 top-4 text-slate-400 text-xl transition-colors group-focus-within:text-indigo-600" />
                    <textarea
                      rows="3"
                      value={formData.observaciones}
                      onChange={(e) => setFormData({ ...formData, observaciones: e.target.value })}
                      className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none transition-all shadow-sm resize-none"
                      placeholder="Notas adicionales..."
                    />
                  </div>
                </div>
              </div>

              {/* Botones de Acción */}
              <div className="pt-8 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all active:scale-95"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center gap-2 px-8 py-3 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100"
                >
                  {loading ? (
                    <BiLoaderAlt className="animate-spin text-xl" />
                  ) : (
                    <>
                      <MdSave size={18} />
                      {initialData ? 'Guardar Cambios' : 'Registrar Dueño'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DuenoFormModal;
