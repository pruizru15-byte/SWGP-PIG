import React from 'react';
import { 
    MdClose, 
    MdPerson, 
    MdEmail, 
    MdPhone, 
    MdAdminPanelSettings, 
    MdHistory, 
    MdEventAvailable, 
    MdFingerprint,
    MdSecurity,
    MdBadge
} from 'react-icons/md';

const UserDetailModal = ({ isOpen, onClose, user }) => {
    if (!isOpen || !user) return null;

    const getRoleStyles = (rol) => {
        switch (rol) {
            case 'administrador': return 'bg-indigo-50 text-indigo-600 border-indigo-100';
            case 'consultor': return 'bg-amber-50 text-amber-600 border-amber-100';
            default: return 'bg-blue-50 text-blue-600 border-blue-100';
        }
    };

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">
            <div className="bg-white w-full max-w-4xl rounded-[3rem] shadow-premium overflow-hidden animate-in fade-in zoom-in duration-300 border border-white/20 flex flex-col max-h-[90vh]">
                
                {/* Header Premium - Estilo Suave e Indigo (Combina con el sistema) */}
                <div className="bg-gradient-to-br from-indigo-50 via-white to-indigo-50/30 p-10 shrink-0 relative border-b border-indigo-100/50">
                    <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
                        <MdSecurity size={120} className="text-indigo-900" />
                    </div>
                    
                    <div className="flex justify-between items-start relative z-10">
                        <div className="flex items-center gap-8">
                            <div className="w-24 h-24 bg-white rounded-[2rem] flex items-center justify-center text-indigo-600 shadow-sm border border-indigo-100/50">
                                <span className="text-4xl font-light" style={{ fontFamily: 'Urbanist' }}>
                                    {user.nombre_usuario.substring(0, 2).toUpperCase()}
                                </span>
                            </div>
                            <div className="space-y-3">
                                <div className="flex items-center gap-3">
                                     <span className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-[0.2em] border shadow-sm ${user.activo ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-red-50 text-red-600 border-red-100'}`}>
                                         {user.activo ? 'Cuenta Activa' : 'Cuenta Suspendida'}
                                     </span>
                                     <span className="text-slate-400 text-[10px] font-semibold tracking-widest uppercase">Member ID: #{user.id.toString().padStart(3, '0')}</span>
                                </div>
                                <h2 className="text-4xl font-medium text-slate-800 tracking-tight leading-none" style={{ fontFamily: 'Urbanist' }}>
                                    {user.nombre} {user.apellido}
                                </h2>
                                <p className="text-indigo-600/80 font-normal text-lg italic flex items-center gap-2">
                                     <MdFingerprint className="text-indigo-400" />
                                     @{user.nombre_usuario}
                                </p>
                            </div>
                        </div>
                        <button onClick={onClose} className="p-3 text-slate-400 hover:text-slate-600 transition-all bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md">
                            <MdClose size={28} />
                        </button>
                    </div>
                </div>

                {/* Content - Diseño Horizontal Suave en Azul/Indigo */}
                <div className="p-10 bg-[#FAFBFF] flex-1 overflow-y-auto custom-scrollbar">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        
                        {/* Columna 1: Perfil de Acceso */}
                        <div className="space-y-6">
                             <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6 h-full transition-transform hover:-translate-y-1">
                                  <div className="flex items-center gap-3 pb-4 border-b border-slate-50">
                                       <div className="p-3 bg-indigo-50/50 text-indigo-500 rounded-2xl">
                                            <MdAdminPanelSettings size={22} />
                                       </div>
                                       <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Nivel de Acceso</p>
                                  </div>
                                  
                                  <div className="space-y-8">
                                       <div>
                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2">Rol Asignado</p>
                                            <span className={`inline-flex px-4 py-1.5 rounded-xl text-xs font-semibold uppercase tracking-wider border shadow-sm ${getRoleStyles(user.rol)}`}>
                                                {user.rol}
                                            </span>
                                       </div>
                                       <div>
                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2">Identificación de Usuario</p>
                                            <div className="flex items-center gap-3 py-1">
                                                 <MdBadge className="text-slate-400" size={20} />
                                                 <p className="text-xl font-semibold text-slate-800 tracking-tight">{user.nombre_usuario}</p>
                                            </div>
                                       </div>
                                       <div className="pt-6 mt-4 border-t border-slate-50">
                                            <div className="flex items-center gap-3">
                                                 <MdEventAvailable className="text-slate-400" size={16} />
                                                 <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Registrado: {new Date(user.fecha_creacion).toLocaleDateString()}</p>
                                            </div>
                                       </div>
                                  </div>
                             </div>
                        </div>

                        {/* Columna Privacidad y Conectividad */}
                        <div className="md:col-span-2 space-y-8">
                             {/* Fila superior de contacto */}
                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                  <div className="bg-white p-7 rounded-[2.5rem] border border-slate-100 shadow-sm flex items-center gap-6 group transition-all hover:bg-white hover:border-indigo-100 hover:shadow-md">
                                       <div className="w-14 h-14 bg-blue-50/50 text-blue-500 rounded-2xl flex items-center justify-center shadow-inner group-hover:bg-blue-50 transition-colors">
                                            <MdEmail size={24} />
                                       </div>
                                       <div className="min-w-0 flex-1">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Correo Electrónico</p>
                                            <p className="text-base font-semibold text-slate-700 leading-tight break-all underline decoration-blue-100 decoration-2 underline-offset-4">{user.correo}</p>
                                       </div>
                                  </div>
                                  <div className="bg-white p-7 rounded-[2.5rem] border border-slate-100 shadow-sm flex items-center gap-6 group transition-all hover:bg-white hover:border-indigo-100 hover:shadow-md">
                                       <div className="w-14 h-14 bg-indigo-50/50 text-indigo-500 rounded-2xl flex items-center justify-center shadow-inner group-hover:bg-indigo-50 transition-colors">
                                            <MdPhone size={24} />
                                       </div>
                                       <div className="min-w-0">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Contacto Directo</p>
                                            <p className="text-lg font-semibold text-slate-800 tracking-tight">{user.telefono || 'Sin teléfono'}</p>
                                       </div>
                                  </div>
                             </div>

                             {/* Historial de Actividad Transparente */}
                             <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm relative overflow-hidden group">
                                  <div className="absolute top-0 right-0 p-8 opacity-[0.03] text-indigo-900 pointer-events-none group-hover:scale-110 transition-transform">
                                       <MdHistory size={140} />
                                  </div>

                                  <div className="flex items-center gap-3 mb-8">
                                       <div className="p-2 bg-slate-50 text-slate-400 rounded-xl">
                                            <MdHistory size={20} />
                                       </div>
                                       <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em]">Traza de Actividad</p>
                                  </div>

                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
                                       <div className="space-y-2">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Última Sincronización</p>
                                            <p className="text-lg font-semibold text-slate-700 leading-snug">
                                                {user.ultimo_acceso ? new Date(user.ultimo_acceso).toLocaleString('es-ES', { day: '2-digit', month: 'long', hour: '2-digit', minute: '2-digit' }) : 'Sin actividad previa'}
                                            </p>
                                       </div>
                                       <div className="space-y-2 border-l border-slate-50 pl-10">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Estado de Privacidad</p>
                                            <div className="flex items-center gap-3">
                                                 <div className={`w-2.5 h-2.5 rounded-full ${user.activo ? 'bg-emerald-400' : 'bg-red-400 animate-pulse'}`}></div>
                                                 <p className="text-base font-semibold text-slate-800 uppercase tracking-tight">{user.activo ? 'Usuario Verificado' : 'Acceso Restringido'}</p>
                                            </div>
                                       </div>
                                  </div>
                             </div>

                             <div className="p-8 bg-indigo-50/30 rounded-[2.5rem] border border-indigo-100/50 border-dashed">
                                 <p className="text-[10px] text-indigo-400 font-semibold leading-relaxed text-center uppercase tracking-[0.2em]">
                                     Seguridad Cifrada GR PRO • Cumplimento de Políticas de Privacidad
                                 </p>
                             </div>
                        </div>
                    </div>
                </div>

                {/* Footer Minimalista Firmado */}
                <div className="px-12 py-10 bg-white border-t border-slate-50 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-4 opacity-70">
                         <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white text-[10px] font-black tracking-widest">GR</div>
                         <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em]">Gestión de Accesos Granja Ruest</p>
                    </div>
                    <button 
                        onClick={onClose} 
                        className="min-w-[200px] py-4 bg-slate-900 text-white rounded-2xl font-bold text-sm shadow-xl shadow-slate-200 hover:bg-slate-800 transition-all active:scale-95"
                    >
                        Cerrar Ficha Técnico
                    </button>
                </div>
            </div>
        </div>
    );
};

export default UserDetailModal;
