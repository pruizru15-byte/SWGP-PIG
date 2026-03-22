import React from 'react';
import { MdClose, MdCalendarToday, MdFavorite, MdChildCare, MdAutoAwesome } from 'react-icons/md';

const GestacionSummaryModal = ({ isOpen, onClose, gestacion }) => {
    if (!isOpen || !gestacion) return null;

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-md">
            <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-50 animate-in fade-in zoom-in duration-300">
                {/* Header Estilo Premium */}
                <div className="bg-gradient-to-br from-indigo-600 to-indigo-700 p-8">
                    <div className="flex justify-between items-start">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-white backdrop-blur-sm shadow-inner">
                                <MdAutoAwesome size={28} />
                            </div>
                            <div>
                                <h2 className="text-2xl font-black text-white tracking-tight" style={{ fontFamily: 'Urbanist' }}>Resumen de Ciclo</h2>
                                <p className="text-indigo-100 text-[10px] font-bold uppercase tracking-widest mt-1">Ciclo finalizado con éxito</p>
                            </div>
                        </div>
                        <button onClick={onClose} className="p-2 text-white/50 hover:text-white transition-all bg-white/10 rounded-xl">
                            <MdClose size={24} />
                        </button>
                    </div>
                </div>

                <div className="p-10 space-y-8 font-sans">
                    {/* Madre Info */}
                    <div className="flex items-center justify-between pb-6 border-b border-slate-100">
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Madre Reproductora</p>
                            <p className="text-xl font-bold text-slate-800">{gestacion.cerda_nombre} <span className="text-slate-400 font-medium">#{gestacion.cerda_arete}</span></p>
                        </div>
                        <div className="text-right">
                             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">ID Ciclo</p>
                             <p className="text-sm font-black text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg">#{gestacion.id}</p>
                        </div>
                    </div>

                    {/* Timeline */}
                    <div className="relative space-y-10">
                        {/* Línea conectora */}
                        <div className="absolute left-[23px] top-6 bottom-6 w-0.5 bg-dashed border-l-2 border-indigo-100"></div>

                        {/* Fecha de Monta */}
                        <div className="flex items-start gap-6 relative z-10">
                            <div className="w-12 h-12 bg-white border-4 border-indigo-50 rounded-2xl flex items-center justify-center text-indigo-500 shadow-sm">
                                <MdFavorite size={24} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Fecha de Monta / Servicio</p>
                                <p className="text-base font-bold text-slate-700">
                                    {new Date(gestacion.fecha_servicio).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}
                                </p>
                                <p className="text-xs font-medium text-slate-500 mt-0.5">Padrillo: {gestacion.padrillo_arete || 'Padrillo Externo'}</p>
                            </div>
                        </div>

                        {/* Fecha de Parto */}
                        <div className="flex items-start gap-6 relative z-10">
                            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
                                <MdCalendarToday size={24} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Fecha de Parto Registrado</p>
                                <p className="text-base font-bold text-slate-800">
                                    {new Date(gestacion.fecha_parto_real).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}
                                </p>
                                <div className="mt-2 flex items-center gap-2">
                                     <span className="bg-emerald-100 text-emerald-600 text-[10px] font-black px-2 py-0.5 rounded-md uppercase tracking-widest">Parto Exitoso</span>
                                </div>
                            </div>
                        </div>

                        {/* Resultado */}
                        <div className="flex items-start gap-6 relative z-10">
                            <div className="w-12 h-12 bg-white border-4 border-pink-50 rounded-2xl flex items-center justify-center text-pink-500 shadow-sm">
                                <MdChildCare size={24} />
                            </div>
                            <div className="flex-1">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Resultado de Camada</p>
                                <div className="flex items-center gap-4">
                                     <p className="text-3xl font-black text-slate-900 leading-none">{gestacion.lechones_vivos}</p>
                                     <p className="text-sm font-bold text-slate-500 uppercase tracking-tight">Lechones <br/>Vivos</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer bloqueado */}
                <div className="px-10 py-8 bg-slate-50 border-t border-slate-100 text-center">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center justify-center gap-2">
                         No se permiten modificaciones en ciclos finalizados
                    </p>
                    <button 
                        onClick={onClose} 
                        className="w-full py-4 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold text-sm shadow-sm hover:bg-slate-50 transition-all active:scale-95"
                    >
                        Cerrar Resumen
                    </button>
                </div>
            </div>
        </div>
    );
};

export default GestacionSummaryModal;
