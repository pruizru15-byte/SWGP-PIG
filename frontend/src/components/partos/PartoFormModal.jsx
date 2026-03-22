import React, { useState, useEffect } from 'react';
import { MdClose, MdSave, MdChildCare, MdScale, MdHistory } from 'react-icons/md';
import api from '../../services/api';
import toast from 'react-hot-toast';

const PartoFormModal = ({ isOpen, onClose, onSuccess, gestacion }) => {
  const [formData, setFormData] = useState({
    fecha_parto: new Date().toISOString().split('T')[0],
    tipo_parto: 'natural',
    lechones_vivos: 0,
    lechones_muertos: 0,
    lechones_momificados: 0,
    peso_promedio: 1.5,
    observaciones: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
        setFormData({
            fecha_parto: new Date().toISOString().split('T')[0],
            tipo_parto: 'natural',
            lechones_vivos: 0,
            lechones_muertos: 0,
            lechones_momificados: 0,
            peso_promedio: 1.5,
            observaciones: ''
        });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.lechones_vivos <= 0 && formData.lechones_muertos <= 0 && formData.lechones_momificados <= 0) {
        toast.error('Debe registrar al menos un lechón (vivo, muerto o momificado)');
        return;
    }

    setLoading(true);
    try {
      await api.post('/pariciones', {
        ...formData,
        cerda_id: gestacion.cerda_id,
        gestacion_id: gestacion.id
      });
      toast.success('Parto registrado exitosamente');
      onSuccess();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error al registrar el parto');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl border border-slate-50 overflow-hidden animate-in fade-in zoom-in duration-300">
        {/* Header */}
        <div className="bg-indigo-500 p-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-white">
              <MdChildCare size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white tracking-tight" style={{ fontFamily: 'Urbanist' }}>Ficha de Parto</h2>
              <p className="text-indigo-100 text-[10px] font-bold uppercase tracking-widest">Madre: {gestacion.cerda_nombre} (#{gestacion.cerda_arete})</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-white/50 hover:text-white transition-colors">
            <MdClose size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-10 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Fecha y Tipo */}
            <div className="space-y-6">
               <div>
                  <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-3 block">Fecha de Parto</label>
                  <div className="relative group">
                    <input 
                      type="date" 
                      required
                      className="w-full pl-6 pr-6 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold text-slate-600 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all"
                      value={formData.fecha_parto}
                      onChange={(e) => setFormData({...formData, fecha_parto: e.target.value})}
                    />
                  </div>
               </div>
               <div>
                  <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-3 block">Tipo de Parto</label>
                  <select 
                    className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold text-slate-600 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all appearance-none"
                    value={formData.tipo_parto}
                    onChange={(e) => setFormData({...formData, tipo_parto: e.target.value})}
                  >
                    <option value="natural">Natural</option>
                    <option value="asistido">Asistido</option>
                    <option value="cesarea">Cesárea</option>
                  </select>
               </div>
            </div>

            {/* Lechones Mentrix */}
            <div className="bg-slate-50/50 p-6 rounded-3xl space-y-4">
               <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">Conteo de Lechones</p>
               <div className="flex items-center justify-between gap-4">
                  <div className="flex-1">
                    <label className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter mb-1 block">Vivos</label>
                    <input 
                      type="number" min="0" required
                      className="w-full px-4 py-3 bg-white border border-slate-100 rounded-xl text-lg font-black text-emerald-500 text-center outline-none focus:border-emerald-200 transition-all"
                      value={formData.lechones_vivos}
                      onChange={(e) => setFormData({...formData, lechones_vivos: parseInt(e.target.value) || 0})}
                    />
                  </div>
                  <div className="flex-1">
                    <label className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter mb-1 block">Muertos</label>
                    <input 
                      type="number" min="0" required
                      className="w-full px-4 py-3 bg-white border border-slate-100 rounded-xl text-lg font-black text-red-400 text-center outline-none focus:border-red-200 transition-all"
                      value={formData.lechones_muertos}
                      onChange={(e) => setFormData({...formData, lechones_muertos: parseInt(e.target.value) || 0})}
                    />
                  </div>
                  <div className="flex-1">
                    <label className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter mb-1 block">Momias</label>
                    <input 
                      type="number" min="0" required
                      className="w-full px-4 py-3 bg-white border border-slate-100 rounded-xl text-lg font-black text-amber-500 text-center outline-none focus:border-amber-200 transition-all"
                      value={formData.lechones_momificados}
                      onChange={(e) => setFormData({...formData, lechones_momificados: parseInt(e.target.value) || 0})}
                    />
                  </div>
               </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
             <div>
                <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-3 block">Peso Promedio (Kg)</label>
                <div className="flex items-center gap-4">
                   <div className="bg-indigo-50 p-4 rounded-xl text-indigo-400">
                      <MdScale size={20} />
                   </div>
                   <input 
                      type="number" step="0.1" min="0.1" required
                      className="flex-1 px-6 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold text-slate-600 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all"
                      value={formData.peso_promedio}
                      onChange={(e) => setFormData({...formData, peso_promedio: parseFloat(e.target.value) || 0})}
                   />
                </div>
             </div>
             <div>
                <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-3 block">Observaciones</label>
                <textarea 
                   className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold text-slate-600 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all resize-none h-24"
                   placeholder="Detalles sobre el parto..."
                   value={formData.observaciones}
                   onChange={(e) => setFormData({...formData, observaciones: e.target.value})}
                ></textarea>
             </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-4 pt-4 border-t border-slate-50">
            <button 
              type="button" onClick={onClose}
              className="px-8 py-4 text-xs font-black text-slate-300 uppercase tracking-[0.2em] hover:text-slate-500 transition-colors"
            >
              Cancelar
            </button>
            <button 
              type="submit" disabled={loading}
              className="px-10 py-4 bg-indigo-500 text-white rounded-[1.5rem] text-xs font-black uppercase tracking-[0.2em] shadow-lg shadow-indigo-100 hover:bg-indigo-600 active:scale-95 transition-all flex items-center gap-3"
            >
              {loading ? 'Registrando...' : <><MdSave size={18} /> Guardar Registro</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PartoFormModal;
