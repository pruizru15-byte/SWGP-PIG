import React, { useState, useEffect } from 'react';
import { MdClose, MdFemale, MdScale, MdCalendarToday, MdAccessTime, MdRestaurant } from 'react-icons/md';
import { BiLoaderAlt } from 'react-icons/bi';
import api from '../../services/api';
import toast from 'react-hot-toast';

const MadreFormModal = ({ isOpen, onClose, onSuccess, initialData = null, initialCerdaId = null }) => {
    const [formData, setFormData] = useState({
        cerda_id: '',
        padrillo_id: '',
        fecha_servicio: new Date().toISOString().split('T')[0],
        hora_servicio: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
        es_primer_parto: false,
        peso_al_servicio: '',
        observaciones: ''
    });
    const [loading, setLoading] = useState(false);
    const [cerdas, setCerdas] = useState([]);
    const [padrillos, setPadrillos] = useState([]);

    const fetchData = async () => {
        try {
            const [cRes, pRes] = await Promise.allSettled([
                api.get('/cerdas', { params: { limit: 100 } }),
                api.get('/padrillos', { params: { limit: 100 } })
            ]);
            
            if (cRes.status === 'fulfilled') {
                setCerdas(cRes.value.data.data.filter(c => c.estado !== 'gestante' && c.estado !== 'lactante'));
            } else {
                console.error('Error fetching cerdas:', cRes.reason);
                toast.error('Error al cargar cerdas');
            }

            if (pRes.status === 'fulfilled') {
                setPadrillos(pRes.value.data.data || []);
            } else {
                console.error('Error fetching padrillos:', pRes.reason);
            }
        } catch (error) {
            console.error('Error in fetchData:', error);
        }
    };

    useEffect(() => {
        if (isOpen) {
            fetchData();
            if (initialData) {
                setFormData({
                    ...initialData,
                    fecha_servicio: initialData.fecha_servicio.substring(0, 10),
                    es_primer_parto: !!initialData.es_primer_parto,
                    observaciones: initialData.observaciones || '',
                    peso_al_servicio: initialData.peso_al_servicio || ''
                });
            } else {
                setFormData({
                    cerda_id: initialCerdaId || '',
                    padrillo_id: '',
                    fecha_servicio: new Date().toISOString().split('T')[0],
                    hora_servicio: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
                    es_primer_parto: false,
                    peso_al_servicio: '',
                    observaciones: ''
                });
            }
        }
    }, [isOpen, initialData]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (initialData) {
                await api.put(`/gestaciones/${initialData.id}`, formData);
                toast.success('Registro actualizado');
            } else {
                await api.post('/gestaciones', formData);
                toast.success('Servicio registrado exitosamente');
            }
            onSuccess();
            onClose();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Error en el servidor');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    // Cálculos rápidos para la UI
    const calculateFarrowing = (dateStr) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        date.setDate(date.getDate() + 114);
        return date.toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' });
    };

    const calculatePortion = (weight) => {
        if (!weight) return '2.00 Kg';
        let portion = 2.0;
        if (weight > 150) {
            portion += Math.floor((weight - 150) / 20) * 0.5;
        }
        return `${portion.toFixed(2)} Kg`;
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/20 backdrop-blur-sm">
            <div className="bg-white w-full max-w-2xl rounded-3xl shadow-premium overflow-hidden border border-slate-100">
                <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <div>
                        <h2 className="text-xl font-bold text-slate-800">
                            {initialData ? 'Editar Servicio' : 'Registro de Gestación'}
                        </h2>
                        <p className="text-sm text-slate-500 font-medium mt-1">Control de Reproducción SWGP</p>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-xl transition-all text-slate-400 hover:text-slate-600 hover:bg-slate-100">
                        <MdClose size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-8 grid grid-cols-2 gap-6 max-h-[75vh] overflow-y-auto scrollbar-hide font-sans">
                    <div className="col-span-2 md:col-span-1">
                        <label className="block text-xs font-bold text-slate-600 mb-2">Cerda Madre *</label>
                        <select name="cerda_id" value={formData.cerda_id} onChange={handleChange} required
                            className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all cursor-pointer shadow-sm">
                            <option value="">Seleccionar Cerda</option>
                            {cerdas.map(c => (
                                <option key={c.id} value={c.id}>{c.arete} - {c.nombre || 'Sin nombre'}</option>
                            ))}
                        </select>
                    </div>

                    <div className="col-span-2 md:col-span-1">
                        <label className="block text-xs font-bold text-slate-600 mb-2">Padrillo (Papá)</label>
                        <select name="padrillo_id" value={formData.padrillo_id} onChange={handleChange}
                            className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all cursor-pointer shadow-sm">
                            <option value="">Opcional / Desconocido</option>
                            {Array.isArray(padrillos) && padrillos.map(p => (
                                <option key={p.id} value={p.id}>{p.arete} - {p.nombre || 'Sin nombre'}</option>
                            ))}
                        </select>
                    </div>

                    <div className="col-span-1">
                        <label className="block text-xs font-bold text-slate-600 mb-2 flex items-center gap-2">
                             <MdCalendarToday size={16} className="text-slate-400"/> Fecha de Monta *
                        </label>
                        <input name="fecha_servicio" type="date" value={formData.fecha_servicio} onChange={handleChange} required
                            className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-sm" />
                    </div>

                    <div className="col-span-1">
                        <label className="block text-xs font-bold text-slate-600 mb-2 flex items-center gap-2">
                             <MdAccessTime size={16} className="text-slate-400"/> Hora
                        </label>
                        <input name="hora_servicio" type="time" value={formData.hora_servicio} onChange={handleChange}
                            className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-sm" />
                    </div>

                    <div className="col-span-1">
                        <label className="block text-xs font-bold text-slate-600 mb-2 flex items-center gap-2">
                             <MdScale size={16} className="text-slate-400"/> Peso (Kg) *
                        </label>
                        <input name="peso_al_servicio" type="number" step="0.1" value={formData.peso_al_servicio} onChange={handleChange} required placeholder="0.0"
                            className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-sm" />
                    </div>

                    <div className="col-span-1 flex items-center h-full pt-6 pl-4">
                        <label className="flex items-center gap-3 cursor-pointer group">
                            <div className="relative">
                                <input type="checkbox" name="es_primer_parto" checked={formData.es_primer_parto} onChange={handleChange} className="sr-only" />
                                <div className={`w-11 h-6 rounded-full transition-all duration-300 shadow-inner ${formData.es_primer_parto ? 'bg-indigo-500' : 'bg-slate-200'}`}></div>
                                <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow-md transition-all duration-300 transform ${formData.es_primer_parto ? 'translate-x-5' : ''}`}></div>
                            </div>
                            <span className="text-sm font-medium text-slate-600 group-hover:text-slate-800 transition-colors">¿Primer Parto?</span>
                        </label>
                    </div>

                    {/* Automatización Sugerencias */}
                    <div className="col-span-2 bg-indigo-50 rounded-2xl p-6 border border-indigo-100 mt-2">
                        <div className="flex items-center justify-between mb-4">
                            <p className="text-xs font-bold text-indigo-700 uppercase tracking-wider flex items-center gap-2">
                                <MdRestaurant /> Planificación Automática
                            </p>
                            <span className="px-3 py-1 bg-white text-indigo-600 text-[10px] font-bold rounded-md uppercase border border-indigo-200">Cálculo IA</span>
                        </div>
                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-1">
                                <p className="text-xs font-semibold text-slate-500 uppercase">Parto Estimado</p>
                                <p className="text-base font-bold text-slate-800">{calculateFarrowing(formData.fecha_servicio) || '---'}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-xs font-semibold text-slate-500 uppercase">Dieta Sugerida</p>
                                <div className="flex items-center gap-2">
                                    <span className="text-base font-bold text-indigo-600">{calculatePortion(formData.peso_al_servicio)}</span>
                                    <span className="text-[10px] font-bold text-slate-400 uppercase bg-white px-2 py-0.5 rounded-md border border-slate-200">Gestación Premium</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="col-span-2">
                        <label className="block text-xs font-bold text-slate-600 mb-2">Detalles del Servicio</label>
                        <textarea name="observaciones" value={formData.observaciones} onChange={handleChange} rows="2"
                            className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none resize-none transition-all placeholder:text-slate-300 shadow-sm" />
                    </div>

                    <div className="col-span-2 flex gap-4 mt-4 pt-6 border-t border-slate-100">
                        <button type="button" onClick={onClose}
                            className="flex-1 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 transition-all shadow-sm active:scale-95">Cancelar</button>
                        <button type="submit" disabled={loading}
                            className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-md shadow-indigo-200 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 active:scale-95">
                            {loading ? <BiLoaderAlt className="animate-spin" /> : (initialData ? 'Guardar Cambios' : 'Activar Ciclo Reproductivo')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default MadreFormModal;
