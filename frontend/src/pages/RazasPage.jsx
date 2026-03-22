import React, { useState, useEffect } from 'react';
import { 
  MdAddCircle, 
  MdEdit, 
  MdDelete, 
  MdContentPaste,
  MdHistory,
  MdFileDownload
} from 'react-icons/md';
import { BiLoaderAlt } from 'react-icons/bi';
import api from '../services/api';
import toast from 'react-hot-toast';
import RazaFormModal from '../components/razas/RazaFormModal';
import { generarRazasPdf } from '../utils/razasPdfGenerator';
import Swal from 'sweetalert2';

const RazasPage = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedRaza, setSelectedRaza] = useState(null);

  const fetchRazas = async () => {
    setLoading(true);
    try {
      const response = await api.get('/razas');
      setData(response.data);
    } catch (error) {
      toast.error('Error al cargar razas');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRazas();
  }, []);

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: '¿Eliminar raza?',
      text: 'Esta acción no se puede deshacer.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      try {
        await api.delete(`/razas/${id}`);
        toast.success('Raza eliminada');
        fetchRazas();
      } catch (error) {
        toast.error('Error al eliminar');
      }
    }
  };

  return (
    <div className="bg-[#F8FAFC] p-10 font-sans min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Razas Generales</h1>
            <p className="text-slate-500 font-medium mt-1">Configuración técnica de líneas genéticas</p>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={() => generarRazasPdf(data)}
              className="flex items-center px-4 py-2 bg-white text-indigo-600 border border-indigo-100 rounded-xl text-sm font-bold shadow-sm hover:shadow-md hover:bg-slate-50 transition-all active:scale-95"
            >
              <MdFileDownload size={20} className="mr-2" /> PDF Catálogo
            </button>
            <button 
              onClick={() => { setSelectedRaza(null); setIsFormOpen(true); }}
              className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95"
            >
              <MdAddCircle size={20} className="mr-2" /> Nueva Raza
            </button>
          </div>
        </div>

        {/* Grid of Breed Cards */}
        {loading ? (
          <div className="py-20 text-center">
            <BiLoaderAlt className="w-8 h-8 text-indigo-500 animate-spin mx-auto" />
            <p className="text-slate-500 text-sm mt-4 font-medium">Cargando genéticas...</p>
          </div>
        ) : data.length === 0 ? (
          <div className="py-20 text-center text-slate-400 font-medium">No hay razas registradas.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.map((raza) => (
              <div key={raza.id} className="bg-white p-6 rounded-3xl shadow-premium border border-slate-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group relative overflow-hidden flex flex-col h-full">
                <div className="relative z-10 flex-1 flex flex-col">
                    <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center mb-4">
                        <MdContentPaste className="text-indigo-600" size={24} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">{raza.nombre}</h3>
                    <p className="text-sm text-slate-500 flex-1">
                        {raza.descripcion || 'Sin descripción detallada disponible.'}
                    </p>
                    
                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                        <div className="flex items-center gap-1.5 bg-emerald-50 px-2 py-1 rounded-lg">
                            <MdHistory className="text-emerald-500" size={14} />
                            <span className="text-xs font-bold text-emerald-600">Activo</span>
                        </div>
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => { setSelectedRaza(raza); setIsFormOpen(true); }} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Editar"><MdEdit size={18} /></button>
                          <button onClick={() => handleDelete(raza.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Borrar"><MdDelete size={18} /></button>
                       </div>
                    </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <RazaFormModal 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        initialData={selectedRaza}
        onSuccess={fetchRazas}
      />
    </div>
  );
};

export default RazasPage;
