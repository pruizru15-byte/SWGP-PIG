import React, { useState, useEffect } from 'react';
import { 
  MdAddCircle, 
  MdEdit, 
  MdDelete, 
  MdRestaurant,
  MdSearch,
  MdInventory,
  MdInfoOutline,
  MdBusiness,
  MdChevronLeft,
  MdChevronRight,
  MdFileDownload
} from 'react-icons/md';
import { BiLoaderAlt } from 'react-icons/bi';
import alimentoService from '../services/alimentoService';
import { generarAlimentosPdf } from '../utils/alimentosPdfGenerator';
import toast from 'react-hot-toast';
import AlimentoFormModal from '../components/alimentacion/AlimentoFormModal';
import Swal from 'sweetalert2';

const AlimentosPage = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedAlimento, setSelectedAlimento] = useState(null);
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  
  const fetchAlimentos = async () => {
    setLoading(true);
    try {
      const response = await alimentoService.getAlimentos(search, category);
      setData(response);
      setCurrentPage(1); // Reset on filter change
    } catch (error) {
      toast.error('Error al cargar tipos de alimento');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchAlimentos();
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [search, category]);

  // Pagination Logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = data.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(data.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: '¿Eliminar alimento?',
      text: 'Se marcará como inactivo.',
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
        await alimentoService.deleteAlimento(id);
        toast.success('Alimento eliminado');
        fetchAlimentos();
      } catch (error) {
        toast.error('Error al eliminar');
      }
    }
  };

  const getCategoryBadgeColor = (category) => {
    const colors = {
      'inicio': 'bg-blue-50 text-blue-600',
      'crecimiento': 'bg-emerald-50 text-emerald-600',
      'engorde': 'bg-amber-50 text-amber-600',
      'gestacion': 'bg-purple-50 text-purple-600',
      'lactancia': 'bg-rose-50 text-rose-600'
    };
    return colors[category] || 'bg-slate-50 text-slate-600';
  };

  return (
    <div className="bg-[#F8FAFC] p-10 font-sans min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Tipos de <span className="text-indigo-600">Alimento</span></h1>
            <p className="text-slate-500 font-medium mt-1">Gestión de Dietas y Suministros</p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center gap-4 flex-1 md:flex-none md:min-w-[500px]">
            {/* Search Input Pro */}
            <div className="relative flex-1 group w-full">
              <MdSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-2xl transition-colors group-focus-within:text-indigo-600" />
              <input 
                type="text" 
                placeholder="Buscar alimento..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium placeholder-slate-400 text-slate-800 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none transition-all shadow-sm"
              />
            </div>

            <div className="flex gap-4 w-full sm:w-auto">
              <button 
                onClick={() => generarAlimentosPdf(data)}
                className="flex items-center px-6 py-3 bg-white text-indigo-600 border border-indigo-100 rounded-xl text-sm font-bold shadow-sm hover:shadow-md hover:bg-slate-50 transition-all active:scale-95 whitespace-nowrap gap-2 flex-1 sm:flex-none justify-center"
              >
                <MdFileDownload size={20} /> Descargar PDF
              </button>
              <button 
                onClick={() => { setSelectedAlimento(null); setIsFormOpen(true); }}
                className="flex items-center px-6 py-3 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95 whitespace-nowrap gap-2 flex-1 sm:flex-none justify-center"
              >
                <MdAddCircle size={20} /> Nuevo Alimento
              </button>
            </div>
          </div>
        </div>

        {/* Global Filters */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div className="flex bg-white p-1.5 rounded-2xl shadow-sm border border-slate-200 overflow-x-auto scrollbar-hide flex-1 md:flex-none">
                {['', 'inicio', 'crecimiento', 'engorde', 'gestacion', 'lactancia'].map(cat => (
                    <button 
                        key={cat}
                        onClick={() => setCategory(cat)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all whitespace-nowrap ${category === cat ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}
                    >
                        {cat || 'Todos'}
                    </button>
                ))}
            </div>
            
            {category && (
                <button 
                    onClick={() => setCategory('')}
                    className="text-xs font-bold text-slate-400 hover:text-red-500 px-4 py-2 transition-colors flex items-center gap-1.5"
                >
                    Limpiar Filtro
                </button>
            )}
        </div>

        {/* Display Grid */}
        {loading ? (
          <div className="py-24 text-center">
            <BiLoaderAlt className="w-12 h-12 text-indigo-500 animate-spin mx-auto" />
            <p className="text-slate-500 font-medium text-sm mt-4">Cargando suministros...</p>
          </div>
        ) : data.length === 0 ? (
          <div className="bg-white rounded-3xl p-20 text-center shadow-premium border border-slate-100">
              <MdInventory className="mx-auto text-slate-200 mb-4" size={64} />
              <p className="text-slate-400 font-medium italic">No se encontraron tipos de alimento.</p>
          </div>
        ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {currentItems.map((item) => (
                  <div key={item.id} className="bg-white rounded-3xl shadow-premium border border-slate-100 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 group overflow-hidden relative flex flex-col">
                    <div className="p-6 relative z-10 h-full flex flex-col">
                      {/* Card Header */}
                      <div className="flex justify-between items-start mb-6">
                        <span className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider ${getCategoryBadgeColor(item.categoria)}`}>
                            {item.categoria}
                        </span>
                        <div className="flex gap-1">
                          <button 
                            onClick={() => { setSelectedAlimento(item); setIsFormOpen(true); }}
                            className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                          >
                            <MdEdit size={18} />
                          </button>
                          <button 
                            onClick={() => handleDelete(item.id)}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                          >
                            <MdDelete size={18} />
                          </button>
                        </div>
                      </div>

                      {/* Info Section */}
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-slate-800 tracking-tight mb-1">{item.nombre}</h3>
                        <p className="text-sm font-bold text-indigo-500 mb-6 uppercase tracking-widest">{item.marca || 'Marca Propia'}</p>
                        
                        <div className="grid grid-cols-2 gap-4">
                            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                                <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-slate-500 shadow-sm">
                                    <MdInfoOutline size={16} />
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase leading-none mb-1">Proteína</p>
                                    <p className="text-sm font-bold text-slate-700 leading-none">{item.porcentaje_proteina}%</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                                <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-slate-500 shadow-sm">
                                    <MdBusiness size={16} />
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase leading-none mb-1">Proveedor</p>
                                    <p className="text-sm font-bold text-slate-700 leading-none truncate capitalize">{item.proveedor || '-'}</p>
                                </div>
                            </div>
                        </div>
                      </div>

                      {/* Footer Info */}
                      <div className="mt-8 pt-6 border-t border-slate-50 flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase mb-1 tracking-wider">Energía</p>
                            <p className="text-sm font-bold text-slate-700">{item.energia_kcal} kcal/kg</p>
                        </div>
                        <div className="text-right">
                            <p className="text-[10px] font-bold text-slate-400 uppercase mb-1 tracking-wider">Precio Unitario</p>
                            <p className="text-indigo-600 font-bold text-xl">${item.precio_unitario?.toFixed(2)} <span className="text-[10px] text-slate-400">/ {item.unidad_medida}</span></p>
                        </div>
                      </div>
                    </div>

                    {/* Background Decoration */}
                    <div className="absolute -bottom-4 -right-4 opacity-[0.03] select-none pointer-events-none group-hover:scale-110 group-hover:opacity-[0.05] transition-all">
                        <MdRestaurant size={120} className="-rotate-12" />
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination Controls */}
              {data.length > itemsPerPage && (
                <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-6 bg-white p-6 rounded-3xl shadow-premium border border-slate-100">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                        Mostrando <span className="text-indigo-600">{indexOfFirstItem + 1}</span> - <span className="text-indigo-600">{Math.min(indexOfLastItem, data.length)}</span> de <span className="text-indigo-600">{data.length}</span> alimentos
                    </p>
                    <div className="flex items-center gap-2">
                        <button 
                            disabled={currentPage === 1}
                            onClick={() => paginate(currentPage - 1)}
                            className="p-2.5 rounded-2xl bg-slate-50 border border-slate-100 text-slate-400 hover:text-indigo-600 hover:bg-white hover:shadow-md disabled:opacity-40 disabled:pointer-events-none transition-all"
                        >
                            <MdChevronLeft size={22} />
                        </button>
                        
                        <div className="flex items-center gap-1.5">
                            {[...Array(totalPages)].map((_, i) => (
                                <button
                                    key={i + 1}
                                    onClick={() => paginate(i + 1)}
                                    className={`w-11 h-11 rounded-2xl text-xs font-bold transition-all ${
                                        currentPage === i + 1 
                                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 scale-110' 
                                        : 'bg-slate-50 text-slate-500 hover:bg-white hover:shadow-md border border-slate-100'
                                    }`}
                                >
                                    {i + 1}
                                </button>
                            ))}
                        </div>

                        <button 
                            disabled={currentPage === totalPages}
                            onClick={() => paginate(currentPage + 1)}
                            className="p-2.5 rounded-2xl bg-slate-50 border border-slate-100 text-slate-400 hover:text-indigo-600 hover:bg-white hover:shadow-md disabled:opacity-40 disabled:pointer-events-none transition-all"
                        >
                            <MdChevronRight size={22} />
                        </button>
                    </div>
                </div>
              )}
            </>
        )}
      </div>

      <AlimentoFormModal 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        initialData={selectedAlimento}
        onSuccess={fetchAlimentos}
      />
    </div>
  );
};

export default AlimentosPage;
