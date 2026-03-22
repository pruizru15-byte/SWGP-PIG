import React, { useState, useEffect } from 'react';
import { 
  MdAddCircle, 
  MdEdit, 
  MdDelete, 
  MdMedicalServices,
  MdOutlineSearch,
  MdFilterAlt,
  MdInventory,
  MdInfoOutline,
  MdChevronLeft,
  MdChevronRight,
  MdFileDownload
} from 'react-icons/md';
import { BiLoaderAlt } from 'react-icons/bi';
import medicamentoService from '../services/medicamentoService';
import { generarMedicamentosPdf } from '../utils/medicamentosPdfGenerator';
import toast from 'react-hot-toast';
import MedicamentoFormModal from '../components/sanidad/MedicamentoFormModal';
import Swal from 'sweetalert2';

const MedicamentosPage = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedMedicamento, setSelectedMedicamento] = useState(null);
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 6;

  const fetchMedicamentos = async () => {
    setLoading(true);
    try {
      const response = await medicamentoService.getMedicamentos(currentPage, itemsPerPage, search, category);
      setData(response.data);
      setTotalPages(response.pagination.totalPages);
    } catch (error) {
      toast.error('Error al cargar medicamentos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage(1); // Reset to page 1 on search or category change
  }, [search, category]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchMedicamentos();
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [search, category, currentPage]);

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: '¿Eliminar medicamento?',
      text: 'Se marcará como inactivo.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      try {
        await medicamentoService.deleteMedicamento(id);
        toast.success('Medicamento eliminado');
        fetchMedicamentos();
      } catch (error) {
        toast.error('Error al eliminar');
      }
    }
  };

  const getCategoryBadgeColor = (category) => {
    const colors = {
      'vacuna': 'bg-blue-50 text-blue-600 border border-blue-100/50',
      'vitamina': 'bg-emerald-50 text-emerald-600 border border-emerald-100/50',
      'antibiotico': 'bg-amber-50 text-amber-600 border border-amber-100/50',
      'antiparasitario': 'bg-purple-50 text-purple-600 border border-purple-100/50',
      'hormona': 'bg-rose-50 text-rose-600 border border-rose-100/50',
      'anestesico': 'bg-slate-50 text-slate-600 border border-slate-200/50',
      'otro': 'bg-gray-50 text-gray-600 border border-gray-200/50'
    };
    return colors[category] || 'bg-gray-50 text-gray-600 border border-gray-200/50';
  };

  const downloadFullReport = async () => {
    const loadingToast = toast.loading('Preparando catálogo de medicamentos...');
    try {
      // Fetch everything with a high limit to bypass current page
      const response = await medicamentoService.getMedicamentos(1, 1000, '', '');
      generarMedicamentosPdf(response.data);
      toast.success('Catálogo generado');
    } catch (error) {
      toast.error('Error al generar PDF');
    } finally {
      toast.dismiss(loadingToast);
    }
  };

  return (
    <div className="bg-slate-50/50 p-8 font-sans min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Catálogo Sanitario</h1>
            <p className="text-slate-500 font-medium text-sm mt-1">Gestión de medicamentos de Granja Ruest</p>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="relative group">
              <MdOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
              <input 
                type="text" 
                placeholder="Buscar por nombre..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 w-full md:w-64 shadow-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400"
              />
            </div>
            <div className="flex gap-4 w-full sm:w-auto">
              <button 
                onClick={downloadFullReport}
                className="px-6 py-2.5 bg-white border border-indigo-100 text-indigo-600 rounded-xl font-bold text-sm shadow-sm hover:shadow-md hover:bg-slate-50 transition-all flex items-center justify-center gap-2 active:scale-95 whitespace-nowrap flex-1 sm:flex-none"
              >
                <MdFileDownload size={20} /> Descargar PDF
              </button>
              <button 
                onClick={() => { setSelectedMedicamento(null); setIsFormOpen(true); }}
                className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-bold text-sm shadow-md shadow-indigo-200 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 active:scale-95 whitespace-nowrap flex-1 sm:flex-none"
              >
                <MdAddCircle size={20} /> Nuevo Medicamento
              </button>
            </div>
          </div>
        </div>

        {/* Global Filters */}
        <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex bg-white p-1.5 rounded-2xl shadow-sm border border-slate-200 overflow-x-auto no-scrollbar max-w-full flex-1 md:flex-none">
                {['', 'vacuna', 'vitamina', 'antibiotico', 'antiparasitario', 'hormona', 'anestesico', 'otro'].map(cat => (
                    <button 
                        key={cat}
                        onClick={() => setCategory(cat)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all whitespace-nowrap ${category === cat ? 'bg-indigo-50 text-indigo-600 shadow-sm border border-indigo-100/50' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        {cat || 'Todos'}
                    </button>
                ))}
            </div>
            
            {category && (
                <button 
                    onClick={() => setCategory('')}
                    className="text-xs font-bold text-slate-500 hover:text-rose-500 px-3 py-2 transition-colors flex items-center gap-1.5"
                >
                    Limpiar Filtro
                </button>
            )}
        </div>

        {/* Display Grid */}
        {loading ? (
          <div className="py-24 text-center">
            <BiLoaderAlt className="w-10 h-10 text-indigo-500 animate-spin mx-auto" />
            <p className="text-slate-500 font-medium text-sm mt-4">Cargando inventario...</p>
          </div>
        ) : data.length === 0 ? (
          <div className="py-24 text-center">
              <MdInventory className="mx-auto text-slate-300 mb-4" size={64} />
              <p className="text-slate-500 font-medium italic">No se encontraron medicamentos.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.map((med) => (
                <div key={med.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 transition-all hover:shadow-md hover:border-indigo-100 group overflow-hidden relative flex flex-col">
                  <div className="p-6 relative z-10 h-full flex flex-col">
                    {/* Card Header */}
                    <div className="flex justify-between items-start mb-4">
                      <span className={`px-3 py-1 rounded-lg text-xs font-bold capitalize ${getCategoryBadgeColor(med.categoria)}`}>
                          {med.categoria}
                      </span>
                      <div className="flex gap-1">
                        <button 
                          onClick={() => { setSelectedMedicamento(med); setIsFormOpen(true); }}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                        >
                          <MdEdit size={18} />
                        </button>
                        <button 
                          onClick={() => handleDelete(med.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                        >
                          <MdDelete size={18} />
                        </button>
                      </div>
                    </div>

                    {/* Info Section */}
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-slate-800 tracking-tight mb-1">{med.nombre}</h3>
                      <p className="text-sm font-semibold text-indigo-500 mb-4">{med.marca || 'Laboratorio Genérico'}</p>
                      
                      <div className="space-y-3">
                          <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-500 border border-slate-100">
                                  <MdInfoOutline size={16} />
                              </div>
                              <div>
                                  <p className="text-xs font-semibold text-slate-500">Dosis Recomendada</p>
                                  <p className="text-sm font-bold text-slate-700">{med.dosis_recomendada || 'No especificada'}</p>
                              </div>
                          </div>
                          <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-500 border border-slate-100">
                                  <MdFilterAlt size={16} />
                              </div>
                              <div>
                                  <p className="text-xs font-semibold text-slate-500">Vía de Admin.</p>
                                  <p className="text-sm font-bold text-slate-700 capitalize">{med.via_administracion?.replace('_', ' ') || 'No especificada'}</p>
                              </div>
                          </div>
                      </div>
                    </div>

                    {/* Footer Info */}
                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                      <div>
                          <p className="text-xs font-semibold text-slate-500 mb-0.5">Retiro</p>
                          <p className="text-sm font-bold text-slate-700">{med.periodo_retiro_dias} días</p>
                      </div>
                      <div className="text-right">
                          <p className="text-xs font-semibold text-slate-500 mb-0.5">Precio Unidad</p>
                          <p className="text-emerald-600 font-bold text-base md:text-lg">${med.precio_unitario?.toFixed(2)}</p>
                      </div>
                    </div>
                  </div>

                  {/* Background Decoration */}
                  <div className="absolute top-0 right-0 p-4 opacity-[0.02] select-none pointer-events-none group-hover:scale-110 group-hover:opacity-[0.04] transition-all">
                      <MdMedicalServices size={120} className="-rotate-12" />
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-2">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => prev - 1)}
                  className="p-2 bg-white border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:hover:bg-white transition-all shadow-sm"
                >
                  <MdChevronLeft size={20} />
                </button>
                
                <div className="flex gap-1.5">
                  {[...Array(totalPages)].map((_, i) => (
                    <button
                      key={i + 1}
                      onClick={() => setCurrentPage(i + 1)}
                      className={`w-9 h-9 rounded-lg font-bold text-sm transition-all shadow-sm ${
                        currentPage === i + 1 
                          ? 'bg-indigo-600 text-white border-transparent' 
                          : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>

                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => prev + 1)}
                  className="p-2 bg-white border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:hover:bg-white transition-all shadow-sm"
                >
                  <MdChevronRight size={20} />
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <MedicamentoFormModal 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        initialData={selectedMedicamento}
        onSuccess={fetchMedicamentos}
      />
    </div>
  );
};

export default MedicamentosPage;
