import React, { useState, useEffect } from 'react';
import { MdClose, MdSave, MdRestaurant, MdOutlineCategory, MdCalendarToday, MdGroups, MdOutlineDescription, MdHistory, MdScale, MdSearch, MdCheckCircle, MdRadioButtonUnchecked } from 'react-icons/md';
import { BiLoaderAlt } from 'react-icons/bi';
import alimentacionService from '../../services/alimentacionService';
import alimentoService from '../../services/alimentoService';
import api from '../../services/api';
import toast from 'react-hot-toast';

const AlimentacionFormModal = ({ isOpen, onClose, initialData, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [alimentos, setAlimentos] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [formData, setFormData] = useState({
    tipo_animal: 'cerda',
    animal_id: '',
    tipo_alimento_id: '',
    fecha_alimentacion: new Date().toISOString().split('T')[0],
    cantidad: '',
    frecuencia: 'dos_veces_dia',
    descripcion_grupo: '',
    numero_animales: '',
    observaciones: '',
    kg_unitario: ''
  });
  const [selectedAnimals, setSelectedAnimals] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (isOpen) {
      fetchAlimentos();
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
        if (formData.tipo_animal === 'grupo') {
            // Default to cochinitos if group
            fetchAnimals('cochinito');
        } else {
            fetchAnimals(formData.tipo_animal);
        }
    } else {
        setAnimals([]);
        setSelectedAnimals([]);
    }
  }, [formData.tipo_animal, isOpen]);

  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
        animal_id: initialData.animal_id || '',
        descripcion_grupo: initialData.descripcion_grupo || '',
        numero_animales: initialData.numero_animales || '',
        observaciones: initialData.observaciones || ''
      });
    } else {
      setFormData({
        tipo_animal: 'cerda',
        animal_id: '',
        tipo_alimento_id: '',
        fecha_alimentacion: new Date().toISOString().split('T')[0],
        cantidad: '',
        frecuencia: 'dos_veces_dia',
        descripcion_grupo: '',
        numero_animales: '',
        observaciones: ''
      });
    }
  }, [initialData, isOpen]);

  const fetchAlimentos = async () => {
    try {
      const data = await alimentoService.getAlimentos();
      setAlimentos(data);
    } catch (error) {
      toast.error('Error al cargar alimentos');
    }
  };

  const fetchAnimals = async (type) => {
    try {
      let endpoint = '';
      if (type === 'cerda') endpoint = '/cerdas';
      else if (type === 'padrillo') endpoint = '/padrillos';
      else if (type === 'cochinito') endpoint = '/cochinitos';
      
      const response = await api.get(endpoint, { params: { limit: 100 } });
      // Depending on the structure of the response from these endpoints
      const animalData = response.data.data || response.data || [];
      setAnimals(animalData);
    } catch (error) {
       console.error('Error fetching animals:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (initialData) {
        await alimentacionService.updateAlimentacion(initialData.id, formData);
        toast.success('Registro actualizado correctamente');
      } else {
        await alimentacionService.createAlimentacion(formData);
        toast.success('Alimentación registrada exitosamente');
      }
      onSuccess();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error al procesar la solicitud');
    } finally {
      setLoading(false);
    }
  };

  const toggleAnimal = (animal) => {
    const isSelected = selectedAnimals.find(a => a.id === animal.id);
    let newSelection = [];
    if (isSelected) {
        newSelection = selectedAnimals.filter(a => a.id !== animal.id);
    } else {
        newSelection = [...selectedAnimals, animal];
    }
    setSelectedAnimals(newSelection);
    
    // Auto-update count and description
    const count = newSelection.length;
    const names = newSelection.map(a => `#${a.arete || a.id}`).join(', ');
    
    setFormData(prev => ({
        ...prev,
        numero_animales: count,
        descripcion_grupo: names,
        cantidad: (count * (prev.kg_unitario || 0)).toFixed(2)
    }));
  };

  const filteredAnimals = animals.filter(a => 
      (a.nombre?.toLowerCase().includes(searchTerm.toLowerCase())) || 
      (a.arete?.toString().includes(searchTerm)) ||
      (a.codigo_interno?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/20 backdrop-blur-sm transition-all duration-300 w-full h-full">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-premium overflow-hidden border border-slate-100 animate-in fade-in zoom-in duration-200 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-slate-50/50 border-b border-slate-100 px-8 py-6 flex flex-shrink-0 items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
              <MdRestaurant size={28} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800">
                {initialData ? 'Editar Registro' : 'Nueva Alimentación'}
              </h2>
              <p className="text-sm font-medium text-slate-500 mt-1">Control Diario de Dieta</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all">
            <MdClose size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6 overflow-y-auto custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 block mb-1">
                 Categoría de Animal
              </label>
              <select
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none shadow-sm transition-all"
                value={formData.tipo_animal}
                onChange={(e) => setFormData({ ...formData, tipo_animal: e.target.value, animal_id: '' })}
              >
                <option value="cerda">Cerda</option>
                <option value="padrillo">Padrillo</option>
                <option value="cochinito">Cochinito</option>
                <option value="grupo">Grupo / Lote</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 block mb-1">
                 Fecha
              </label>
              <input
                required
                type="date"
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none shadow-sm transition-all"
                value={formData.fecha_alimentacion}
                onChange={(e) => setFormData({ ...formData, fecha_alimentacion: e.target.value })}
              />
            </div>

            {formData.tipo_animal !== 'grupo' ? (
                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 block mb-1">
                         Seleccionar Animal
                    </label>
                    <select
                        required
                        className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none shadow-sm transition-all"
                        value={formData.animal_id}
                        onChange={(e) => setFormData({ ...formData, animal_id: e.target.value })}
                    >
                        <option value="">Seleccionar...</option>
                        {animals.map(a => (
                            <option key={a.id} value={a.id}>
                                {a.arete ? `#${a.arete} - ` : ''}{a.nombre || 'Sin nombre'}
                            </option>
                        ))}
                    </select>
                </div>
            ) : (
                <>
                    <div className="space-y-4 lg:col-span-2 bg-slate-50 p-6 rounded-[2rem] border border-slate-100">
                        <div className="flex items-center justify-between mb-4">
                             <div>
                                <h4 className="text-xs font-black text-slate-700 uppercase tracking-widest">Seleccionar Integrantes del Lote</h4>
                                <p className="text-[10px] text-slate-400 font-bold mt-1">Busca y selecciona los animales uno a uno</p>
                             </div>
                             <div className="bg-indigo-600 text-white px-3 py-1 rounded-full text-[10px] font-black">
                                 {selectedAnimals.length} Seleccionados
                             </div>
                        </div>

                        <div className="relative mb-4">
                             <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                             <input 
                                type="text"
                                placeholder="Buscar animal por arete o nombre..."
                                className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 outline-none transition-all"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                             />
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                             {filteredAnimals.map(a => {
                                 const isSelected = selectedAnimals.find(sa => sa.id === a.id);
                                 return (
                                     <button
                                        key={a.id}
                                        type="button"
                                        onClick={() => toggleAnimal(a)}
                                        className={`flex items-center gap-2 p-2 rounded-xl border transition-all text-left ${isSelected ? 'bg-indigo-50 border-indigo-200 shadow-sm' : 'bg-white border-slate-100 hover:border-slate-300'}`}
                                     >
                                         <div className={`shrink-0 ${isSelected ? 'text-indigo-600' : 'text-slate-300'}`}>
                                              {isSelected ? <MdCheckCircle size={18}/> : <MdRadioButtonUnchecked size={18}/>}
                                         </div>
                                         <div className="min-w-0">
                                              <p className={`text-[11px] font-black truncate ${isSelected ? 'text-indigo-900' : 'text-slate-700'}`}>
                                                  {a.nombre || 'Sin nombre'}
                                              </p>
                                              <p className="text-[9px] font-bold text-slate-400">#{a.arete || a.id}</p>
                                         </div>
                                     </button>
                                 );
                             })}
                        </div>
                    </div>

                    <div className="space-y-4 p-5 bg-indigo-50/50 rounded-2xl border border-indigo-100 lg:col-span-2">
                        <div className="flex items-center gap-2 mb-2">
                            <MdScale size={18} className="text-indigo-500" />
                            <h4 className="text-xs font-black text-indigo-700 uppercase tracking-widest">Resumen del Lote</h4>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-slate-500 block mb-1 uppercase">
                                     Nº Total de Animales
                                </label>
                                <div className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-black text-slate-800 shadow-sm">
                                    {formData.numero_animales || 0}
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-slate-500 block mb-1 uppercase">
                                     Ración Unitario (kg)
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    placeholder="Ej. 1.5"
                                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none shadow-sm transition-all"
                                    value={formData.kg_unitario || ''}
                                    onChange={(e) => {
                                        const val = parseFloat(e.target.value) || 0;
                                        setFormData(prev => ({ 
                                            ...prev, 
                                            kg_unitario: val,
                                            cantidad: (val * (prev.numero_animales || 0)).toFixed(2)
                                        }));
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                </>
            )}

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 block mb-1">
                 Tipo de Alimento
              </label>
              <select
                required
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none shadow-sm transition-all text-sm"
                value={formData.tipo_alimento_id}
                onChange={(e) => setFormData({ ...formData, tipo_alimento_id: e.target.value })}
              >
                <option value="">Seleccionar alimento...</option>
                {alimentos.map(al => (
                    <option key={al.id} value={al.id}>{al.nombre} ({al.categoria})</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 block mb-1">
                 Total de Ración (kg)
              </label>
              <input
                required
                type="number"
                step="0.01"
                min="0.01"
                className="w-full px-4 py-2.5 bg-indigo-50 border border-indigo-200 rounded-xl text-sm font-black text-indigo-700 outline-none shadow-sm shadow-indigo-100"
                value={formData.cantidad}
                onChange={(e) => setFormData({ ...formData, cantidad: parseFloat(e.target.value) || '' })}
              />
              <p className="text-[10px] text-slate-400 font-bold italic">Kg totales calculados para el registro final.</p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 block mb-1">
                 Frecuencia
              </label>
              <select
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none shadow-sm transition-all"
                value={formData.frecuencia}
                onChange={(e) => setFormData({ ...formData, frecuencia: e.target.value })}
              >
                <option value="una_vez_dia">Una vez al día</option>
                <option value="dos_veces_dia">Dos veces al día</option>
                <option value="tres_veces_dia">Tres veces al día</option>
                <option value="ad_libitum">A voluntad (Ad libitum)</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-600 block mb-1">
               Observaciones
            </label>
            <textarea
              rows="3"
              className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none shadow-sm transition-all placeholder:text-slate-400 resize-none"
              placeholder="Notas adicionales..."
              value={formData.observaciones}
              onChange={(e) => setFormData({ ...formData, observaciones: e.target.value })}
            ></textarea>
          </div>

          <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-200 mt-auto">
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
                  {initialData ? 'Actualizar Registro' : 'Guardar Alimentación'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AlimentacionFormModal;
