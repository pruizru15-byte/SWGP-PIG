import React, { useState, useEffect } from 'react';
import { MdClose, MdSave, MdHealthAndSafety, MdMedicalServices, MdPerson, MdTimer, MdThermostat, MdAssignment, MdSearch, MdFemale, MdMale, MdChildCare, MdAddCircle } from 'react-icons/md';
import { BiLoaderAlt } from 'react-icons/bi';
import sanidadService from '../../services/sanidadService';
import medicamentoService from '../../services/medicamentoService';
import MedicamentoFormModal from './MedicamentoFormModal';
import api from '../../services/api';
import toast from 'react-hot-toast';

const SanidadFormModal = ({ isOpen, onClose, initialData, onSuccess, preselectedAnimal = null }) => {
  const [loading, setLoading] = useState(false);
  const [medicamentos, setMedicamentos] = useState([]);
  const [animalSearch, setAnimalSearch] = useState('');
  const [animals, setAnimals] = useState([]);
  const [searchingAnimals, setSearchingAnimals] = useState(false);
  const [isMedModalOpen, setIsMedModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    tipo_animal: 'cerda',
    animal_id: '',
    tipo_medicamento_id: '',
    fecha_aplicacion: new Date().toISOString().split('T')[0],
    dosis_aplicada: '',
    fecha_proxima_aplicacion: '',
    motivo: '',
    diagnostico: '',
    temperatura: '',
    veterinario: '',
    observaciones: ''
  });

  const [selectedAnimalData, setSelectedAnimalData] = useState(null);

  useEffect(() => {
    fetchMedicamentos();
  }, []);

  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
        fecha_aplicacion: initialData.fecha_aplicacion ? initialData.fecha_aplicacion.split('T')[0] : '',
        fecha_proxima_aplicacion: initialData.fecha_proxima_aplicacion ? initialData.fecha_proxima_aplicacion.split('T')[0] : '',
      });
      fetchSelectedAnimal(initialData.tipo_animal, initialData.animal_id);
    } else if (preselectedAnimal) {
        setFormData(prev => ({
            ...prev,
            tipo_animal: preselectedAnimal.tipo,
            animal_id: preselectedAnimal.id
        }));
        setSelectedAnimalData(preselectedAnimal);
    } else {
      setFormData({
        tipo_animal: 'cerda',
        animal_id: '',
        tipo_medicamento_id: '',
        fecha_aplicacion: new Date().toISOString().split('T')[0],
        dosis_aplicada: '',
        fecha_proxima_aplicacion: '',
        motivo: '',
        diagnostico: '',
        temperatura: '',
        veterinario: '',
        observaciones: ''
      });
      setSelectedAnimalData(null);
    }
  }, [initialData, isOpen, preselectedAnimal]);

  const fetchMedicamentos = async () => {
    try {
      const response = await medicamentoService.getMedicamentos(1, 100); // Fetch more for the dropdown
      const data = response.data || response;
      setMedicamentos(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error('Error al cargar medicamentos');
    }
  };

  const fetchSelectedAnimal = async (tipo, id) => {
      try {
          const endpoint = tipo === 'cerda' ? `/cerdas/${id}` : tipo === 'padrillo' ? `/padrillos/${id}` : `/cochinitos/${id}`;
          const response = await api.get(endpoint);
          setSelectedAnimalData({ ...response.data, tipo });
      } catch (error) {
          console.error("Error fetching animal details");
      }
  };

  const searchAnimals = async (val) => {
    if (val.length < 2) {
        setAnimals([]);
        return;
    }
    setSearchingAnimals(true);
    try {
        const endpoint = formData.tipo_animal === 'cerda' ? '/cerdas' : formData.tipo_animal === 'padrillo' ? '/padrillos' : '/cochinitos';
        const response = await api.get(endpoint, { params: { search: val, limit: 10 } });
        // Handle different response structures if necessary
        const results = response.data.data?.data || response.data.data || response.data;
        setAnimals(Array.isArray(results) ? results : []);
    } catch (error) {
        console.error("Search error");
    } finally {
        setSearchingAnimals(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
        if (animalSearch) searchAnimals(animalSearch);
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [animalSearch, formData.tipo_animal]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.animal_id) {
        toast.error('Debe seleccionar un animal');
        return;
    }
    if (!formData.tipo_medicamento_id) {
        toast.error('Debe seleccionar un medicamento');
        return;
    }
    setLoading(true);
    try {
      if (initialData) {
        await sanidadService.updateSanidadRecord(initialData.id, formData);
        toast.success('Registro actualizado correctamente');
      } else {
        await sanidadService.createSanidadRecord(formData);
        toast.success('Intervención registrada exitosamente');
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
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/20 backdrop-blur-sm transition-all duration-300 overflow-y-auto w-full h-full">
      <div className="bg-white w-full max-w-4xl rounded-3xl shadow-premium overflow-hidden border border-slate-100 animate-in fade-in zoom-in duration-200 my-8">
        {/* Header */}
        <div className="bg-slate-50/50 border-b border-slate-100 px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
              <MdHealthAndSafety size={28} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800">
                {initialData ? 'Editar Registro Sanitario' : 'Nueva Intervención Médica'}
              </h2>
              <p className="text-sm font-medium text-slate-500 mt-1">Control de Salud Animal</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all self-end sm:self-auto">
            <MdClose size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8 max-h-[80vh] overflow-y-auto custom-scrollbar">
          {/* Step 1: Animal Selection */}
          <div className="space-y-6">
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 shadow-sm border border-emerald-100/50">
                    <MdPerson size={18} />
                </div>
                <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">1. Selección del Animal</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 block">Tipo Animal</label>
                    <div className="flex bg-slate-100/50 p-1 rounded-xl border border-slate-200">
                        {['cerda', 'padrillo', 'cochinito'].map(type => (
                            <button
                                key={type}
                                type="button"
                                disabled={!!initialData || !!preselectedAnimal}
                                onClick={() => {
                                    setFormData({ ...formData, tipo_animal: type, animal_id: '' });
                                    setSelectedAnimalData(null);
                                    setAnimals([]);
                                    setAnimalSearch('');
                                }}
                                className={`flex-1 py-2 rounded-lg text-xs font-bold capitalize transition-all ${formData.tipo_animal === type ? 'bg-white shadow-sm border border-slate-200 text-emerald-600' : 'text-slate-500 hover:text-slate-700'} ${!!initialData || !!preselectedAnimal ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                {type}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="md:col-span-2 space-y-2 relative">
                    <label className="text-xs font-bold text-slate-600 block">Buscar por Arete / Nombre</label>
                    <div className="relative">
                        <input
                            type="text"
                            disabled={!!initialData || !!preselectedAnimal}
                            className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none shadow-sm transition-all placeholder:text-slate-400 disabled:opacity-50 disabled:bg-slate-50"
                            placeholder="Ingrese al menos 2 caracteres..."
                            value={selectedAnimalData ? (selectedAnimalData.arete || selectedAnimalData.nombre) : animalSearch}
                            onChange={(e) => setAnimalSearch(e.target.value)}
                        />
                        {searchingAnimals && <BiLoaderAlt className="absolute right-4 top-1/2 -translate-y-1/2 animate-spin text-emerald-500" />}
                        {selectedAnimalData && !initialData && !preselectedAnimal && (
                            <button 
                                type="button"
                                onClick={() => { setSelectedAnimalData(null); setFormData({...formData, animal_id: ''}); setAnimalSearch(''); }}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-lg transition-all"
                            >
                                <MdClose size={16} />
                            </button>
                        )}
                    </div>
                    
                    {/* Search Results Dropdown */}
                    {animals.length > 0 && !selectedAnimalData && (
                        <div className="absolute z-20 top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden max-h-60 overflow-y-auto">
                            {animals.map(animal => (
                                <button
                                    key={animal.id}
                                    type="button"
                                    onClick={() => {
                                        setFormData({ ...formData, animal_id: animal.id });
                                        setSelectedAnimalData({...animal, tipo: formData.tipo_animal});
                                        setAnimals([]);
                                        setAnimalSearch('');
                                    }}
                                    className="w-full text-left px-4 py-3 hover:bg-slate-50 flex items-center justify-between group transition-all border-b border-slate-100 last:border-0"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
                                            {formData.tipo_animal === 'cerda' ? <MdFemale size={20} /> : formData.tipo_animal === 'padrillo' ? <MdMale size={20} /> : <MdChildCare size={20} />}
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-slate-700">#{animal.arete || 'S/A'}</p>
                                            <p className="text-xs font-medium text-slate-500 uppercase">{animal.nombre || animal.raza || 'Sin nombre'}</p>
                                        </div>
                                    </div>
                                    <MdSave className="text-slate-300 group-hover:text-emerald-500 transition-all opacity-0 group-hover:opacity-100" size={20} />
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-8 space-y-6">
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-sm border border-indigo-100/50">
                    <MdMedicalServices size={18} />
                </div>
                <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">2. Detalles del Tratamiento</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-2">
                    <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-bold text-slate-600 block">Medicamento / Insumo</label>
                        <button 
                            type="button" 
                            onClick={() => setIsMedModalOpen(true)}
                            className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 transition-colors bg-indigo-50 px-2 py-0.5 rounded-md"
                        >
                            <MdAddCircle size={14} /> Nuevo
                        </button>
                    </div>
                    <select
                        required
                        className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none shadow-sm transition-all"
                        value={formData.tipo_medicamento_id}
                        onChange={(e) => setFormData({ ...formData, tipo_medicamento_id: e.target.value })}
                    >
                        <option value="">Seleccione uno...</option>
                        {medicamentos.map(med => (
                            <option key={med.id} value={med.id}>{med.nombre} ({med.categoria})</option>
                        ))}
                    </select>
                </div>

                <MedicamentoFormModal 
                    isOpen={isMedModalOpen}
                    onClose={() => setIsMedModalOpen(false)}
                    onSuccess={async () => {
                        await fetchMedicamentos();
                        // Optional: automatically select the last added one if we can identify it, 
                        // but refreshing the list is already good.
                    }}
                />

                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 block mb-1">Fecha de Aplicación</label>
                    <input
                        required
                        type="date"
                        className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none shadow-sm transition-all"
                        value={formData.fecha_aplicacion}
                        onChange={(e) => setFormData({ ...formData, fecha_aplicacion: e.target.value })}
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 mb-1 flex items-center gap-1.5 text-indigo-700">
                        <MdTimer size={16} /> Próxima Dosis (Opcional)
                    </label>
                    <input
                        type="date"
                        className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none shadow-sm transition-all"
                        value={formData.fecha_proxima_aplicacion}
                        onChange={(e) => setFormData({ ...formData, fecha_proxima_aplicacion: e.target.value })}
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 block mb-1">Dosis Aplicada</label>
                    <input
                        type="text"
                        placeholder="Ej. 2ml, 1 tableta"
                        className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none shadow-sm transition-all"
                        value={formData.dosis_aplicada}
                        onChange={(e) => setFormData({ ...formData, dosis_aplicada: e.target.value })}
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 mb-1 flex items-center gap-1.5">
                        <MdThermostat size={16} className="text-rose-500" /> Temperatura (°C)
                    </label>
                    <input
                        type="number"
                        step="0.1"
                        placeholder="38.5"
                        className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none shadow-sm transition-all"
                        value={formData.temperatura}
                        onChange={(e) => setFormData({ ...formData, temperatura: e.target.value })}
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 block mb-1">Responsable / Vet</label>
                    <input
                        type="text"
                        className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none shadow-sm transition-all"
                        value={formData.veterinario}
                        onChange={(e) => setFormData({ ...formData, veterinario: e.target.value })}
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 block mb-1">Motivo / Síntomas</label>
                    <textarea
                        rows="3"
                        placeholder="Describa el motivo de la intervención..."
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none shadow-sm transition-all resize-none"
                        value={formData.motivo}
                        onChange={(e) => setFormData({ ...formData, motivo: e.target.value })}
                    ></textarea>
                </div>
                 <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 mb-1 flex items-center gap-1.5">
                        <MdAssignment size={16} className="text-emerald-500" /> Diagnóstico
                    </label>
                    <textarea
                        rows="3"
                        placeholder="Resultado de la revisión..."
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none shadow-sm transition-all resize-none"
                        value={formData.diagnostico}
                        onChange={(e) => setFormData({ ...formData, diagnostico: e.target.value })}
                    ></textarea>
                </div>
            </div>
            
            <div className="space-y-2">
                <label className="text-xs font-bold text-slate-600 block mb-1">Observaciones Adicionales</label>
                <textarea
                    rows="2"
                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none shadow-sm transition-all resize-none"
                    value={formData.observaciones}
                    onChange={(e) => setFormData({ ...formData, observaciones: e.target.value })}
                ></textarea>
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
              className="px-6 py-2.5 bg-emerald-600 text-white rounded-xl font-bold text-sm shadow-md shadow-emerald-200 hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-70 disabled:pointer-events-none"
            >
              {loading ? (
                <>
                  <BiLoaderAlt className="animate-spin" size={20} />
                  Procesando...
                </>
              ) : (
                <>
                  <MdSave size={20} />
                  {initialData ? 'Actualizar Registro' : 'Registrar Intervención'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SanidadFormModal;
