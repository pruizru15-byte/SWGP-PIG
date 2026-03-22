import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  MdSearch, 
  MdFilterList, 
  MdAddCircle, 
  MdFemale, 
  MdChevronRight,
  MdCalendarToday,
  MdRestaurant,
  MdHistory,
  MdFileDownload,
  MdChildCare
} from 'react-icons/md';
import { BiLoaderAlt } from 'react-icons/bi';
import api from '../services/api';
import toast from 'react-hot-toast';
import MadreFormModal from '../components/cerdas/MadreFormModal';
import GestacionSummaryModal from '../components/cerdas/GestacionSummaryModal';
import PartoFormModal from '../components/partos/PartoFormModal';
import CochinitosListModal from '../components/partos/CochinitosListModal';
import { generarMadresPdf } from '../utils/madresPdfGenerator';
import Swal from 'sweetalert2';

const MadresPage = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState([]);
  const [filters, setFilters] = useState({ search: '', estado: '' });
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isPartoOpen, setIsPartoOpen] = useState(false);
  const [selectedGestacion, setSelectedGestacion] = useState(null);
  const [initialCerdaId, setInitialCerdaId] = useState(null);
  const [isCochinitosOpen, setIsCochinitosOpen] = useState(false);
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const [selectedParicionId, setSelectedParicionId] = useState(null);
  
  const location = useLocation();
  const navigate = useNavigate();

  const fetchGestaciones = async () => {
    setLoading(true);
    try {
      const response = await api.get('/gestaciones', { params: filters });
      setData(response.data);
    } catch (error) {
      toast.error('Error al cargar gestaciones');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGestaciones();
  }, [filters]);

  useEffect(() => {
    // Si viene de CerdasPage para programar
    if (location.state?.openRegister) {
      setSelectedGestacion(null);
      setInitialCerdaId(location.state.cerdaId);
      setIsFormOpen(true);
      
      // Muy importante: Limpiar el estado de la navegación para que no se vuelva a disparar
      // al filtrar o navegar internamente
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, navigate, location.pathname]);

  const handleUpdateStatus = async (id, newStatus) => {
    const result = await Swal.fire({
      title: '¿Actualizar estado?',
      text: `Se marcará la gestación como ${newStatus}.`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#4f46e5',
      confirmButtonText: 'Sí, actualizar'
    });

    if (result.isConfirmed) {
      try {
        await api.put(`/gestaciones/${id}`, { estado: newStatus });
        toast.success('Estado actualizado');
        fetchGestaciones();
      } catch (error) {
        toast.error('Error al actualizar');
      }
    }
  };

  return (
    <div className="bg-[#F8FAFC] p-10 font-sans min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Administración Madres</h1>
            <p className="text-slate-500 font-medium mt-1">Control gestacional y planificación de partos</p>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={() => generarMadresPdf(data)}
              className="flex items-center px-4 py-2 bg-white text-pink-600 border border-pink-100 rounded-xl text-sm font-bold shadow-sm hover:shadow-md hover:bg-pink-50/30 transition-all active:scale-95"
            >
              <MdFileDownload size={20} className="mr-2" /> PDF Programación
            </button>
            <button 
              onClick={() => { setSelectedGestacion(null); setIsFormOpen(true); }}
              className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95"
            >
              <MdAddCircle size={20} className="mr-2" /> Registrar Ciclo
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row items-center gap-4 mb-8">
           <div className="relative flex-1 group w-full">
            <MdSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-2xl transition-colors group-focus-within:text-indigo-600" />
            <input 
              type="text" 
              placeholder="Buscar por arete o nombre de madre..." 
              className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium placeholder-slate-400 text-slate-800 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none transition-all shadow-sm"
              value={filters.search}
              onChange={(e) => setFilters({...filters, search: e.target.value})}
            />
          </div>
          <div className="relative bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden group w-full md:w-auto">
            <select 
                className="pl-4 pr-10 py-3 bg-transparent border-none text-sm font-semibold text-slate-700 outline-none appearance-none cursor-pointer focus:ring-0 w-full"
                value={filters.estado}
                onChange={(e) => setFilters({...filters, estado: e.target.value})}
            >
                <option value="">Todos los Estados</option>
                <option value="en_curso">En Curso</option>
                <option value="confirmado">Confirmado</option>
                <option value="completado">Completado</option>
                <option value="fallido">Fallido</option>
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-hover:text-indigo-600 transition-colors">
                <MdChevronRight size={18} className="rotate-90" />
            </div>
          </div>
        </div>

        {/* List */}
        <div className="grid grid-cols-1 gap-6">
            {loading ? (
                <div className="py-20 text-center">
                    <BiLoaderAlt className="w-8 h-8 text-indigo-500 animate-spin mx-auto" />
                    <p className="text-slate-500 text-sm mt-4 font-medium">Cargando gestaciones...</p>
                </div>
            ) : data.length === 0 ? (
                <div className="py-20 text-center text-slate-400 font-medium bg-white rounded-3xl shadow-sm border border-slate-100">No hay gestaciones registradas.</div>
            ) : data.map((item) => (
                <div key={item.id} className="bg-white p-6 rounded-3xl shadow-premium border border-slate-100 flex flex-col md:flex-row items-center gap-8 group hover:shadow-lg transition-all duration-300">
                    {/* Mother Info */}
                    <div className="flex items-center gap-4 min-w-[220px]">
                        <div className="w-14 h-14 bg-pink-50 rounded-2xl flex items-center justify-center shrink-0 border border-pink-100 shadow-sm">
                            <MdFemale className="text-pink-500" size={28} />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <p className="text-lg font-bold text-slate-800">{item.cerda_nombre || 'Sin Nombre'}</p>
                                <span className="bg-slate-100 text-slate-500 text-[10px] font-black px-1.5 py-0.5 rounded-md uppercase tracking-tighter">Parto #{item.cerda_numero_partos_total || 0}</span>
                            </div>
                            <p className="text-xs font-semibold text-slate-500 mt-0.5">#{item.cerda_arete}</p>
                            <div className="mt-2">
                                <StatusBadge status={item.estado} hasParicion={!!item.paricion_id} />
                            </div>
                        </div>
                    </div>

                    {/* Farrowing Info */}
                    <div className="flex-1 grid grid-cols-2 md:grid-cols-3 gap-6 w-full md:border-l border-slate-100 md:pl-8">
                        <div>
                            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Parto Estimado</p>
                            <div className="flex items-center gap-2">
                                <MdCalendarToday className="text-indigo-400" size={16} />
                                <p className="text-sm font-bold text-slate-700">
                                    {new Date(item.fecha_parto_programada).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })}
                                </p>
                            </div>
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Alimentación</p>
                            <div className="flex items-center gap-2">
                                <MdRestaurant className="text-indigo-400" size={16} />
                                <div>
                                    <p className="text-sm font-bold text-slate-700">{item.porcion_sugerida} Kg</p>
                                    <p className="text-[10px] font-semibold text-slate-500 uppercase mt-0.5">Gestación</p>
                                </div>
                            </div>
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Sem.</p>
                            <div className="flex items-center gap-2">
                                <MdHistory className="text-indigo-400" size={16} />
                                <p className="text-sm font-bold text-slate-700">#{item.padrillo_arete || 'NA'} <span className="text-xs font-medium text-slate-400 ml-1">({item.fecha_servicio.substring(5,10)})</span></p>
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                     <div className="flex items-center gap-3 md:border-l border-slate-100 md:pl-8 h-full shrink-0 w-full md:w-auto mt-4 md:mt-0 pt-4 md:pt-0 border-t md:border-t-0">
                         {item.estado === 'en_curso' && (
                             <>
                                <button onClick={() => handleUpdateStatus(item.id, 'confirmado')} className="px-4 py-2 bg-emerald-50 text-emerald-600 rounded-lg text-xs font-bold hover:bg-emerald-100 transition-colors">Confirmar</button>
                                <button onClick={() => handleUpdateStatus(item.id, 'fallido')} className="px-4 py-2 bg-red-50 text-red-600 rounded-lg text-xs font-bold hover:bg-red-100 transition-colors">Falló</button>
                             </>
                         )}
                         {item.estado === 'confirmado' && (
                             <button onClick={() => { setSelectedGestacion(item); setIsPartoOpen(true); }} className="px-4 py-2 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-bold hover:bg-indigo-100 transition-colors">Registrar Parto</button>
                         )}
                         {item.paricion_id && (
                             <button 
                                onClick={() => { setSelectedParicionId(item.paricion_id); setSelectedGestacion(item); setIsCochinitosOpen(true); }} 
                                className="flex items-center gap-1.5 px-4 py-2 bg-pink-100 text-pink-600 rounded-lg text-xs font-bold hover:bg-pink-200 transition-colors"
                             >
                                <MdChildCare /> Ver Cochinitos
                             </button>
                         )}
                         <button 
                            onClick={() => { 
                                setSelectedGestacion(item); 
                                if (item.paricion_id) {
                                    setIsSummaryOpen(true);
                                } else {
                                    setIsFormOpen(true);
                                }
                            }} 
                            className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors ml-auto md:ml-0" 
                            title={item.paricion_id ? "Ver Resumen" : "Editar Detalles"}
                         >
                            <MdChevronRight size={27} />
                         </button>
                    </div>
                </div>
            ))}
        </div>
      </div>

      <MadreFormModal 
        isOpen={isFormOpen} 
        onClose={() => { setIsFormOpen(false); setInitialCerdaId(null); }} 
        onSuccess={fetchGestaciones}
        initialData={selectedGestacion}
        initialCerdaId={initialCerdaId}
      />

      <PartoFormModal 
        isOpen={isPartoOpen}
        onClose={() => setIsPartoOpen(false)}
        onSuccess={fetchGestaciones}
        gestacion={selectedGestacion}
      />

      <CochinitosListModal 
        isOpen={isCochinitosOpen}
        onClose={() => setIsCochinitosOpen(false)}
        paricionId={selectedParicionId}
        cerdaNombre={selectedGestacion?.cerda_nombre}
      />

      <GestacionSummaryModal 
        isOpen={isSummaryOpen}
        onClose={() => setIsSummaryOpen(false)}
        gestacion={selectedGestacion}
      />
    </div>
  );
};

const StatusBadge = ({ status, hasParicion }) => {
    const styles = {
        en_curso: 'bg-indigo-100 text-indigo-700',
        confirmado: 'bg-emerald-100 text-emerald-700',
        completado: 'bg-pink-100 text-pink-700',
        fallido: 'bg-red-100 text-red-700'
    };
    const labels = {
        en_curso: 'En Curso',
        confirmado: 'Confirmado',
        completado: hasParicion ? 'Parto Registrado' : 'Gestación Finalizada',
        fallido: 'Fallido'
    };
    return (
        <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold ${styles[status]}`}>
            {labels[status]}
        </span>
    );
};

export default MadresPage;
