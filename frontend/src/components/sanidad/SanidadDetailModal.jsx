import React from 'react';
import { 
    MdClose, 
    MdLocalPharmacy, 
    MdAssignmentInd, 
    MdMonitorWeight, 
    MdDateRange, 
    MdNotes, 
    MdFace, 
    MdFormatColorFill,
    MdMedicalServices,
    MdEventAvailable
} from 'react-icons/md';

const SanidadDetailModal = ({ isOpen, onClose, record }) => {
    if (!isOpen || !record) return null;

    const getCategoryStyles = (categoria) => {
        const styles = {
            vacuna: 'bg-emerald-50 text-emerald-600 border-emerald-100',
            antibiotico: 'bg-rose-50 text-rose-600 border-rose-100',
            vitamina: 'bg-amber-50 text-amber-600 border-amber-100',
            antiparasitario: 'bg-indigo-50 text-indigo-600 border-indigo-100',
            hormona: 'bg-pink-50 text-pink-600 border-pink-100',
            anestesico: 'bg-slate-50 text-slate-600 border-slate-100',
            default: 'bg-slate-50 text-slate-600 border-slate-100'
        };
        return styles[categoria] || styles.default;
    };

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/30 backdrop-blur-sm">
            <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-premium overflow-hidden animate-in fade-in zoom-in duration-500 border border-white/20 flex flex-col max-h-[95vh]">
                
                {/* Header Premium - Estilo Suave y Moderno */}
                <div className="bg-gradient-to-br from-emerald-50 via-white to-emerald-50/30 p-8 shrink-0 relative border-b border-emerald-100/50">
                    <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
                        <MdMedicalServices size={120} className="text-emerald-900" />
                    </div>
                    
                    <div className="flex justify-between items-start relative z-10">
                        <div className="flex items-center gap-6">
                            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-emerald-600 shadow-sm border border-emerald-100/50">
                                <MdLocalPharmacy size={32} />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-slate-800 tracking-tight leading-none" style={{ fontFamily: 'Urbanist' }}>Detalle de Intervención</h2>
                                <div className="flex items-center gap-2 mt-2">
                                     <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                     <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">Registro Clínico Validado</p>
                                </div>
                            </div>
                        </div>
                        <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 transition-all bg-white rounded-xl shadow-sm border border-slate-100 hover:shadow-md">
                            <MdClose size={24} />
                        </button>
                    </div>
                </div>

                {/* Content - Espaciado Generoso y Tipografía Limpia */}
                <div className="p-8 space-y-8 overflow-y-auto font-sans flex-1 bg-[#FAFBFF]">
                    
                    {/* Animal Identity Header */}
                    <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center justify-between group transition-all hover:border-emerald-200">
                        <div className="flex items-center gap-5">
                             <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-500 group-hover:scale-105 transition-transform shadow-inner">
                                   <MdAssignmentInd size={28} />
                             </div>
                             <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Identidad Animal</p>
                                <h3 className="text-xl font-bold text-slate-800 tracking-tight">
                                    {record.animal_nombre} <span className="text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-lg ml-2 border border-emerald-100 font-black">#{record.animal_arete || 'S/A'}</span>
                                </h3>
                             </div>
                        </div>
                        <div className="text-right">
                             <span className="px-4 py-1.5 bg-slate-50 text-slate-600 text-[10px] font-black rounded-full uppercase tracking-widest border border-slate-100">
                                 {record.tipo_animal}
                             </span>
                        </div>
                    </div>

                    {/* Stats & Treatment Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         {/* Card Medicamento */}
                         <div className="bg-white p-7 rounded-[2rem] border border-slate-100 shadow-sm space-y-4">
                             <div className="flex items-center gap-2">
                                  <div className="p-2 bg-indigo-50 text-indigo-500 rounded-lg">
                                       <MdFormatColorFill size={18} />
                                  </div>
                                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Procedimiento</p>
                             </div>
                             <div>
                                  <p className="text-lg font-bold text-slate-900 leading-tight mb-1">{record.medicamento_nombre}</p>
                                  <div className="flex items-baseline gap-2 mt-2">
                                       <p className="text-3xl font-black text-slate-800">{record.dosis_aplicada || '—'}</p>
                                       <p className="text-xs font-bold text-slate-500 uppercase">Dosis</p>
                                  </div>
                                  <div className={`mt-4 inline-flex items-center px-3 py-1 rounded-lg text-[9px] font-black uppercase border tracking-widest ${getCategoryStyles(record.medicamento_categoria)}`}>
                                      {record.medicamento_categoria}
                                  </div>
                             </div>
                         </div>

                         {/* Card Estado Clínico */}
                         <div className="bg-white p-7 rounded-[2rem] border border-slate-100 shadow-sm space-y-4">
                             <div className="flex items-center gap-2">
                                  <div className="p-2 bg-rose-50 text-rose-500 rounded-lg">
                                       <MdFace size={18} />
                                  </div>
                                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Estado Clínico</p>
                             </div>
                             <div className="min-h-[100px] flex flex-col justify-between">
                                  <p className="text-sm font-semibold text-slate-600 italic leading-relaxed">
                                      "{record.diagnostico || record.motivo || 'Sin diagnóstico detallado'}"
                                  </p>
                                  {record.temperatura && (
                                      <div className="mt-4 flex items-center gap-3 py-2 px-4 bg-rose-50/50 rounded-xl border border-rose-100 w-fit">
                                          <MdMonitorWeight className="text-rose-500" size={16} />
                                          <p className="text-xs font-bold text-slate-700">T°: <span className="text-rose-600 font-black">{record.temperatura}°C</span></p>
                                      </div>
                                  )}
                             </div>
                         </div>
                    </div>

                    {/* Timeline & Responsibility Section */}
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-8 relative overflow-hidden">
                        <div className="space-y-4">
                            <div className="flex items-center gap-2">
                                <MdDateRange className="text-emerald-500" size={20} />
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Cronología</p>
                            </div>
                            <div className="space-y-3">
                                <div className="flex items-center gap-3">
                                     <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                                     <p className="text-sm font-bold text-slate-700">Aplicado el {new Date(record.fecha_aplicacion).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
                                </div>
                                {record.fecha_proxima_aplicacion && (
                                    <div className="flex items-center gap-3">
                                         <MdEventAvailable className="text-indigo-400" size={16} />
                                         <p className="text-xs font-black text-indigo-500 uppercase tracking-tighter bg-indigo-50 px-3 py-1 rounded-lg">Refuerzo: {new Date(record.fecha_proxima_aplicacion).toLocaleDateString()}</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="space-y-4 md:border-l md:pl-8 border-slate-50">
                            <div className="flex items-center gap-2">
                                <MdAssignmentInd className="text-emerald-500" size={20} />
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Responsable Técnico</p>
                            </div>
                            <p className="text-base font-black text-slate-800 uppercase tracking-tight">{record.veterinario || 'Veterinario no asignado'}</p>
                            <p className="text-[10px] text-slate-400 font-medium">Validado por Control Sanitario</p>
                        </div>
                    </div>

                    {/* Observaciones con Estilo Soft */}
                    {record.observaciones && (
                        <div className="space-y-3 px-2">
                            <div className="flex items-center gap-2">
                                 <MdNotes className="text-emerald-500" size={18} />
                                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Notas Clínicas Adicionales</p>
                            </div>
                            <div className="bg-white p-6 rounded-[2rem] border-2 border-dashed border-slate-100">
                                <p className="text-sm text-slate-500 leading-relaxed font-medium italic">{record.observaciones}</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Minimalista */}
                <div className="px-10 py-8 bg-white border-t border-slate-50 flex gap-4 shrink-0 justify-center">
                    <button 
                        onClick={onClose} 
                        className="min-w-[200px] py-4 bg-slate-900 text-white rounded-2xl font-bold text-sm shadow-lg shadow-slate-200 hover:bg-slate-800 transition-all active:scale-95 flex items-center justify-center gap-2"
                    >
                        Entendido
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SanidadDetailModal;
