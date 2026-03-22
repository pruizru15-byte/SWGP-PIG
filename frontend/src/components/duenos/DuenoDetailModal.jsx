import React from 'react';
import { 
    MdClose, 
    MdAssignmentInd, 
    MdPhone, 
    MdEmail, 
    MdLocationOn, 
    MdNotes, 
    MdMap, 
    MdBusiness,
    MdCreditCard,
    MdEvent
} from 'react-icons/md';

const DuenoDetailModal = ({ isOpen, onClose, dueno }) => {
    if (!isOpen || !dueno) return null;

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/30 backdrop-blur-sm">
            <div className="bg-white w-full max-w-5xl rounded-[3rem] shadow-premium overflow-hidden animate-in fade-in zoom-in duration-300 border border-white/20 flex flex-col max-h-[95vh]">
                
                {/* Header Premium - Estilo Soft & Professional */}
                <div className="bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0F172A] p-12 shrink-0 relative overflow-hidden">
                    {/* Watermark Decorativa Muy Sutil */}
                    <div className="absolute -right-16 -bottom-16 opacity-[0.03] pointer-events-none transform rotate-12">
                        <MdBusiness size={400} className="text-white" />
                    </div>
                    
                    <div className="flex justify-between items-start relative z-10">
                        <div className="flex items-center gap-10">
                            <div className="w-28 h-28 bg-white/5 backdrop-blur-2xl rounded-[2.5rem] flex items-center justify-center text-white/90 shadow-2xl border border-white/10 ring-1 ring-white/20">
                                <span className="text-5xl font-light tracking-tighter" style={{ fontFamily: 'Urbanist' }}>{dueno.nombre_completo.charAt(0).toUpperCase()}</span>
                            </div>
                            <div className="space-y-4">
                                <div className="flex items-center gap-4">
                                     <span className="px-4 py-1.5 bg-indigo-500/10 text-indigo-300 text-[9px] font-bold rounded-full uppercase tracking-[0.3em] border border-indigo-500/20 shadow-inner">Registro Certificado</span>
                                     <span className="text-white/30 text-[10px] font-semibold tracking-widest uppercase">Member ID: {dueno.id.toString().padStart(4, '0')}</span>
                                </div>
                                <h2 className="text-5xl font-medium text-white tracking-tight leading-none" style={{ fontFamily: 'Urbanist' }}>
                                    {dueno.nombre_completo}
                                </h2>
                                <div className="flex items-center gap-2">
                                     <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                                     <p className="text-slate-400 font-normal text-xl tracking-wide">Propietario Asociado • Granja Ruest</p>
                                </div>
                            </div>
                        </div>
                        <button onClick={onClose} className="p-3 text-white/40 hover:text-white transition-all bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 hover:shadow-lg backdrop-blur-lg">
                            <MdClose size={32} />
                        </button>
                    </div>
                </div>

                {/* Content - Diseño Horizontal Suave */}
                <div className="p-12 bg-[#FBFDFF] flex-1 overflow-y-auto custom-scrollbar">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
                        
                        {/* Columna 1: Datos de Identidad (Vertical en su caja) */}
                        <div className="md:col-span-4 lg:col-span-3 space-y-8">
                             <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-8 h-full">
                                  <div className="flex items-center gap-4 pb-6 border-b border-slate-50">
                                       <div className="p-3 bg-indigo-50/50 text-indigo-500 rounded-2xl">
                                            <MdAssignmentInd size={24} />
                                       </div>
                                       <p className="text-[11px] font-bold text-slate-500 uppercase tracking-[0.2em]">Identidad</p>
                                  </div>
                                  
                                  <div className="space-y-8">
                                       <div>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Modalidad Documentaria</p>
                                            <p className="text-sm font-semibold text-slate-600 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100 w-fit">{dueno.tipo_documento}</p>
                                       </div>
                                       <div>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Clave Identificadora</p>
                                            <div className="flex items-center gap-3 py-1">
                                                 <MdCreditCard className="text-indigo-400" size={20} />
                                                 <p className="text-2xl font-semibold text-slate-800 tracking-tighter">{dueno.numero_documento}</p>
                                            </div>
                                       </div>
                                       {dueno.fecha_creacion && (
                                           <div className="pt-8 mt-4 border-t border-slate-50">
                                                <div className="flex items-center gap-3">
                                                     <MdEvent className="text-slate-400" size={18} />
                                                     <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">Antigüedad: {new Date(dueno.fecha_creacion).getFullYear()}</p>
                                                </div>
                                           </div>
                                       )}
                                  </div>
                             </div>
                        </div>

                        {/* Columna 2: Contacto y Ubicación (Horizontal-ish) */}
                        <div className="md:col-span-8 lg:col-span-9 space-y-10">
                             {/* Fila superior de contacto con letra suave */}
                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                                  <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex items-center gap-8 group transition-all hover:bg-[#F8FAFF]">
                                       <div className="w-16 h-16 bg-blue-50/50 text-blue-500 rounded-2xl flex items-center justify-center shadow-inner group-hover:bg-blue-100/50 transition-colors">
                                            <MdPhone size={28} />
                                       </div>
                                       <div className="min-w-0 flex-1">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Canal Telefónico</p>
                                            <p className="text-xl font-semibold text-slate-800 tracking-tight whitespace-nowrap overflow-visible">
                                                {dueno.telefono || 'No proporcionado'}
                                            </p>
                                       </div>
                                  </div>
                                  <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex items-center gap-8 group transition-all hover:bg-[#F8FAFF]">
                                       <div className="w-16 h-16 bg-indigo-50/50 text-indigo-500 rounded-2xl flex items-center justify-center shadow-inner group-hover:bg-indigo-100/50 transition-colors">
                                            <MdEmail size={28} />
                                       </div>
                                       <div className="min-w-0 flex-1">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Directorio Electrónico</p>
                                            <p className="text-base font-semibold text-slate-800 tracking-tight break-all leading-tight">
                                                {dueno.correo || 'Pendiente de asignación'}
                                            </p>
                                       </div>
                                  </div>
                             </div>

                             {/* Caja de Ubicación Completa */}
                             <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm relative overflow-hidden group min-h-[160px]">
                                  <div className="absolute -top-4 -right-4 text-indigo-50/20 group-hover:scale-105 transition-transform duration-700">
                                       <MdMap size={180} />
                                  </div>
                                  
                                  <div className="flex items-center gap-4 mb-8">
                                       <div className="p-3 bg-slate-50 text-slate-400 rounded-2xl border border-slate-100">
                                            <MdLocationOn size={22} />
                                       </div>
                                       <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em]">Referencia Territorial</p>
                                  </div>

                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-12 relative z-10">
                                       <div className="space-y-2">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Residencia Fiscal/Privada</p>
                                            <p className="text-xl font-medium text-slate-700 leading-relaxed max-w-[90%] break-words">
                                                {dueno.direccion || 'Sin dirección registrada en sistema'}
                                            </p>
                                       </div>
                                       <div className="space-y-2 border-l border-slate-50 pl-8">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Comuna / Departamento</p>
                                            <div className="flex items-center gap-3">
                                                 <div className="w-2.5 h-2.5 rounded-full bg-emerald-400/80"></div>
                                                 <p className="text-2xl font-semibold text-slate-800 tracking-tight uppercase">{dueno.ciudad || 'Nacional'}</p>
                                            </div>
                                       </div>
                                  </div>
                             </div>

                             {/* Observaciones con Párrafo Suave */}
                             {dueno.observaciones && (
                                <div className="space-y-4 px-4">
                                    <div className="flex items-center gap-3">
                                        <MdNotes size={22} className="text-slate-300" />
                                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Anotaciones de Perfil</p>
                                    </div>
                                    <div className="bg-slate-50/50 p-8 rounded-[2.5rem] border border-slate-100 border-dashed">
                                        <p className="text-base text-slate-500 leading-relaxed font-normal italic pr-4">
                                            "{dueno.observaciones}"
                                        </p>
                                    </div>
                                </div>
                             )}
                        </div>
                    </div>
                </div>

                {/* Footer Minimalista Firmado */}
                <div className="px-12 py-10 bg-white border-t border-slate-50 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-5">
                         <div className="px-4 py-2 rounded-xl bg-slate-900 flex items-center justify-center text-white text-xs font-bold tracking-widest">
                             GR PRO
                         </div>
                         <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-[0.3em]">Validación Sistémica de Socio</p>
                    </div>
                    <button 
                        onClick={onClose} 
                        className="min-w-[200px] py-4 bg-slate-100 text-slate-600 border border-slate-200 rounded-2xl font-bold text-sm hover:bg-slate-200 hover:text-slate-800 transition-all active:scale-95 shadow-sm"
                    >
                        Finalizar Revisión
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DuenoDetailModal;
