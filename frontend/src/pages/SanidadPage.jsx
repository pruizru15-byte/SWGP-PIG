import React, { useState, useEffect } from 'react';
import { 
  MdAddCircle, 
  MdEdit, 
  MdDelete, 
  MdHealthAndSafety,
  MdOutlineSearch,
  MdFilterAlt,
  MdCalendarMonth,
  MdFemale,
  MdMale,
  MdChildCare,
  MdSchedule,
  MdAnalytics,
  MdChevronLeft,
  MdChevronRight,
  MdFilterList,
  MdClose,
  MdRotateLeft,
  MdFileDownload,
  MdVisibility
} from 'react-icons/md';
import { BiLoaderAlt } from 'react-icons/bi';
import sanidadService from '../services/sanidadService';
import { generarSanidadPdf } from '../utils/sanidadPdfGenerator';
import toast from 'react-hot-toast';
import SanidadFormModal from '../components/sanidad/SanidadFormModal';
import SanidadDetailModal from '../components/sanidad/SanidadDetailModal';
import Swal from 'sweetalert2';

const SanidadPage = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0
  });
  const [filters, setFilters] = useState({
    tipo_animal: '',
    search: '',
    fecha_inicio: '',
    fecha_fin: '',
    categoria: '',
    veterinario: '',
  });
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  const fetchSanidad = async (page = 1) => {
    setLoading(true);
    try {
      const response = await sanidadService.getSanidadRecords({ 
        ...filters, 
        page, 
        limit: 10 
      });
      setData(Array.isArray(response.data) ? response.data : []);
      setPagination(response.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (error) {
      toast.error('Error al cargar registros sanitarios');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchSanidad(1);
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [filters]);

  const resetFilters = () => {
    setFilters({
      tipo_animal: '',
      search: '',
      fecha_inicio: '',
      fecha_fin: '',
      categoria: '',
      veterinario: '',
    });
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: '¿Eliminar registro?',
      text: 'Esta acción borrará el historial clínico permanentemente.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      try {
        await sanidadService.deleteSanidadRecord(id);
        toast.success('Registro eliminado');
        fetchSanidad();
      } catch (error) {
        toast.error('Error al eliminar');
      }
    }
  };

  const getAnimalIcon = (type) => {
    switch(type) {
        case 'cerda': return <MdFemale size={18} />;
        case 'padrillo': return <MdMale size={18} />;
        case 'cochinito': return <MdChildCare size={18} />;
        default: return <MdHealthAndSafety size={18} />;
    }
  };

  const downloadFullReport = async () => {
    const loadingToast = toast.loading('Preparando historial sanitario...');
    try {
      // Fetch everything without pagination (high limit)
      const response = await sanidadService.getSanidadRecords({ 
        ...filters,
        limit: 1000 
      });
      const allData = Array.isArray(response.data) ? response.data : [];
      generarSanidadPdf(allData, {
        total: response.pagination?.total || allData.length,
        upcoming: response.pagination?.upcoming || 0,
        thisMonth: response.pagination?.thisMonth || 0
      });
      toast.success('Historial generado');
    } catch (error) {
      toast.error('Error al generar PDF');
    } finally {
      toast.dismiss(loadingToast);
    }
  };

  return (
    <div className="bg-slate-50/50 p-8 font-sans min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Control de Sanidad</h1>
            <p className="text-slate-500 font-medium text-sm mt-1">Historial médico y vacunación de Granja Ruest</p>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={downloadFullReport}
              className="px-6 py-2.5 bg-white border border-emerald-100 text-emerald-600 rounded-xl font-bold text-sm shadow-sm hover:shadow-md hover:bg-emerald-50/50 transition-all flex items-center gap-2 active:scale-95 whitespace-nowrap"
            >
              <MdFileDownload size={20} /> Descargar Historial
            </button>
            <button 
              onClick={() => { setSelectedRecord(null); setIsFormOpen(true); }}
              className="bg-emerald-600 text-white px-6 py-2.5 rounded-xl font-bold text-sm shadow-md shadow-emerald-200 hover:bg-emerald-700 transition-all flex items-center gap-2 active:scale-95 whitespace-nowrap"
            >
              <MdAddCircle size={20} /> Nueva Intervención
            </button>
          </div>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 shadow-sm border border-emerald-100/50">
                    <MdAnalytics size={24} />
                </div>
                <div>
                    <p className="text-xs font-semibold text-slate-500 mb-1">Total Intervenciones</p>
                    <h4 className="text-2xl font-bold text-slate-800">{pagination.total} <span className="text-sm font-medium text-slate-500">registros</span></h4>
                </div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 shadow-sm border border-indigo-100/50">
                    <MdSchedule size={24} />
                </div>
                <div>
                    <p className="text-xs font-semibold text-slate-500 mb-1">Próximas Dosis</p>
                    <h4 className="text-2xl font-bold text-slate-800">{pagination.upcoming} <span className="text-sm font-medium text-slate-500">programadas</span></h4>
                </div>
            </div>
             <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-4">
                <div className="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center text-rose-600 shadow-sm border border-rose-100/50">
                    <MdCalendarMonth size={24} />
                </div>
                <div>
                    <p className="text-xs font-semibold text-slate-500 mb-1">Este Mes</p>
                    <h4 className="text-2xl font-bold text-slate-800">
                        {pagination.thisMonth} <span className="text-sm font-medium text-slate-500">aplicaciones</span>
                    </h4>
                </div>
            </div>
        </div>

        {/* Filters Header */}
        <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-2 text-slate-700">
                <MdFilterList size={20} className="text-slate-400" />
                <h3 className="text-base font-bold">Filtros Avanzados</h3>
            </div>
            <div className="flex gap-3">
                {Object.values(filters).some(v => v !== '') && (
                    <button 
                        onClick={resetFilters}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-500 hover:text-red-500 transition-colors"
                    >
                        <MdRotateLeft size={16} /> Limpiar
                    </button>
                )}
                <button 
                    onClick={() => setShowFilters(!showFilters)}
                    className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all shadow-sm"
                >
                    {showFilters ? 'Ocultar Filtros' : 'Mostrar Filtros'}
                </button>
            </div>
        </div>

        {/* Advanced Filter Bar */}
        <div className={`transition-all duration-300 overflow-hidden ${showFilters ? 'max-h-[800px] opacity-100 mt-6' : 'max-h-0 opacity-0'}`}>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
                <div className="space-y-2 lg:col-span-3">
                    <label className="text-xs font-bold text-slate-600 block">Tipo Animal</label>
                    <div className="flex bg-slate-100/50 p-1 rounded-xl border border-slate-200">
                        {['', 'cerda', 'padrillo', 'cochinito'].map(type => (
                            <button 
                                key={type}
                                onClick={() => setFilters({ ...filters, tipo_animal: type })}
                                className={`flex-1 py-2 rounded-lg text-xs font-bold capitalize transition-all ${filters.tipo_animal === type ? 'bg-white shadow-sm border border-slate-200 text-emerald-600' : 'text-slate-500 hover:text-slate-700'}`}
                            >
                                {type || 'Todos'}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="space-y-2 lg:col-span-3">
                    <label className="text-xs font-bold text-slate-600 block">Categoría Medicamento</label>
                    <select 
                        className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium text-slate-700 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none shadow-sm transition-all"
                        value={filters.categoria}
                        onChange={(e) => setFilters({ ...filters, categoria: e.target.value })}
                    >
                        <option value="">Todas las categorías</option>
                        <option value="vacuna">Vacuna</option>
                        <option value="vitamina">Vitamina</option>
                        <option value="antibiotico">Antibiótico</option>
                        <option value="antiparasitario">Antiparasitario</option>
                        <option value="hormona">Hormona</option>
                        <option value="anestesico">Anestésico</option>
                        <option value="otro">Otro</option>
                    </select>
                </div>

                <div className="space-y-2 lg:col-span-3">
                    <label className="text-xs font-bold text-slate-600 block">Rango de Fechas</label>
                    <div className="flex items-center gap-2">
                        <input 
                            type="date" 
                            className="flex-1 bg-white border border-slate-200 rounded-xl px-2 py-3 text-[12px] font-bold text-slate-700 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none shadow-sm transition-all"
                            value={filters.fecha_inicio}
                            onChange={(e) => setFilters({ ...filters, fecha_inicio: e.target.value })}
                        />
                        <span className="text-slate-400">-</span>
                        <input 
                            type="date" 
                            className="flex-1 bg-white border border-slate-200 rounded-xl px-2 py-3 text-[12px] font-bold text-slate-700 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none shadow-sm transition-all"
                            value={filters.fecha_fin}
                            onChange={(e) => setFilters({ ...filters, fecha_fin: e.target.value })}
                        />
                    </div>
                </div>

                <div className="space-y-2 lg:col-span-3">
                    <label className="text-xs font-bold text-slate-600 block">Veterinario / Responsable</label>
                    <input 
                        type="text" 
                        placeholder="Nombre del responsable..."
                        className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium text-slate-700 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none shadow-sm transition-all placeholder:text-slate-400"
                        value={filters.veterinario}
                        onChange={(e) => setFilters({ ...filters, veterinario: e.target.value })}
                    />
                </div>

                <div className="lg:col-span-12 space-y-2">
                    <label className="text-xs font-bold text-slate-600 block">Búsqueda General (Diagnóstico, Motivo, Medicamento)</label>
                    <div className="relative group">
                        <MdOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg group-focus-within:text-emerald-500 transition-colors" />
                        <input 
                            type="text" 
                            placeholder="Escriba palabras clave para una búsqueda profunda..." 
                            className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium placeholder-slate-400 text-slate-700 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all shadow-sm"
                            value={filters.search}
                            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                        />
                    </div>
                </div>
            </div>
        </div>

        {/* Table View */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden min-h-[400px]">
            {loading ? (
                <div className="py-24 text-center">
                    <BiLoaderAlt className="w-10 h-10 text-emerald-500 animate-spin mx-auto" />
                </div>
            ) : data.length === 0 ? (
                <div className="py-24 text-center text-slate-500 font-medium italic">No se encontraron registros sanitarios.</div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-4">Animal</th>
                                <th className="px-6 py-4">Procedimiento</th>
                                <th className="px-6 py-4">Fecha / Vet</th>
                                <th className="px-6 py-4 hidden md:table-cell">Diagnóstico</th>
                                <th className="px-6 py-4">Próxima</th>
                                <th className="px-6 py-4 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {data.map((record) => (
                                <tr key={record.id} className="hover:bg-slate-50/80 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 shadow-sm border border-slate-200/60">
                                                {getAnimalIcon(record.tipo_animal)}
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-slate-800">ID #{record.animal_id}</p>
                                                <p className="text-xs font-semibold text-slate-500 capitalize">{record.tipo_animal}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <p className="text-sm font-bold text-slate-700">{record.medicamento_nombre}</p>
                                        <div className="flex items-center gap-1.5 mt-0.5">
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                            <p className="text-xs font-semibold text-slate-500 capitalize">{record.medicamento_categoria}</p>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <p className="text-sm font-bold text-slate-700">{new Date(record.fecha_aplicacion).toLocaleDateString('es-ES')}</p>
                                        <p className="text-xs font-medium text-slate-500">{record.veterinario || 'Responsable N/A'}</p>
                                    </td>
                                    <td className="px-6 py-4 max-w-xs hidden md:table-cell">
                                        <p className="text-sm font-medium text-slate-500 line-clamp-2">
                                            {record.diagnostico || record.motivo || 'Sin detalles'}
                                        </p>
                                    </td>
                                    <td className="px-6 py-4">
                                        {record.fecha_proxima_aplicacion ? (
                                            <div className="px-2.5 py-1 bg-rose-50 border border-rose-100/50 rounded-lg inline-flex flex-col">
                                                <span className="text-[10px] font-bold text-rose-500 uppercase tracking-wide leading-none mb-1">Refuerzo</span>
                                                <span className="text-xs font-bold text-rose-600">{new Date(record.fecha_proxima_aplicacion).toLocaleDateString('es-ES')}</span>
                                            </div>
                                        ) : (
                                            <span className="text-xs font-semibold text-slate-400">N/A</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button 
                                                onClick={() => { setSelectedRecord(record); setIsDetailOpen(true); }}
                                                className="p-2 bg-white border border-slate-200 text-slate-400 hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50 rounded-lg transition-all shadow-sm"
                                                title="Ver Ficha Técnica"
                                            >
                                                <MdVisibility size={18} />
                                            </button>
                                            <button 
                                                onClick={() => { setSelectedRecord(record); setIsFormOpen(true); }}
                                                className="p-2 bg-white border border-slate-200 text-slate-400 hover:text-emerald-600 hover:border-emerald-200 hover:bg-emerald-50 rounded-lg transition-all shadow-sm"
                                            >
                                                <MdEdit size={18} />
                                            </button>
                                            <button 
                                                onClick={() => handleDelete(record.id)}
                                                className="p-2 bg-white border border-slate-200 text-slate-400 hover:text-red-600 hover:border-red-200 hover:bg-red-50 rounded-lg transition-all shadow-sm"
                                            >
                                                <MdDelete size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    
                    {/* Pagination */}
                    {pagination.totalPages > 1 && (
                        <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex items-center justify-between">
                            <p className="text-xs font-medium text-slate-500">
                                Mostrando página <span className="font-bold">{pagination.page}</span> de <span className="font-bold">{pagination.totalPages}</span> ({pagination.total} registros)
                            </p>
                            <div className="flex items-center gap-2">
                                <button 
                                    disabled={pagination.page === 1}
                                    onClick={() => fetchSanidad(pagination.page - 1)}
                                    className="p-2 bg-white border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:hover:bg-white transition-all shadow-sm"
                                >
                                    <MdChevronLeft size={20} />
                                </button>
                                
                                <div className="flex gap-1.5">
                                    {[...Array(pagination.totalPages)].map((_, i) => (
                                        <button
                                            key={i + 1}
                                            onClick={() => fetchSanidad(i + 1)}
                                            className={`w-9 h-9 rounded-lg font-bold text-sm transition-all shadow-sm ${
                                                pagination.page === i + 1 
                                                    ? 'bg-emerald-600 text-white border-transparent' 
                                                    : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
                                            }`}
                                        >
                                            {i + 1}
                                        </button>
                                    ))}
                                </div>

                                <button 
                                    disabled={pagination.page === pagination.totalPages}
                                    onClick={() => fetchSanidad(pagination.page + 1)}
                                    className="p-2 bg-white border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:hover:bg-white transition-all shadow-sm"
                                >
                                    <MdChevronRight size={20} />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
      </div>

      <SanidadFormModal 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        initialData={selectedRecord}
        onSuccess={fetchSanidad}
      />

      <SanidadDetailModal 
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        record={selectedRecord}
      />
    </div>
  );
};

export default SanidadPage;
