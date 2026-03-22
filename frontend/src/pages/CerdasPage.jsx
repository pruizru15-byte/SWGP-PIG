import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  MdSearch, 
  MdFilterList, 
  MdAddCircle, 
  MdEdit, 
  MdDelete, 
  MdFemale, 
  MdHistory,
  MdChevronLeft,
  MdChevronRight,
  MdVisibility,
  MdCalendarToday,
  MdGroup,
  MdFileDownload
} from 'react-icons/md';
import { BiLoaderAlt } from 'react-icons/bi';
import api from '../services/api';
import toast from 'react-hot-toast';
import CerdaFormModal from '../components/cerdas/CerdaFormModal';
import CerdaViewModal from '../components/cerdas/CerdaViewModal';
import { generarCerdasPdf } from '../utils/cerdasPdfGenerator';
import Swal from 'sweetalert2';

const CerdasPage = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState([]);
  const [summary, setSummary] = useState({ total: 0, gestacion: 0, descanso: 0, indice: 0 });
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [filters, setFilters] = useState({ search: '', raza: '', estado: '' });
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedCerda, setSelectedCerda] = useState(null);
  const [razas, setRazas] = useState([]);

  const fetchRazas = async () => {
    try {
      const response = await api.get('/razas');
      setRazas(response.data);
    } catch (error) {}
  };

  const fetchCerdas = async (page = 1) => {
    setLoading(true);
    try {
      const response = await api.get('/cerdas', { 
        params: { ...filters, page, limit: 5 } 
      });
      setData(response.data.data);
      setPagination(response.data.pagination);
    } catch (error) {
      toast.error('Error al cargar listado');
    } finally {
      setLoading(false);
    }
  };

  const fetchSummary = async () => {
    try {
      const response = await api.get('/cerdas/summary');
      setSummary(response.data);
    } catch (error) {}
  };

  const downloadFullReport = async () => {
    const loadingToast = toast.loading('Preparando reporte completo...');
    try {
      // Fetch everything without pagination (high limit)
      const response = await api.get('/cerdas', { 
        params: { limit: 1000 } // Or we could have an endpoint specifically for this
      });
      generarCerdasPdf(response.data.data, summary);
      toast.success('Reporte generado');
    } catch (error) {
      toast.error('Error al generar PDF');
    } finally {
      toast.dismiss(loadingToast);
    }
  };

  useEffect(() => {
    fetchCerdas();
    fetchSummary();
  }, [filters]);

  useEffect(() => {
    fetchRazas();
  }, []);

  const handleDeactivate = async (id, motivo) => {
    const result = await Swal.fire({
      title: '¿Confirmar retiro?',
      text: motivo === 'muerta' ? 'Se registrará como deceso.' : 'Se enviará al matadero.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: motivo === 'muerta' ? '#ef4444' : '#4f46e5',
      confirmButtonText: 'Sí, confirmar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      try {
        await api.patch(`/cerdas/${id}/deactivate`, { motivo });
        toast.success('Estado actualizado');
        fetchCerdas();
        fetchSummary();
      } catch (error) {
        toast.error('Error al procesar');
      }
    }
  };

  return (
    <div className="bg-[#F8FAFC] p-10 font-sans">
      <div className="max-w-7xl mx-auto">
        {/* KPI Cards Softened and Enlarged */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <KpiCard icon={<MdFemale size={24} />} label="Población Total" value={summary.total} color="slate" />
          <KpiCard icon={<MdFemale size={24} />} label="En Gestación" value={summary.gestacion} color="indigo" badgeText="Activas" badgeClass="text-indigo-600 bg-indigo-50" />
          <KpiCard icon={<MdCalendarToday size={24} />} label="Días Descanso" value={summary.descanso} color="amber" badgeText="Promedio" badgeClass="text-amber-600 bg-amber-50" />
          <KpiCard icon={<MdHistory size={24} />} label="Índice Genético" value={summary.indice} color="emerald" unit="L/P" badgeText="Óptimo" badgeClass="text-emerald-600 bg-emerald-50" />
        </div>

        {/* Page Header Softened */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Cerdas Madres</h1>
            <p className="text-slate-500 font-medium">Gestión técnica y control de reproductores de Granja Ruest</p>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={downloadFullReport}
              className="flex items-center px-4 py-2 bg-white text-indigo-600 border border-indigo-100 rounded-xl text-sm font-bold shadow-sm hover:shadow-md hover:bg-slate-50 transition-all active:scale-95"
            >
              <MdFileDownload size={20} className="mr-2" /> PDF Inventario
            </button>
            <button 
              onClick={() => { setSelectedCerda(null); setIsFormOpen(true); }}
              className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95"
            >
              <MdAddCircle size={20} className="mr-2" /> Registrar Madre
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col md:flex-row items-center gap-4 mb-8">
          <div className="relative flex-1 group w-full">
            <MdSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-2xl transition-colors group-focus-within:text-indigo-600" />
            <input 
              type="text" 
              placeholder="Buscar por arete, nombre o raza..." 
              className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium placeholder-slate-400 text-slate-800 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none transition-all shadow-sm"
              value={filters.search}
              onChange={(e) => setFilters({...filters, search: e.target.value})}
            />
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto">
             <button className="p-3 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-indigo-600 transition-all shadow-sm hover:shadow-md active:scale-95">
                <MdFilterList size={20} />
             </button>
             <div className="relative bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden group">
                <select 
                    className="pl-4 pr-10 py-3 bg-transparent border-none text-sm font-semibold text-slate-700 outline-none appearance-none cursor-pointer focus:ring-0"
                    value={filters.raza}
                    onChange={(e) => setFilters({...filters, raza: e.target.value})}
                >
                    <option value="">Todas las Razas</option>
                    {razas.map(r => (
                        <option key={r.id} value={r.nombre}>{r.nombre}</option>
                    ))}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-hover:text-indigo-600 transition-colors">
                    <MdChevronRight size={18} className="rotate-90" />
                </div>
             </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-3xl shadow-premium border border-slate-100 overflow-hidden mb-8">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="text-[10px] uppercase font-bold text-slate-400 tracking-wider border-b border-slate-50">
                <tr>
                  <th className="px-8 py-5">Identificación</th>
                  <th className="px-8 py-5">Propiedad</th>
                  <th className="px-8 py-5">Genética</th>
                  <th className="px-8 py-5">Próximo Evento</th>
                  <th className="px-8 py-5 text-center">Estado</th>
                  <th className="px-8 py-5 text-right">Gestión</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {loading ? (
                    <tr>
                    <td colSpan="6" className="py-16 text-center">
                        <BiLoaderAlt className="w-8 h-8 text-indigo-500 animate-spin mx-auto" />
                        <p className="text-slate-500 text-sm mt-4 font-medium">Sincronizando registros...</p>
                    </td>
                    </tr>
                ) : data.length === 0 ? (
                    <tr>
                    <td colSpan="6" className="py-16 text-center text-slate-400 font-medium">No hay registros disponibles.</td>
                    </tr>
                ) : data.map((cerda) => (
                  <tr key={cerda.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                         <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-400 flex items-center justify-center shrink-0 overflow-hidden">
                            {cerda.imagen_url ? (
                              <img src={`http://localhost:4000${cerda.imagen_url}`} className="w-full h-full object-cover" alt="Sow" />
                            ) : (
                              <MdFemale className="text-xl" />
                            )}
                         </div>
                         <div>
                            <p className="text-sm font-bold text-slate-800">{cerda.nombre || 'Sin Nombre'}</p>
                            <p className="text-xs text-slate-500 font-medium mt-0.5">#{cerda.arete}</p>
                         </div>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                       <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center">
                             <MdGroup className="text-slate-400" size={14} />
                          </div>
                          <p className="text-sm font-semibold text-slate-600 truncate max-w-[150px]">
                            {cerda.duenos_nombres || 'Administración'}
                          </p>
                       </div>
                    </td>
                    <td className="px-8 py-5">
                       <p className="text-sm font-bold text-slate-700">{cerda.raza}</p>
                       <p className="text-[10px] text-slate-400 font-semibold uppercase mt-0.5">Línea Pura</p>
                    </td>
                    <td className="px-8 py-5">
                       {cerda.fecha_parto_esperado ? (
                         <>
                            <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                               <MdCalendarToday className="text-indigo-400" size={16} /> 
                               {new Date(cerda.fecha_parto_esperado).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}
                            </div>
                            <p className="text-xs text-amber-500 font-semibold mt-0.5">
                                {Math.ceil((new Date(cerda.fecha_parto_esperado) - new Date()) / (1000 * 60 * 60 * 24))} días
                            </p>
                         </>
                       ) : (
                         <Link 
                            to="/cerdas/madres" 
                            state={{ openRegister: true, cerdaId: cerda.id }}
                            className="text-xs font-bold text-indigo-600 hover:text-indigo-800 hover:underline transition-all"
                         >
                            Programar parto
                         </Link>
                       )}
                    </td>
                    <td className="px-8 py-5 text-center text-xs">
                       <StatusBadge status={cerda.estado} />
                    </td>
                    <td className="px-8 py-5 text-right">
                       <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => { setSelectedCerda(cerda); setIsFormOpen(true); }} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Editar"><MdEdit size={18} /></button>
                          <button onClick={() => { setSelectedCerda(cerda); setIsViewOpen(true); }} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Ver Detalles"><MdVisibility size={18} /></button>
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-8 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
             <p className="text-xs font-semibold text-slate-500">Página {pagination.page} de {pagination.totalPages}</p>
             <div className="flex gap-2">
                <button 
                  disabled={pagination.page === 1}
                  onClick={() => fetchCerdas(pagination.page - 1)}
                  className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-600 hover:text-indigo-600 hover:bg-slate-50 hover:border-indigo-200 disabled:opacity-50 disabled:pointer-events-none transition-all"
                >Anterior</button>
                <button 
                  disabled={pagination.page === pagination.totalPages}
                  onClick={() => fetchCerdas(pagination.page + 1)}
                  className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-600 hover:text-indigo-600 hover:bg-slate-50 hover:border-indigo-200 disabled:opacity-50 disabled:pointer-events-none transition-all"
                >Siguiente</button>
             </div>
          </div>
        </div>
      </div>

      <CerdaFormModal 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        initialData={selectedCerda}
        onSuccess={() => { fetchCerdas(); fetchSummary(); }}
      />

      <CerdaViewModal 
        isOpen={isViewOpen} 
        onClose={() => setIsViewOpen(false)} 
        cerda={selectedCerda}
      />
    </div>
  );
};

// Sub-components
const KpiCard = ({ icon, label, value, color, unit, badgeText, badgeClass }) => {
  const iconColorClass = {
    slate: 'bg-slate-50 text-slate-600',
    pink: 'bg-pink-50 text-pink-600',
    amber: 'bg-amber-50 text-amber-600',
    red: 'bg-red-50 text-red-600',
    indigo: 'bg-indigo-50 text-indigo-600',
    blue: 'bg-blue-50 text-blue-600',
    emerald: 'bg-emerald-50 text-emerald-600',
  }[color] || 'bg-slate-50 text-slate-600';

  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-premium transition-all duration-300 hover:shadow-lg hover:-translate-y-1 group">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-2xl ${iconColorClass}`}>
          {icon}
        </div>
        {badgeText && (
          <span className={`text-xs font-bold px-2 py-1 rounded-lg ${badgeClass}`}>
            {badgeText}
          </span>
        )}
      </div>
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <div className="flex items-baseline gap-1 mt-1">
        <h3 className="text-2xl font-bold text-slate-900">{value} {unit && value}</h3>
      </div>
    </div>
  );
};

const StatusBadge = ({ status }) => {
  const styles = {
    activa: 'bg-emerald-50 text-emerald-600',
    gestante: 'bg-indigo-50 text-indigo-700',
    lactante: 'bg-pink-50 text-pink-600',
    descanso: 'bg-amber-50 text-amber-600',
    retirada: 'bg-slate-100 text-slate-600',
    muerta: 'bg-red-50 text-red-600'
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${styles[status] || 'bg-slate-50 text-slate-500'}`}>
      {status === 'activa' ? 'ACTIVA' : status.toUpperCase()}
    </span>
  );
};

const ActionButton = ({ icon, color, onClick }) => {
  const colorMap = {
    indigo: 'hover:bg-indigo-50 hover:text-indigo-600',
    amber: 'hover:bg-amber-50 hover:text-amber-600',
    red: 'hover:bg-red-50 hover:text-red-600'
  };
  return (
    <button 
      onClick={onClick}
      className={`p-3 rounded-xl transition-all text-slate-300 ${colorMap[color]}`}
    >
      {React.cloneElement(icon, { size: 18 })}
    </button>
  );
};

export default CerdasPage;
