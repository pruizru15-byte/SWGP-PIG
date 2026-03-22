import React, { useState, useEffect } from 'react';
import { MdClose, MdSave, MdMedicalServices, MdOutlineCategory, MdLocalOffer, MdOutlineDescription, MdSettingsInputComposite, MdOutlineTimer, MdAttachMoney } from 'react-icons/md';
import { BiLoaderAlt } from 'react-icons/bi';
import medicamentoService from '../../services/medicamentoService';
import toast from 'react-hot-toast';

const MedicamentoFormModal = ({ isOpen, onClose, initialData, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    nombre: '',
    categoria: 'vacuna',
    marca: '',
    principio_activo: '',
    dosis_recomendada: '',
    via_administracion: 'oral',
    periodo_retiro_dias: 0,
    precio_unitario: 0
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({
        nombre: '',
        categoria: 'vacuna',
        marca: '',
        principio_activo: '',
        dosis_recomendada: '',
        via_administracion: 'oral',
        periodo_retiro_dias: 0,
        precio_unitario: 0
      });
    }
  }, [initialData, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (initialData) {
        await medicamentoService.updateMedicamento(initialData.id, formData);
        toast.success('Medicamento actualizado correctamente');
      } else {
        await medicamentoService.createMedicamento(formData);
        toast.success('Medicamento registrado exitosamente');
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
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/20 backdrop-blur-sm transition-all duration-300 w-full h-full">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-premium overflow-hidden border border-slate-100 animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="bg-slate-50/50 border-b border-slate-100 px-8 py-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
              <MdMedicalServices size={28} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800">
                {initialData ? 'Editar Medicamento' : 'Nuevo Medicamento'}
              </h2>
              <p className="text-sm font-medium text-slate-500 mt-1">Catálogo Sanitario</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all">
            <MdClose size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 block mb-1">
                 Nombre del Medicamento
              </label>
              <input
                required
                type="text"
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none shadow-sm transition-all placeholder:text-slate-400"
                placeholder="Ej. Hierro Plus"
                value={formData.nombre}
                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 block mb-1">
                Categoría
              </label>
              <select
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none shadow-sm transition-all"
                value={formData.categoria}
                onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
              >
                <option value="vacuna">Vacuna</option>
                <option value="vitamina">Vitamina</option>
                <option value="antibiotico">Antibiótico</option>
                <option value="antiparasitario">Antiparasitario</option>
                <option value="hormona">Hormona</option>
                <option value="anestesico">Anestésico</option>
                <option value="otro">Otro</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 block mb-1">
                 Marca / Laboratorio
              </label>
              <input
                type="text"
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none shadow-sm transition-all placeholder:text-slate-400"
                placeholder="Ej. Zoetis"
                value={formData.marca}
                onChange={(e) => setFormData({ ...formData, marca: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 block mb-1">
                Principio Activo
              </label>
              <input
                type="text"
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none shadow-sm transition-all placeholder:text-slate-400"
                placeholder="Ej. Oxitocina"
                value={formData.principio_activo}
                onChange={(e) => setFormData({ ...formData, principio_activo: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 block mb-1">
                 Dosis Recomendada
              </label>
              <input
                type="text"
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none shadow-sm transition-all placeholder:text-slate-400"
                placeholder="Ej. 2ml por cada 10kg"
                value={formData.dosis_recomendada}
                onChange={(e) => setFormData({ ...formData, dosis_recomendada: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 block mb-1">
                 Vía de Administración
              </label>
              <select
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none shadow-sm transition-all"
                value={formData.via_administracion}
                onChange={(e) => setFormData({ ...formData, via_administracion: e.target.value })}
              >
                <option value="oral">Oral</option>
                <option value="inyectable_im">Inyectable IM</option>
                <option value="inyectable_sc">Inyectable SC</option>
                <option value="inyectable_iv">Inyectable IV</option>
                <option value="topica">Tópica</option>
                <option value="intranasal">Intranasal</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 block mb-1">
                 Retiro (Días)
              </label>
              <input
                type="number"
                min="0"
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none shadow-sm transition-all"
                value={formData.periodo_retiro_dias}
                onChange={(e) => setFormData({ ...formData, periodo_retiro_dias: parseInt(e.target.value) || 0 })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 block mb-1">
                 Precio Unitario
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none shadow-sm transition-all"
                value={formData.precio_unitario}
                onChange={(e) => setFormData({ ...formData, precio_unitario: parseFloat(e.target.value) || 0 })}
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
              className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-md shadow-indigo-200 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-70 disabled:pointer-events-none"
            >
              {loading ? (
                <>
                  <BiLoaderAlt className="animate-spin" size={20} />
                  Procesando...
                </>
              ) : (
                <>
                  <MdSave size={20} />
                  {initialData ? 'Actualizar Medicamento' : 'Guardar Medicamento'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MedicamentoFormModal;
