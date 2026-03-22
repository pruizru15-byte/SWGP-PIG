import React, { useState, useEffect } from 'react';
import { MdClose, MdChildCare, MdFemale, MdMale } from 'react-icons/md';
import { BiLoaderAlt } from 'react-icons/bi';
import api from '../../services/api';

const CochinitosListModal = ({ isOpen, onClose, paricionId, cerdaNombre }) => {
    const [loading, setLoading] = useState(true);
    const [cochinitos, setCochinitos] = useState([]);

    useEffect(() => {
        if (isOpen && paricionId) {
            fetchCochinitos();
        }
    }, [isOpen, paricionId]);

    const fetchCochinitos = async () => {
        setLoading(true);
        try {
            const response = await api.get('/cochinitos', { params: { paricion_id: paricionId, limit: 100 } });
            setCochinitos(response.data.data || []);
        } catch (error) {
            console.error("Error fetching cochinitos");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-md">
            <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden border border-slate-100 animate-in fade-in zoom-in duration-300">
                <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-indigo-600">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-white">
                            <MdChildCare size={28} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white">Crías de la Camada</h2>
                            <p className="text-indigo-100 text-xs font-medium mt-0.5">Madre: {cerdaNombre}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-xl transition-all text-white/50 hover:text-white hover:bg-white/10">
                        <MdClose size={24} />
                    </button>
                </div>

                <div className="p-8 max-h-[60vh] overflow-y-auto">
                    {loading ? (
                        <div className="py-12 text-center">
                            <BiLoaderAlt className="w-10 h-10 text-indigo-500 animate-spin mx-auto" />
                            <p className="text-slate-500 text-sm mt-4">Cargando cochinitos...</p>
                        </div>
                    ) : cochinitos.length === 0 ? (
                        <div className="py-12 text-center text-slate-400 font-medium">No se encontraron cochinitos registrados para esta parición.</div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {cochinitos.map((c) => (
                                <div key={c.id} className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:border-indigo-200 transition-all group">
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-sm ${c.sexo === 'hembra' ? 'bg-pink-100 text-pink-600' : 'bg-blue-100 text-blue-600'}`}>
                                        {c.sexo === 'hembra' ? <MdFemale size={24} /> : <MdMale size={24} />}
                                    </div>
                                    <div>
                                        <p className="text-sm font-black text-slate-800 tracking-tight">#{c.arete}</p>
                                        <div className="flex items-center gap-2 mt-0.5">
                                            <span className="text-[10px] font-bold text-slate-400 uppercase">{c.estado}</span>
                                            <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                                            <span className="text-[10px] font-bold text-indigo-500 uppercase">{c.peso_nacimiento} Kg</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="px-8 py-6 bg-slate-50 border-t border-slate-100 flex justify-end">
                    <button onClick={onClose} className="px-8 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 transition-all shadow-sm active:scale-95">
                        Cerrar Lista
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CochinitosListModal;
