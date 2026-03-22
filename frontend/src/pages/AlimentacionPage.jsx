import React, { useState, useEffect } from 'react';
import { 
  MdAddCircle, 
  MdEdit, 
  MdDelete, 
  MdRestaurant,
  MdSearch,
  MdHistory,
  MdCalendarToday,
  MdGroups,
  MdChildCare,
  MdFemale,
  MdMale,
  MdChevronLeft,
  MdChevronRight,
  MdFileDownload,
  MdVisibility
} from 'react-icons/md';
import { BiLoaderAlt } from 'react-icons/bi';
import alimentacionService from '../services/alimentacionService';
import { generarAlimentacionPdf } from '../utils/alimentacionPdfGenerator';
import toast from 'react-hot-toast';
import AlimentacionFormModal from '../components/alimentacion/AlimentacionFormModal';
import AlimentacionDetailModal from '../components/alimentacion/AlimentacionDetailModal';
import Swal from 'sweetalert2';

const AlimentacionPage = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState([]);
  const [filters, setFilters] = useState({ search: '', tipo_animal: '', fecha_inicio: '', fecha_fin: '' });
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 4;
  
  const fetchAlimentaciones = async () => {
    setLoading(true);
    try {
      const response = await alimentacionService.getAlimentaciones(filters);
      setData(response);
      setCurrentPage(1); // Reset to first page on filter change
    } catch (error) {
      toast.error('Error al cargar registros de alimentación');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlimentaciones();
  }, [filters]);

  // Pagination Logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = data.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(data.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: '¿Eliminar registro?',
      text: 'Esta acción no se puede deshacer.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#4d51f5',
      cancelButtonColor: '#ef4444',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      customClass: {
        popup: 'rounded-3xl',
        confirmButton: 'rounded-xl px-6 py-2.5 font-bold',
        cancelButton: 'rounded-xl px-6 py-2.5 font-bold'
      }
    });

    if (result.isConfirmed) {
      try {
        await alimentacionService.deleteAlimentacion(id);
        toast.success('Registro eliminado');
        fetchAlimentaciones();
      } catch (error) {
        toast.error('Error al eliminar');
      }
    }
  };

  const getAnimalIcon = (type) => {
    switch (type) {
        case 'cerda': return <MdFemale className="text-pink-500" size={18} />;
        case 'padrillo': return <MdMale className="text-blue-500" size={18} />;
        case 'cochinito': return <MdChildCare className="text-amber-500" size={18} />;
        case 'grupo': return <MdGroups className="text-indigo-500" size={18} />;
        default: return <MdRestaurant />;
    }
  };

  return (
    <div className="bg-[#F8FAFC] p-10 font-sans min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Registro de <span className="text-indigo-600">Alimentación</span></h1>
            <p className="text-slate-500 font-medium mt-1">Control diario de consumo y nutrición</p>
          </div>
          <div className="flex gap-4 w-full sm:w-auto">
            <button 
              onClick={() => generarAlimentacionPdf(data)}
              className="flex items-center px-6 py-3 bg-white text-indigo-600 border border-indigo-100 rounded-xl text-sm font-bold shadow-sm hover:shadow-md hover:bg-slate-50 transition-all active:scale-95 whitespace-nowrap gap-2 flex-1 sm:flex-none justify-center"
            >
              <MdFileDownload size={20} /> Descargar Historial
            </button>
            <button 
              onClick={() => { setSelectedRecord(null); setIsFormOpen(true); }}
              className="flex items-center px-6 py-3 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95 whitespace-nowrap gap-2 flex-1 sm:flex-none justify-center"
            >
              <MdAddCircle size={20} /> Registrar Almuerzo
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {/* Search Input Pro */}
            <div className="relative group lg:col-span-2">
                <MdSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-2xl transition-colors group-focus-within:text-indigo-600" />
                <input 
                    type="text" 
                    placeholder="Buscar por alimento u observaciones..." 
                    className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium placeholder-slate-400 text-slate-800 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none transition-all shadow-sm"
                    value={filters.search}
                    onChange={(e) => setFilters({...filters, search: e.target.value})}
                />
            </div>
            <select 
                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 shadow-sm outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 transition-all cursor-pointer appearance-none"
                value={filters.tipo_animal}
                onChange={(e) => setFilters({...filters, tipo_animal: e.target.value})}
            >
                <option value="">Todas las categorías</option>
                <option value="cerda">Cerdas</option>
                <option value="padrillo">Padrillos</option>
                <option value="cochinito">Cochinitos</option>
                <option value="grupo">Grupos</option>
            </select>
            <input 
                type="date"
                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 shadow-sm outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 transition-all cursor-pointer"
                value={filters.fecha_inicio}
                onChange={(e) => setFilters({...filters, fecha_inicio: e.target.value})}
            />
        </div>

        {/* Table Content */}
        <div className="bg-white rounded-3xl shadow-premium border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-50 flex items-center gap-4">
                <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
                    <MdHistory size={24} />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-slate-800 tracking-tight">Historial de Alimentación</h2>
                    <p className="text-slate-500 font-medium text-sm">Registros recientes de suministro</p>
                </div>
            </div>
            
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-slate-50/50">
                            <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-wider">Fecha</th>
                            <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-wider">Animal / Grupo</th>
                            <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-wider">Alimento</th>
                            <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Cantidad</th>
                            <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Frecuencia</th>
                            <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Gestión</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {loading ? (
                            <tr>
                                <td colSpan="6" className="py-24 text-center">
                                    <BiLoaderAlt className="w-12 h-12 text-indigo-500 animate-spin mx-auto" />
                                </td>
                            </tr>
                        ) : currentItems.length === 0 ? (
                            <tr>
                                <td colSpan="6" className="py-24 text-center">
                                    <div className="flex flex-col items-center">
                                        <MdRestaurant size={48} className="text-slate-200 mb-4" />
                                        <p className="text-slate-400 font-medium italic">No hay registros de alimentación.</p>
                                    </div>
                                </td>
                            </tr>
                        ) : currentItems.map((record) => (
                            <tr key={record.id} className="hover:bg-slate-50/80 transition-all duration-300 group">
                                <td className="px-8 py-5">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-500 border border-indigo-100/50 shadow-sm">
                                            <MdCalendarToday size={18} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-slate-700">
                                                {new Date(record.fecha_alimentacion).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' })}
                                            </p>
                                            <p className="text-xs font-medium text-slate-400">{new Date(record.fecha_alimentacion).getFullYear()}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-8 py-5">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center group-hover:bg-white transition-colors">
                                            {getAnimalIcon(record.tipo_animal)}
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-slate-700 capitalize leading-none mb-1">
                                                {record.tipo_animal === 'grupo' ? record.descripcion_grupo : (record.animal_id ? `Animal #${record.animal_id}` : 'Indefinido')}
                                            </p>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{record.tipo_animal}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-8 py-5">
                                    <p className="text-sm font-bold text-slate-700 leading-none mb-1">{record.alimento_nombre}</p>
                                    <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider">{record.alimento_categoria}</p>
                                </td>
                                <td className="px-8 py-5 text-center">
                                    <span className="inline-flex items-center px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-lg text-xs font-bold border border-emerald-100/50">
                                        {record.cantidad} KG
                                    </span>
                                </td>
                                <td className="px-8 py-5 text-center">
                                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                                        {record.frecuencia?.replace(/_/g, ' ')}
                                    </span>
                                </td>
                                 <td className="px-8 py-5 text-right">
                                    <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-all duration-300">
                                        <button 
                                            onClick={() => { setSelectedRecord(record); setIsDetailOpen(true); }} 
                                            className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                                            title="Ver Detalle"
                                        >
                                            <MdVisibility size={18} />
                                        </button>
                                        <button onClick={() => { setSelectedRecord(record); setIsFormOpen(true); }} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all" title="Editar"><MdEdit size={18} /></button>
                                        <button onClick={() => handleDelete(record.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all" title="Eliminar"><MdDelete size={18} /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination Controls */}
            {data.length > itemsPerPage && (
                <div className="px-8 py-5 bg-slate-50/30 border-t border-slate-50 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                        Mostrando <span className="text-indigo-600">{indexOfFirstItem + 1}</span> - <span className="text-indigo-600">{Math.min(indexOfLastItem, data.length)}</span> de <span className="text-indigo-600">{data.length}</span> registros
                    </p>
                    <div className="flex items-center gap-2">
                        <button 
                            disabled={currentPage === 1}
                            onClick={() => paginate(currentPage - 1)}
                            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-400 hover:text-indigo-600 hover:border-indigo-100 disabled:opacity-50 disabled:pointer-events-none transition-all shadow-sm"
                        >
                            <MdChevronLeft size={20} />
                        </button>
                        
                        <div className="flex items-center gap-1">
                            {[...Array(totalPages)].map((_, i) => (
                                <button
                                    key={i + 1}
                                    onClick={() => paginate(i + 1)}
                                    className={`w-10 h-10 rounded-xl text-xs font-bold transition-all shadow-sm ${
                                        currentPage === i + 1 
                                        ? 'bg-indigo-600 text-white shadow-indigo-100' 
                                        : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50'
                                    }`}
                                >
                                    {i + 1}
                                </button>
                            ))}
                        </div>

                        <button 
                            disabled={currentPage === totalPages}
                            onClick={() => paginate(currentPage + 1)}
                            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-400 hover:text-indigo-600 hover:border-indigo-100 disabled:opacity-50 disabled:pointer-events-none transition-all shadow-sm"
                        >
                            <MdChevronRight size={20} />
                        </button>
                    </div>
                </div>
            )}
        </div>
      </div>

      <AlimentacionFormModal 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        initialData={selectedRecord}
        onSuccess={fetchAlimentaciones}
      />

      <AlimentacionDetailModal 
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        record={selectedRecord}
      />
    </div>
  );
};

export default AlimentacionPage;
