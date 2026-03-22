import React, { useState } from 'react';
import { MdClose, MdContentPaste } from 'react-icons/md';
import { BiLoaderAlt } from 'react-icons/bi';
import api from '../../services/api';
import toast from 'react-hot-toast';

const RazaFormModal = ({ isOpen, onClose, onSuccess, initialData = null }) => {
    const [formData, setFormData] = useState({
        nombre: initialData?.nombre || '',
        descripcion: initialData?.descripcion || ''
    });
    const [loading, setLoading] = useState(false);

    React.useEffect(() => {
        if (isOpen) {
            setFormData({
                nombre: initialData?.nombre || '',
                descripcion: initialData?.descripcion || ''
            });
        }
    }, [initialData, isOpen]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (initialData) {
                await api.put(`/razas/${initialData.id}`, formData);
                toast.success('Raza actualizada');
            } else {
                await api.post('/razas', formData);
                toast.success('Raza creada exitosamente');
            }
            onSuccess();
            onClose();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Error al guardar');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/20 backdrop-blur-sm">
            <div className="bg-white w-full max-w-lg rounded-3xl shadow-premium overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <div>
                        <h2 className="text-xl font-bold text-slate-800">
                            {initialData ? 'Editar Raza' : 'Nueva Raza'}
                        </h2>
                        <p className="text-sm text-slate-500 font-medium mt-1">Configuración Genética SWGP</p>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-xl transition-all text-slate-400 hover:text-slate-600 hover:bg-slate-100">
                        <MdClose size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-5">
                    <div>
                        <label className="block text-xs font-bold text-slate-600 mb-2">Nombre de la Raza *</label>
                        <input 
                            name="nombre" 
                            value={formData.nombre} 
                            onChange={(e) => setFormData({...formData, nombre: e.target.value})} 
                            required 
                            placeholder="Ej: Landrace Belga"
                            className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-300 shadow-sm" 
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-600 mb-2">Descripción / Características</label>
                        <textarea 
                            name="descripcion" 
                            value={formData.descripcion} 
                            onChange={(e) => setFormData({...formData, descripcion: e.target.value})} 
                            rows="4"
                            placeholder="Detalles sobre rendimiento, rusticidad..."
                            className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none resize-none transition-all placeholder:text-slate-300 shadow-sm" 
                        />
                    </div>

                    <div className="flex gap-4 mt-6 pt-6 border-t border-slate-100">
                        <button type="button" onClick={onClose}
                            className="flex-1 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 transition-all shadow-sm active:scale-95">Descartar</button>
                        <button type="submit" disabled={loading}
                            className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-md shadow-indigo-200 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 active:scale-95">
                            {loading ? <BiLoaderAlt className="animate-spin" /> : (initialData ? 'Confirmar' : 'Guardar Raza')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default RazaFormModal;
