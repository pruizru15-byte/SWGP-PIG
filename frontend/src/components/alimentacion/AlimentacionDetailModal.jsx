import React from 'react';
import { 
    MdClose, 
    MdRestaurant, 
    MdGroups, 
    MdScale, 
    MdCalendarToday, 
    MdHistory, 
    MdTimer, 
    MdDescription,
    MdPerson,
    MdTrendingUp
} from 'react-icons/md';

const AlimentacionDetailModal = ({ isOpen, onClose, record }) => {
    if (!isOpen || !record) return null;

    // Calcular días transcurridos
    const fechaAlimentacion = new Date(record.fecha_alimentacion);
    const hoy = new Date();
    const diffTime = Math.abs(hoy - fechaAlimentacion);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    const frecuenciaLabels = {
        'una_vez_dia': 'Una vez al día',
        'dos_veces_dia': 'Dos veces al día',
        'tres_veces_dia': 'Tres veces al día',
        'libre_demanda': 'A libre demanda'
    };

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/30 backdrop-blur-sm">
            <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-premium overflow-hidden animate-in fade-in zoom-in duration-300 border border-white/20 flex flex-col max-h-[95vh]">
                
                {/* Header Premium */}
                <div className="bg-gradient-to-br from-indigo-50 via-white to-blue-50/30 p-8 shrink-0 relative border-b border-indigo-100/30">
                    <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                        <MdRestaurant size={100} className="text-indigo-900" />
                    </div>
                    
                    <div className="flex justify-between items-start relative z-10">
                        <div className="flex items-center gap-6">
                            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-indigo-600 shadow-sm border border-indigo-100/50">
                                <MdRestaurant size={32} />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-slate-800 tracking-tight leading-none" style={{ fontFamily: 'Urbanist' }}>Detalle de Alimentación</h2>
                                <div className="flex items-center gap-2 mt-2">
                                     <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                     <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">Registro Nutricional Confirmado</p>
                                </div>
                            </div>
                        </div>
                        <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 transition-all bg-white rounded-xl shadow-sm border border-slate-100">
                            <MdClose size={24} />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="p-8 space-y-8 overflow-y-auto font-sans flex-1 bg-[#FAFBFF]">
                    
                    {/* Days Counter - NEW FEATURE requested by user */}
                    <div className="bg-gradient-to-r from-indigo-600 to-blue-600 p-8 rounded-[2rem] text-white shadow-lg relative overflow-hidden group">
                        <MdHistory className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-700" size={150} />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <p className="text-indigo-100 text-[10px] font-black uppercase tracking-widest mb-1">Impacto Temporal</p>
                                <h3 className="text-3xl font-black tracking-tight leading-none">
                                    {diffDays} <span className="text-lg font-bold opacity-80">días</span>
                                </h3>
                                <p className="text-indigo-100 text-xs font-semibold mt-2">Transcurridos desde este registro</p>
                            </div>
                            <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-md border border-white/20">
                                <MdTimer size={32} className="text-white" />
                            </div>
                        </div>
                    </div>

                    {/* Animal / Group Identity */}
                    <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center justify-between">
                        <div className="flex items-center gap-5">
                             <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-500 shadow-inner">
                                   <MdGroups size={28} />
                             </div>
                             <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Destinatario</p>
                                <h3 className="text-xl font-bold text-slate-800 tracking-tight">
                                    {record.animal_nombre} 
                                    {record.animal_arete && <span className="text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-lg ml-2 border border-indigo-100 font-black text-sm">#{record.animal_arete}</span>}
                                </h3>
                                {record.numero_animales && (
                                    <p className="text-xs font-bold text-slate-500 mt-1">Grupo de <span className="text-indigo-600">{record.numero_animales}</span> animales</p>
                                )}
                             </div>
                        </div>
                        <div className="text-right">
                             <span className="px-4 py-1.5 bg-slate-50 text-slate-600 text-[10px] font-black rounded-full uppercase tracking-widest border border-slate-100">
                                 {record.tipo_animal}
                             </span>
                        </div>
                    </div>

                    {/* Alimento & Cantidad Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <div className="bg-white p-7 rounded-[2rem] border border-slate-100 shadow-sm space-y-4">
                             <div className="flex items-center gap-2">
                                  <div className="p-2 bg-blue-50 text-blue-500 rounded-lg">
                                       <MdTrendingUp size={18} />
                                  </div>
                                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Suministro</p>
                             </div>
                             <div>
                                  <p className="text-lg font-bold text-slate-900 leading-tight mb-1">{record.alimento_nombre}</p>
                                  <div className="flex items-baseline gap-2 mt-2">
                                       <p className="text-3xl font-black text-slate-800">{record.cantidad || '—'}</p>
                                       <p className="text-xs font-bold text-slate-500 uppercase">Kg / ración</p>
                                  </div>
                                  <div className={`mt-4 inline-flex items-center px-3 py-1 rounded-lg text-[9px] font-black uppercase border tracking-widest bg-blue-50 text-blue-600 border-blue-100`}>
                                      {record.alimento_categoria}
                                  </div>
                             </div>
                         </div>

                         <div className="bg-white p-7 rounded-[2rem] border border-slate-100 shadow-sm space-y-4">
                             <div className="flex items-center gap-2">
                                  <div className="p-2 bg-indigo-50 text-indigo-500 rounded-lg">
                                       <MdTimer size={18} />
                                  </div>
                                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Frecuencia</p>
                             </div>
                             <div className="min-h-[80px] flex flex-col justify-center">
                                  <p className="text-lg font-black text-slate-800">
                                      {frecuenciaLabels[record.frecuencia] || record.frecuencia}
                                  </p>
                                  <p className="text-xs font-semibold text-slate-500 mt-2 italic">
                                      Rutina de alimentación diaria programada.
                                  </p>
                             </div>
                         </div>
                    </div>

                    {/* Timeline & Notes */}
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
                        <div className="flex items-center justify-between pb-6 border-b border-slate-50">
                             <div className="flex items-center gap-3">
                                  <div className="p-2 bg-emerald-50 text-emerald-500 rounded-xl">
                                       <MdCalendarToday size={20} />
                                  </div>
                                  <div>
                                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Fecha de Registro</p>
                                       <p className="text-sm font-black text-slate-800">{new Date(record.fecha_alimentacion).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
                                  </div>
                             </div>
                             <div className="text-right">
                                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Registrado por</p>
                                  <div className="flex items-center justify-end gap-2 mt-1">
                                       <MdPerson className="text-slate-300" />
                                       <p className="text-sm font-black text-slate-700">Sistema / Admin</p>
                                  </div>
                             </div>
                        </div>

                        {record.observaciones && (
                            <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                     <MdDescription className="text-indigo-400" size={18} />
                                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Observaciones Nutricionales</p>
                                </div>
                                <div className="p-6 bg-slate-50/50 rounded-2xl border-2 border-dashed border-slate-100">
                                    <p className="text-sm text-slate-600 leading-relaxed font-medium italic">"{record.observaciones}"</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="px-10 py-8 bg-white border-t border-slate-50 flex gap-4 shrink-0 justify-center">
                    <button 
                        onClick={onClose} 
                        className="min-w-[200px] py-4 bg-indigo-600 text-white rounded-2xl font-bold text-sm shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95"
                    >
                        Cerrar Registro
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AlimentacionDetailModal;
