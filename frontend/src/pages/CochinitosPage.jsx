import React, { useState, useEffect } from 'react';
import { 
  MdSearch, 
  MdChildCare, 
  MdFemale, 
  MdScale, 
  MdCalendarToday, 
  MdChevronLeft, 
  MdChevronRight,
  MdAddCircle,
  MdEdit,
  MdVisibility,
  MdTrendingUp,
  MdMale,
  MdFilterList,
  MdAnalytics,
  MdFileDownload,
  MdHome,
  MdLocalAirport
} from 'react-icons/md';
import { BiLoaderAlt } from 'react-icons/bi';
import api from '../services/api';
import toast from 'react-hot-toast';
import CochinitoFormModal from '../components/cochinitos/CochinitoFormModal';
import CochinitoViewModal from '../components/cochinitos/CochinitoViewModal';
import { generarCochinitosPdf } from '../utils/cochinitosPdfGenerator';
import Swal from 'sweetalert2';

const CochinitosPage = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState([]);
  const [summary, setSummary] = useState({ total: 0, lactando: 0, destetados: 0, peso_promedio: 0 });
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 6, totalPages: 1 });
  const [filters, setFilters] = useState({ 
    search: '', 
    estado: '', 
    sexo: '', 
    fecha_inicio: '', 
    fecha_fin: '',
    page: 1,
    tab: 'activos',
    procedencia: ''
  });
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedCochinito, setSelectedCochinito] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resData, resSummary] = await Promise.all([
        api.get('/cochinitos', { params: { ...filters, limit: 6 } }),
        api.get('/cochinitos/summary')
      ]);
      setData(resData.data.data);
      setPagination(resData.data.pagination);
      setSummary(resSummary.data);
    } catch (error) {
      toast.error('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const downloadFullReport = async () => {
    const loadingToast = toast.loading('Preparando inventario de lechones...');
    try {
      // Fetch everything without pagination (high limit)
      const response = await api.get('/cochinitos', { 
        params: { limit: 1000 }
      });
      generarCochinitosPdf(response.data.data, summary);
      toast.success('Inventario generado');
    } catch (error) {
      toast.error('Error al generar PDF');
    } finally {
      toast.dismiss(loadingToast);
    }
  };

  useEffect(() => {
    fetchData();
  }, [filters]);

  const handleEdit = (item) => {
    setSelectedCochinito(item);
    setIsFormOpen(true);
  };

  const handleView = (item) => {
    setSelectedCochinito(item);
    setIsViewOpen(true);
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
        setFilters(prev => ({ ...prev, page: newPage }));
    }
  };

  // Reset page when other filters change
  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
  };

  return (
    <div className="bg-[#F8FAFC] p-10 font-sans min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Control de Cochinitos</h1>
            <p className="text-slate-500 font-medium mt-1">Seguimiento de crías, peso y evolución de Granja Ruest</p>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={downloadFullReport}
              className="flex items-center px-4 py-2 bg-white text-indigo-600 border border-indigo-100 rounded-xl text-sm font-bold shadow-sm hover:shadow-md hover:bg-slate-50 transition-all active:scale-95"
            >
              <MdFileDownload size={20} className="mr-2" /> PDF Inventario
            </button>
            <button 
              onClick={() => { setSelectedCochinito(null); setIsFormOpen(true); }}
              className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95"
            >
              <MdAddCircle size={20} className="mr-2" /> Registrar Lechón
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <SummaryCard title="Población Total" value={summary.total} icon={<MdChildCare />} color="bg-indigo-600" />
            <SummaryCard title="En Lactancia" value={summary.lactando} icon={<MdFemale />} color="bg-emerald-500" />
            <SummaryCard title="Destetados" value={summary.destetados} icon={<MdAnalytics />} color="bg-amber-500" />
            <SummaryCard title="Peso Promedio" value={`${summary.peso_promedio} Kg`} icon={<MdScale />} color="bg-slate-800" />
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b border-slate-200">
            <button 
                onClick={() => handleFilterChange('tab', 'activos')}
                className={`py-3 px-6 text-sm font-bold border-b-2 transition-colors ${filters.tab === 'activos' ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
            >
                Registro Activo
            </button>
            <button 
                onClick={() => handleFilterChange('tab', 'muertos')}
                className={`py-3 px-6 text-sm font-bold border-b-2 transition-colors ${filters.tab === 'muertos' ? 'border-red-500 text-red-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
            >
                Bajas / Muertos
            </button>
        </div>

        {/* Filters Section */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 mb-8">
            <div className="flex items-center gap-2 mb-4">
                <MdFilterList className="text-slate-400" size={20} />
                <h3 className="text-sm font-bold text-slate-600">Filtros Avanzados</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="relative group">
                    <MdSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xl transition-colors group-focus-within:text-indigo-600" />
                    <input 
                        type="text" 
                        placeholder="Buscar arete o madre..." 
                        className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium placeholder-slate-400 text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-sm"
                        value={filters.search}
                        onChange={(e) => handleFilterChange('search', e.target.value)}
                    />
                </div>

                {filters.tab !== 'muertos' && (
                    <select 
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-sm"
                        value={filters.estado}
                        onChange={(e) => handleFilterChange('estado', e.target.value)}
                    >
                        <option value="">Todos los Estados</option>
                        <option value="lactando">Lactando</option>
                        <option value="destetado">Destetado</option>
                        <option value="crecimiento">Crecimiento</option>
                        <option value="engorde">Engorde</option>
                        <option value="vendido">Vendido</option>
                    </select>
                )}

                <select 
                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-sm"
                    value={filters.sexo}
                    onChange={(e) => handleFilterChange('sexo', e.target.value)}
                >
                    <option value="">Cualquier Sexo</option>
                    <option value="macho">Macho</option>
                    <option value="hembra">Hembra</option>
                </select>

                <select 
                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-sm"
                    value={filters.procedencia}
                    onChange={(e) => handleFilterChange('procedencia', e.target.value)}
                >
                    <option value="">Todas las Procedencias</option>
                    <option value="Granja Ruest">Granja Ruest (Internos)</option>
                    <option value="Otra Granja">Otra Granja (Externos)</option>
                </select>

                <div className="grid grid-cols-2 gap-2">
                    <div className="relative">
                        <input 
                            type="date" 
                            className="w-full px-3 py-3 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-sm"
                            value={filters.fecha_inicio}
                            onChange={(e) => handleFilterChange('fecha_inicio', e.target.value)}
                        />
                    </div>
                    <div className="relative">
                        <input 
                            type="date" 
                            className="w-full px-3 py-3 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-sm"
                            value={filters.fecha_fin}
                            onChange={(e) => handleFilterChange('fecha_fin', e.target.value)}
                        />
                    </div>
                </div>
            </div>
        </div>

        {/* List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {loading ? (
                <div className="col-span-full py-20 text-center">
                    <BiLoaderAlt className="w-8 h-8 text-indigo-500 animate-spin mx-auto" />
                </div>
            ) : data.length === 0 ? (
                <div className="col-span-full py-20 text-center text-slate-400 font-medium bg-white rounded-3xl shadow-sm border border-slate-100">No se encontraron lechones con los parámetros actuales.</div>
            ) : data.map((item) => (
                <div key={item.id} className={`bg-white p-6 rounded-3xl shadow-premium border flex flex-col hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group ${item.estado === 'muerto' ? 'border-red-100 bg-red-50/10' : 'border-slate-100'}`}>
                    <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${item.estado === 'muerto' ? 'bg-red-50 text-red-500' : 'bg-indigo-50 text-indigo-600'}`}>
                                <MdChildCare size={24} />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-800">{item.arete || 'Sin Arete'}</h3>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                     <p className="text-xs font-semibold text-slate-400">Nació el {new Date(item.fecha_nacimiento).toLocaleDateString('es-ES')}</p>
                                     <span className="text-slate-300">|</span>
                                     <div className={`flex items-center gap-1 text-[10px] font-black uppercase tracking-tighter ${item.procedencia === 'Granja Ruest' ? 'text-indigo-500' : 'text-amber-500'}`}>
                                         {item.procedencia === 'Granja Ruest' ? <MdHome size={12}/> : <MdLocalAirport size={12}/>}
                                         {item.procedencia}
                                     </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div className="space-y-4 flex-1">
                        <div className="flex items-center gap-2">
                            <span className={`px-2 py-1 rounded-md text-white ${item.sexo === 'macho' ? 'bg-indigo-400' : 'bg-pink-400'}`}>
                                {item.sexo === 'macho' ? <MdMale size={14} /> : <MdFemale size={14} />}
                            </span>
                            <StatusBadge status={item.estado} />
                        </div>

                        <div className="grid grid-cols-2 gap-4 bg-slate-50 rounded-2xl p-4">
                            <div>
                                <p className="text-xs font-semibold text-slate-500 mb-1">Madre</p>
                                <div className="flex items-center gap-1.5 text-sm font-bold text-slate-700">
                                    <MdFemale className="text-indigo-400" size={16} />
                                    #{item.cerda_arete || 'NA'}
                                </div>
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-slate-500 mb-1">Peso</p>
                                <div className="flex items-center gap-1.5 text-sm font-bold text-slate-700">
                                    <MdTrendingUp className="text-emerald-500" size={16} />
                                    {item.peso_actual || item.peso_nacimiento} Kg
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                            onClick={() => handleView(item)}
                            className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors bg-indigo-50 px-3 py-1.5 rounded-lg"
                        >
                            <MdVisibility size={16} /> Ver Detalles
                        </button>
                        <button 
                            onClick={() => handleEdit(item)}
                            className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        >
                            <MdEdit size={18} />
                        </button>
                    </div>
                </div>
            ))}
        </div>

        {/* Pagination Controls */}
        {!loading && pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
                <button 
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page === 1}
                    className="p-2 bg-white text-slate-400 rounded-lg shadow-sm hover:bg-indigo-50 hover:text-indigo-600 transition-all disabled:opacity-50 disabled:hover:bg-white disabled:hover:text-slate-400"
                >
                    <MdChevronLeft size={24} />
                </button>
                <div className="px-4 py-2 bg-white rounded-lg shadow-sm border border-slate-100">
                    <span className="text-sm font-bold text-slate-600">Pág. {pagination.page} de {pagination.totalPages}</span>
                </div>
                <button 
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={pagination.page === pagination.totalPages}
                    className="p-2 bg-white text-slate-400 rounded-lg shadow-sm hover:bg-indigo-50 hover:text-indigo-600 transition-all disabled:opacity-50 disabled:hover:bg-white disabled:hover:text-slate-400"
                >
                    <MdChevronRight size={24} />
                </button>
            </div>
        )}
      </div>

      <CochinitoFormModal 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        onSuccess={fetchData}
        initialData={selectedCochinito}
      />

      <CochinitoViewModal 
        isOpen={isViewOpen} 
        onClose={() => setIsViewOpen(false)} 
        cochinito={selectedCochinito}
      />
    </div>
  );
};

const SummaryCard = ({ title, value, icon, color }) => {
  const colorMap = {
    'bg-indigo-600': 'bg-indigo-50 text-indigo-600',
    'bg-emerald-500': 'bg-emerald-50 text-emerald-600',
    'bg-amber-500': 'bg-amber-50 text-amber-600',
    'bg-slate-800': 'bg-slate-50 text-slate-600'
  };

  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-premium transition-all duration-300 hover:shadow-lg hover:-translate-y-1 group">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-2xl ${colorMap[color] || 'bg-slate-50 text-slate-600'}`}>
          {React.cloneElement(icon, { size: 24 })}
        </div>
      </div>
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <div className="flex items-baseline gap-1 mt-1">
        <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
      </div>
    </div>
  );
};

const StatusBadge = ({ status }) => {
    const styles = {
        lactando: 'bg-emerald-50 text-emerald-600',
        destetado: 'bg-indigo-50 text-indigo-700',
        crecimiento: 'bg-amber-50 text-amber-600',
        engorde: 'bg-slate-100 text-slate-600',
        vendido: 'bg-blue-50 text-blue-600',
        muerto: 'bg-red-50 text-red-600'
    };
    return (
        <span className={`inline-flex items-center px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider ${styles[status] || 'bg-slate-50 text-slate-500'}`}>
            {status}
        </span>
    );
};

export default CochinitosPage;
