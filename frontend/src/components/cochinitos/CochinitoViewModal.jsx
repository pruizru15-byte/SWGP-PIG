import React, { useState, useEffect, useRef } from 'react';
import { MdClose, MdScale, MdHistory, MdTrendingUp, MdEvent, MdPerson, MdAdd, MdChevronRight, MdFileDownload } from 'react-icons/md';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { generarExpedienteCochinitoPdf } from '../../utils/cochinitosPdfGenerator';
import { jsPDF } from 'jspdf';

const CochinitoViewModal = ({ isOpen, onClose, cochinito }) => {
  const modalRef = useRef(null);
  const [history, setHistory] = useState({ pesos: [], auditoria: [] });
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [isAddingPeso, setIsAddingPeso] = useState(false);
  const [newPeso, setNewPeso] = useState({
    peso: '',
    fecha_pesaje: new Date().toISOString().split('T')[0],
    tipo_medicion: 'rutinario',
    observaciones: ''
  });

  const fetchHistory = async () => {
    if (!cochinito) return;
    setLoading(true);
    try {
      const response = await api.get(`/cochinitos/${cochinito.id}/history`);
      setHistory(response.data);
    } catch (error) {
      toast.error('Error al cargar historial');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && cochinito) {
      fetchHistory();
    }
  }, [isOpen, cochinito]);

  const handleAddPeso = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/cochinitos/${cochinito.id}/peso`, newPeso);
      toast.success('Peso registrado');
      setIsAddingPeso(false);
      setNewPeso({
        peso: '',
        fecha_pesaje: new Date().toISOString().split('T')[0],
        tipo_medicion: 'rutinario',
        observaciones: ''
      });
      fetchHistory();
    } catch (error) {
      toast.error('Error al registrar peso');
    }
  };

  const handleExportPDF = async () => {
    setExporting(true);
    const toastId = toast.loading('Generando expediente de alta calidad...');
    
    try {
      // 1. Obtener datos de sanidad adicionales para el reporte completo
      const sanidadRes = await api.get('/sanidad', { 
        params: { tipo_animal: 'cochinito', animal_id: cochinito.id } 
      });
      
      // 2. Generar PDF usando el generador especializado
      generarExpedienteCochinitoPdf(cochinito, history, sanidadRes.data.data);
      
      toast.success('Expediente generado con éxito', { id: toastId });
    } catch (error) {
      console.error('Error generando PDF:', error);
      toast.error('Error al generar el PDF técnico', { id: toastId });
    } finally {
      setExporting(false);
    }
  };

  if (!isOpen || !cochinito) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/20 backdrop-blur-sm">
      <div ref={modalRef} className="bg-white w-full max-w-4xl max-h-[90vh] rounded-3xl shadow-premium border border-slate-100 overflow-hidden flex flex-col animate-in fade-in slide-in-from-bottom-8 duration-500">
        
        {/* Header Section */}
        <div className="bg-slate-50/50 p-8 flex items-center justify-between shrink-0 border-b border-slate-100">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 shadow-sm border border-indigo-100/50">
              <MdTrendingUp size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-800 tracking-tight">
                Expediente: {cochinito.arete}
              </h2>
              <div className="flex items-center gap-3 mt-2">
                <p className="text-slate-500 text-xs font-semibold bg-white border border-slate-200 px-3 py-1 rounded-lg shadow-sm">Madre: {cochinito.cerda_nombre}</p>
                <p className="text-slate-500 text-xs font-semibold bg-white border border-slate-200 px-3 py-1 rounded-lg shadow-sm">Estado: {cochinito.estado}</p>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all">
            <MdClose size={24} />
          </button>
        </div>

        {/* Content Scrollable */}
        <div className="flex-1 overflow-y-auto p-8 bg-slate-50/30">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Weight Section */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <MdScale className="text-indigo-500" size={20} />
                    <h3 className="text-base font-bold text-slate-700 uppercase tracking-wider">Evolución de Peso</h3>
                </div>
                <button 
                    onClick={() => setIsAddingPeso(!isAddingPeso)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-bold hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                >
                    <MdAdd size={16} /> {isAddingPeso ? 'Cerrar' : 'Nuevo Pesaje'}
                </button>
              </div>

              {isAddingPeso && (
                <form onSubmit={handleAddPeso} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 animate-in fade-in zoom-in duration-300 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-xs font-bold text-slate-600 block mb-1">Peso (Kg)</label>
                            <input 
                                type="number" step="0.1" required
                                className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 shadow-sm transition-all"
                                value={newPeso.peso}
                                onChange={(e) => setNewPeso({...newPeso, peso: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-slate-600 block mb-1">Fecha</label>
                            <input 
                                type="date" required
                                className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 shadow-sm transition-all"
                                value={newPeso.fecha_pesaje}
                                onChange={(e) => setNewPeso({...newPeso, fecha_pesaje: e.target.value})}
                            />
                        </div>
                    </div>
                    <button type="submit" className="w-full py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95">Registrar</button>
                </form>
              )}

              <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-slate-200">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="px-5 py-3">Fecha</th>
                      <th className="px-5 py-3">Peso</th>
                      <th className="px-5 py-3">Incremento</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {history.pesos.length === 0 ? (
                        <tr><td colSpan="3" className="px-5 py-8 text-center text-sm font-medium text-slate-400 italic bg-white">No hay pesajes registrados.</td></tr>
                    ) : history.pesos.map((p, i) => {
                        const prev = i > 0 ? history.pesos[i-1].peso : cochinito.peso_nacimiento;
                        const diff = (p.peso - prev).toFixed(2);
                        return (
                            <tr key={p.id} className="hover:bg-slate-50/80 transition-colors border-b border-slate-50 last:border-0">
                            <td className="px-5 py-3">
                                <span className="text-xs font-semibold text-slate-500">{new Date(p.fecha_pesaje).toLocaleDateString()}</span>
                            </td>
                            <td className="px-5 py-3">
                                <span className="text-sm font-bold text-slate-700">{p.peso} Kg</span>
                            </td>
                            <td className="px-5 py-3">
                                <span className={`text-xs font-bold ${diff >= 0 ? 'text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded' : 'text-red-500 bg-red-50 px-2 py-0.5 rounded'}`}>
                                    {diff >= 0 ? '+' : ''}{diff} Kg
                                </span>
                            </td>
                            </tr>
                        );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Audit/History Section */}
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                  <MdHistory className="text-indigo-500" size={20} />
                  <h3 className="text-base font-bold text-slate-700 uppercase tracking-wider">Historial de Cambios</h3>
              </div>

              <div className="relative pl-6 space-y-6 before:content-[''] before:absolute before:left-[9px] before:top-2 before:bottom-2 before:w-[2px] before:bg-indigo-100">
                {(() => {
                    const birthEvent = {
                        id: 'birth',
                        fecha_hora: cochinito.fecha_nacimiento,
                        accion: 'NACIMIENTO',
                        nombre_usuario: 'Sistema',
                        valores_nuevos: JSON.stringify({ estado: 'lactando', peso: cochinito.weight_nacimiento || cochinito.peso_nacimiento }),
                        valores_anteriores: JSON.stringify({})
                    };

                    const allEvents = [...history.auditoria, birthEvent].sort((a, b) => 
                        new Date(b.fecha_hora) - new Date(a.fecha_hora)
                    );

                    return allEvents.map((item) => {
                        let changes = [];
                        try {
                            const nuevos = JSON.parse(item.valores_nuevos);
                            const anteriores = JSON.parse(item.valores_anteriores);
                            changes = Object.keys(nuevos).map(key => ({
                                key,
                                from: anteriores[key] || 'N/A',
                                to: nuevos[key]
                            }));
                        } catch (e) {}

                        return (
                            <div key={item.id} className="relative group">
                                <div className="absolute -left-[29px] top-1.5 w-[12px] h-[12px] rounded-full border-2 border-indigo-400 bg-white group-hover:bg-indigo-400 transition-all z-10 shadow-sm" />
                                <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 group-hover:shadow-md transition-all">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center gap-1.5">
                                            <MdEvent className="text-slate-400" size={14} />
                                            <span className="text-xs font-semibold text-slate-500">
                                                {new Date(item.fecha_hora).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1 px-2 py-0.5 bg-slate-50 border border-slate-100 rounded-md">
                                            <MdPerson className="text-slate-400" size={12} />
                                            <span className="text-[10px] font-bold text-slate-500 uppercase">{item.nombre_usuario}</span>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <p className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                                            {item.accion === 'ACTUALIZAR' ? 'Actualización de Perfil' : 
                                             item.accion === 'NACIMIENTO' ? 'Nacimiento Registrado' : item.accion}
                                        </p>
                                        <div className="space-y-2 mt-2">
                                            {changes.map((ch) => (
                                                <div key={ch.key} className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-xl border border-dotted border-slate-200">
                                                    <div className="shrink-0 w-24">
                                                        <p className="text-[10px] font-semibold text-slate-400 uppercase leading-none mb-1">
                                                            {ch.key === 'estado' ? 'Estado' : ch.key === 'peso' ? 'Peso' : 'Arete'}
                                                        </p>
                                                        {item.accion !== 'NACIMIENTO' && (
                                                            <p className="text-xs font-bold text-slate-500 line-through leading-none">{ch.from}</p>
                                                        )}
                                                        {item.accion === 'NACIMIENTO' && (
                                                            <p className="text-xs font-medium text-slate-400 italic leading-none">Inicial</p>
                                                        )}
                                                    </div>
                                                    <MdChevronRight className="text-indigo-300" size={16} />
                                                    <div>
                                                        <p className="text-[10px] font-semibold text-indigo-400 uppercase leading-none mb-1">Valor</p>
                                                        <p className="text-xs font-bold text-indigo-600 leading-none">
                                                            {ch.to} {ch.key === 'peso' ? 'Kg' : ''}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    });
                })()}
              </div>
            </div>

          </div>
        </div>

        <div className="shrink-0 p-6 border-t border-slate-100 bg-slate-50/80 flex items-center justify-end gap-3">
            <button 
                onClick={handleExportPDF}
                disabled={exporting}
                className="px-6 py-2.5 bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-xl text-xs font-bold shadow-sm hover:bg-emerald-100 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
            >
                <MdFileDownload size={16} /> {exporting ? 'Generando...' : 'Exportar PDF'}
            </button>
            <button 
                onClick={onClose}
                className="px-6 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl text-xs font-bold shadow-sm hover:bg-slate-50 active:scale-95 transition-all"
            >
                Cerrar Expediente
            </button>
        </div>
      </div>
    </div>
  );
};

export default CochinitoViewModal;
