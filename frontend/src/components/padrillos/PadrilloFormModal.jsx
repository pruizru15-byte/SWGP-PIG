import React, { useState, useEffect } from 'react';
import { MdClose, MdCloudUpload, MdMale, MdPersonAdd, MdCheckCircle } from 'react-icons/md';
import { BiLoaderAlt } from 'react-icons/bi';
import api from '../../services/api';
import duenoService from '../../services/duenoService';
import toast from 'react-hot-toast';
import DuenoFormModal from '../duenos/DuenoFormModal';

const PadrilloFormModal = ({ isOpen, onClose, onSuccess, initialData = null }) => {
    const [formData, setFormData] = useState({
        arete: '',
        nombre: '',
        fecha_nacimiento: '',
        raza: '',
        procedencia: '',
        peso_actual: '',
        tasa_fertilidad: '',
        observaciones: '',
        estado: 'activo',
        duenos: []
    });
    const [loading, setLoading] = useState(false);
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState(null);
    const [razas, setRazas] = useState([]);
    const [availableDuenos, setAvailableDuenos] = useState([]);
    const [isDuenoModalOpen, setIsDuenoModalOpen] = useState(false);

    const fetchData = async () => {
        try {
            const [razasRes, duenosRes] = await Promise.all([
                api.get('/razas'),
                duenoService.getAll()
            ]);
            setRazas(razasRes.data);
            setAvailableDuenos(duenosRes.data.data || duenosRes.data);
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    useEffect(() => {
        if (isOpen) {
            fetchData();
        }
    }, [isOpen]);

    useEffect(() => {
        if (initialData && isOpen) {
            setFormData({
                arete: initialData.arete || '',
                nombre: initialData.nombre || '',
                fecha_nacimiento: initialData.fecha_nacimiento ? initialData.fecha_nacimiento.substring(0, 10) : '',
                raza: initialData.raza || '',
                procedencia: initialData.procedencia || '',
                peso_actual: initialData.peso_actual || '',
                tasa_fertilidad: initialData.tasa_fertilidad || '',
                observaciones: initialData.observaciones || '',
                estado: initialData.estado || 'activo',
                duenos: initialData.duenos ? initialData.duenos.map(d => d.id) : []
            });
            setPreview(initialData.imagen_url ? `http://localhost:4000${initialData.imagen_url}` : null);
        } else if (isOpen) {
            setFormData({
                arete: '',
                nombre: '',
                fecha_nacimiento: '',
                raza: '',
                procedencia: '',
                peso_actual: '',
                tasa_fertilidad: '',
                observaciones: '',
                estado: 'activo',
                duenos: []
            });
            setPreview(null);
            setImage(null);
        }
    }, [initialData, isOpen]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleDuenoToggle = (id) => {
        const currentDuenos = [...formData.duenos];
        const index = currentDuenos.indexOf(id);
        if (index === -1) {
            currentDuenos.push(id);
        } else {
            currentDuenos.splice(index, 1);
        }
        setFormData({ ...formData, duenos: currentDuenos });
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImage(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const data = new FormData();
        Object.keys(formData).forEach(key => {
            if (key === 'duenos') {
                data.append(key, formData[key].join(','));
            } else {
                data.append(key, formData[key]);
            }
        });
        if (image) data.append('imagen', image);

        try {
            if (initialData) {
                await api.put(`/padrillos/${initialData.id}`, data);
                toast.success('Padrillo actualizado correctamente');
            } else {
                await api.post('/padrillos', data);
                toast.success('Padrillo registrado exitosamente');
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

    return (
        <>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/20 backdrop-blur-sm">
                <div className="bg-white w-full max-w-2xl rounded-3xl shadow-premium overflow-hidden animate-in fade-in zoom-in duration-200">
                    <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                        <div>
                            <h2 className="text-xl font-bold text-slate-800">
                                {initialData ? 'Editar Padrillo' : 'Registrar Nuevo Semental'}
                            </h2>
                            <p className="text-sm text-slate-500 font-medium mt-1">Complete los datos del reproductor</p>
                        </div>
                        <button onClick={onClose} className="p-2 rounded-xl transition-all text-slate-400 hover:text-slate-600 hover:bg-slate-100">
                            <MdClose size={24} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="p-8 grid grid-cols-2 gap-6 max-h-[75vh] overflow-y-auto scrollbar-hide">
                        <div className="col-span-2 flex justify-center mb-2">
                            <div className="relative group">
                                <div className="w-32 h-32 rounded-2xl bg-slate-50 border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden transition-all group-hover:border-indigo-400">
                                    {preview ? (
                                        <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                                    ) : (
                                        <MdCloudUpload className="text-slate-300 text-3xl group-hover:text-indigo-400 transition-colors" />
                                    )}
                                </div>
                                <input 
                                    type="file" 
                                    accept="image/*" 
                                    onChange={handleImageChange}
                                    className="absolute inset-0 opacity-0 cursor-pointer z-10"
                                />
                            </div>
                        </div>

                        <div className="col-span-1">
                            <label className="block text-xs font-bold text-slate-600 mb-2">Arete de Identificación *</label>
                            <input name="arete" value={formData.arete} onChange={handleChange} required placeholder="Ej: P-101"
                                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-300 shadow-sm" />
                        </div>
                        <div className="col-span-1">
                            <label className="block text-xs font-bold text-slate-600 mb-2">Nombre del Semental</label>
                            <input name="nombre" value={formData.nombre} onChange={handleChange} placeholder="Opcional"
                                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-300 shadow-sm" />
                        </div>
                        <div className="col-span-1">
                            <label className="block text-xs font-bold text-slate-600 mb-2">Raza Genética</label>
                            <select name="raza" value={formData.raza} onChange={handleChange}
                                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all cursor-pointer shadow-sm">
                                <option value="">Seleccionar Raza</option>
                                {razas.map(r => (
                                    <option key={r.id} value={r.nombre}>{r.nombre}</option>
                                ))}
                            </select>
                        </div>
                        <div className="col-span-1">
                            <label className="block text-xs font-bold text-slate-600 mb-2">Fecha de Nacimiento *</label>
                            <input name="fecha_nacimiento" type="date" value={formData.fecha_nacimiento} onChange={handleChange} required
                                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-sm" />
                        </div>

                        <div className="col-span-2">
                            <div className="flex justify-between items-center mb-2">
                                <label className="block text-xs font-bold text-slate-600">Asignar Dueño(s)</label>
                                <button type="button" onClick={() => setIsDuenoModalOpen(true)} className="text-xs font-bold text-indigo-600 flex items-center gap-1 hover:text-indigo-800 transition-colors">
                                    <MdPersonAdd size={16} /> Nuevo
                                </button>
                            </div>
                            <div className="grid grid-cols-2 gap-3 max-h-32 overflow-y-auto p-3 bg-slate-50 border border-slate-200 rounded-xl scrollbar-hide">
                                {availableDuenos.length === 0 ? (
                                    <p className="col-span-2 text-center text-xs text-slate-400 font-medium py-2">No hay dueños registrados.</p>
                                ) : (
                                    availableDuenos.map(dueno => (
                                        <div 
                                            key={dueno.id} 
                                            onClick={() => handleDuenoToggle(dueno.id)}
                                            className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-all border ${
                                                formData.duenos.includes(dueno.id) 
                                                ? 'bg-indigo-50 border-indigo-200 shadow-sm' 
                                                : 'bg-white border-transparent hover:border-slate-200'
                                            }`}
                                        >
                                            <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                                                formData.duenos.includes(dueno.id) ? 'bg-indigo-500 text-white' : 'bg-slate-100 text-slate-400'
                                            }`}>
                                                {formData.duenos.includes(dueno.id) ? <MdCheckCircle size={14} /> : <span className="text-[10px] font-bold uppercase">{dueno.nombre_completo.charAt(0)}</span>}
                                            </div>
                                            <span className={`text-xs font-semibold truncate ${formData.duenos.includes(dueno.id) ? 'text-indigo-700' : 'text-slate-600'}`}>
                                                {dueno.nombre_completo}
                                            </span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        <div className="col-span-1">
                            <label className="block text-xs font-bold text-slate-600 mb-2">Peso Actual (Kg)</label>
                            <input name="peso_actual" type="number" step="0.1" value={formData.peso_actual} onChange={handleChange} placeholder="0.0"
                                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-300 shadow-sm" />
                        </div>
                        <div className="col-span-1">
                            <label className="block text-xs font-bold text-slate-600 mb-2">Tasa Fertilidad (%)</label>
                            <input name="tasa_fertilidad" type="number" step="0.1" value={formData.tasa_fertilidad} onChange={handleChange} placeholder="0.0"
                                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-300 shadow-sm" />
                        </div>
                        <div className="col-span-1">
                            <label className="block text-xs font-bold text-slate-600 mb-2">Estado del Semental</label>
                            <select name="estado" value={formData.estado} onChange={handleChange}
                                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all cursor-pointer shadow-sm">
                                <option value="activo">Activo</option>
                                <option value="descanso">Descanso</option>
                                <option value="retirado">Retirado</option>
                                <option value="vendido">Vendido</option>
                                <option value="muerto">Muerto</option>
                            </select>
                        </div>
                        <div className="col-span-1">
                            <label className="block text-xs font-bold text-slate-600 mb-2">Procedencia / Linaje</label>
                            <input name="procedencia" value={formData.procedencia} onChange={handleChange} placeholder="Ej: Genética del Norte"
                                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-300 shadow-sm" />
                        </div>
                        <div className="col-span-2">
                            <label className="block text-xs font-bold text-slate-600 mb-2">Observaciones Técnicas</label>
                            <textarea name="observaciones" value={formData.observaciones} onChange={handleChange} rows="3"
                                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none resize-none transition-all placeholder:text-slate-300 shadow-sm" />
                        </div>

                        <div className="col-span-2 flex gap-4 mt-4 pt-6 border-t border-slate-100">
                            <button type="button" onClick={onClose}
                                className="flex-1 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 transition-all shadow-sm active:scale-95">Descartar</button>
                            <button type="submit" disabled={loading}
                                className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-md shadow-indigo-200 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 active:scale-95">
                                {loading ? <BiLoaderAlt className="animate-spin" /> : (initialData ? 'Confirmar Cambios' : 'Registrar Semental')}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            <DuenoFormModal 
                isOpen={isDuenoModalOpen} 
                onClose={() => setIsDuenoModalOpen(false)} 
                onSuccess={fetchData} 
            />
        </>
    );
};

export default PadrilloFormModal;
