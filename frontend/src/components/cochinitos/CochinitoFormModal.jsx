import React, { useState, useEffect } from 'react';
import { MdClose, MdSave, MdChildCare, MdScale, MdFemale, MdMale } from 'react-icons/md';
import api from '../../services/api';
import toast from 'react-hot-toast';

const CochinitoFormModal = ({ isOpen, onClose, onSuccess, initialData }) => {
  const [formData, setFormData] = useState({
    arete: '',
    cerda_id: '',
    fecha_nacimiento: new Date().toISOString().split('T')[0],
    peso_nacimiento: 1.5,
    sexo: 'macho',
    observaciones: '',
    procedencia: 'Granja Ruest'
  });
  const [loading, setLoading] = useState(false);
  const [cerdas, setCerdas] = useState([]);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData({
          arete: initialData.arete || '',
          cerda_id: initialData.cerda_id || '',
          fecha_nacimiento: initialData.fecha_nacimiento || '',
          peso_nacimiento: initialData.peso_nacimiento || 1.5,
          sexo: initialData.sexo || 'macho',
          observaciones: initialData.observaciones || '',
          procedencia: initialData.procedencia || 'Granja Ruest'
        });
      } else {
        setFormData({
          arete: '',
          cerda_id: '',
          fecha_nacimiento: new Date().toISOString().split('T')[0],
          peso_nacimiento: 1.5,
          sexo: 'macho',
          observaciones: '',
          procedencia: 'Granja Ruest'
        });
      }
      fetchCerdas();
    }
  }, [isOpen, initialData]);

  const fetchCerdas = async () => {
    try {
      const response = await api.get('/cerdas');
      // Si el endpoint /cerdas devuelve paginación, ajustamos
      const data = response.data.data || response.data;
      setCerdas(data);
    } catch (error) {
      console.error('Error fetching cerdas:', error);
    }
  };

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (initialData) {
        await api.put(`/cochinitos/${initialData.id}`, formData);
        toast.success('Lechón actualizado correctamente');
      } else {
        await api.post('/cochinitos', formData);
        toast.success('Lechón registrado correctamente');
      }
      onSuccess();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error al guardar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/20 backdrop-blur-sm">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-premium border border-slate-100 overflow-hidden animate-in fade-in zoom-in duration-300">
        <div className="bg-slate-50/50 border-b border-slate-100 px-8 py-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
              <MdChildCare size={28} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800">
                {initialData ? 'Editar Perfil' : 'Nuevo Registro de Lechón'}
              </h2>
              <p className="text-sm font-medium text-slate-500 mt-1">Información básica y filiación</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all">
            <MdClose size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[75vh] overflow-y-auto scrollbar-hide">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-xs font-bold text-slate-600 mb-2 block">Identificación (Arete)</label>
              <input 
                type="text" required
                placeholder="Ejem: L-772-001"
                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-sm"
                value={formData.arete}
                onChange={(e) => setFormData({...formData, arete: e.target.value})}
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 mb-2 block">Procedencia / Origen</label>
              <select 
                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all cursor-pointer shadow-sm"
                value={formData.procedencia}
                onChange={(e) => setFormData({...formData, procedencia: e.target.value, cerda_id: e.target.value === 'Otra Granja' ? '' : formData.cerda_id})}
              >
                <option value="Granja Ruest">Granja Ruest (Interno)</option>
                <option value="Otra Granja">Otra Granja (Externo / Comprado)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 mb-2 block">Madre {formData.procedencia === 'Granja Ruest' && '*'}</label>
              <select 
                required={formData.procedencia === 'Granja Ruest'}
                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all cursor-pointer shadow-sm"
                value={formData.cerda_id}
                onChange={(e) => setFormData({...formData, cerda_id: e.target.value})}
              >
                <option value="">{formData.procedencia === 'Granja Ruest' ? 'Seleccionar Madre' : 'Sin Madre Registrada'}</option>
                {cerdas.map(c => (
                  <option key={c.id} value={c.id}>{c.nombre} (#{c.arete})</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-xs font-bold text-slate-600 mb-2 block">Fecha de Nacimiento</label>
              <input 
                type="date" required
                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-sm"
                value={formData.fecha_nacimiento}
                onChange={(e) => setFormData({...formData, fecha_nacimiento: e.target.value})}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-600 mb-2 block">Sexo</label>
                <div className="flex bg-slate-100/50 p-1 rounded-xl h-[48px] border border-slate-200">
                  <button 
                    type="button"
                    onClick={() => setFormData({...formData, sexo: 'macho'})}
                    className={`flex-1 flex items-center justify-center gap-2 rounded-lg text-xs font-bold transition-all ${formData.sexo === 'macho' ? 'bg-white text-indigo-600 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    <MdMale size={16} /> Macho
                  </button>
                  <button 
                    type="button"
                    onClick={() => setFormData({...formData, sexo: 'hembra'})}
                    className={`flex-1 flex items-center justify-center gap-2 rounded-lg text-xs font-bold transition-all ${formData.sexo === 'hembra' ? 'bg-white text-pink-600 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    <MdFemale size={16} /> Hembra
                  </button>
                </div>
              </div>
              {!initialData && (
                <div>
                  <label className="text-xs font-bold text-slate-600 mb-2 block">Peso (Kg)</label>
                  <input 
                    type="number" step="0.1" required
                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-sm"
                    value={formData.peso_nacimiento}
                    onChange={(e) => setFormData({...formData, peso_nacimiento: parseFloat(e.target.value) || 0})}
                  />
                </div>
              )}
              {initialData && (
                <div>
                    <label className="text-xs font-bold text-slate-600 mb-2 block">Estado</label>
                    <select 
                      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all cursor-pointer shadow-sm"
                      value={formData.estado}
                      onChange={(e) => setFormData({...formData, estado: e.target.value})}
                    >
                      <option value="lactando">Lactando</option>
                      <option value="destetado">Destetado</option>
                      <option value="crecimiento">Crecimiento</option>
                      <option value="engorde">Engorde</option>
                      <option value="vendido">Vendido</option>
                      <option value="muerto">Muerto</option>
                    </select>
                </div>
              )}
            </div>
          </div>

          <div>
             <label className="text-xs font-bold text-slate-600 mb-2 block">Observaciones</label>
             <textarea 
                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all resize-none h-24 shadow-sm"
                value={formData.observaciones}
                onChange={(e) => setFormData({...formData, observaciones: e.target.value})}
             ></textarea>
          </div>

          <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-100">
            <button 
              type="button" onClick={onClose}
              className="px-6 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 transition-all shadow-sm active:scale-95"
            >
              Cancelar
            </button>
            <button 
              type="submit" disabled={loading}
              className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-md shadow-indigo-200 hover:bg-indigo-700 active:scale-95 transition-all flex items-center gap-2"
            >
              {loading ? 'Guardando...' : <><MdSave size={18} /> {initialData ? 'Actualizar' : 'Guardar'}</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CochinitoFormModal;
