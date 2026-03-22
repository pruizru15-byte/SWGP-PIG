import React, { useState, useEffect } from 'react';
import { 
  MdAddCircle, 
  MdSearch, 
  MdGroup, 
  MdPhone, 
  MdEmail, 
  MdLocationOn,
  MdMoreVert,
  MdDelete,
  MdEdit,
  MdAssignmentInd,
  MdFilterList,
  MdVisibility
} from 'react-icons/md';
import { BiLoaderAlt } from 'react-icons/bi';
import duenoService from '../services/duenoService';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';
import DuenoFormModal from '../components/duenos/DuenoFormModal';
import DuenoDetailModal from '../components/duenos/DuenoDetailModal';
import { generarReporteDuenosPdf } from '../utils/duenosPdfGenerator';
import { MdFileDownload } from 'react-icons/md';

const SummaryCard = ({ title, value, color, icon: Icon, subtitle }) => {
  // Mapeo de colores basado en la guía
  const colorMap = {
    'bg-indigo-50 text-indigo-600': 'bg-indigo-50 text-indigo-600',
    'bg-emerald-50 text-emerald-600': 'bg-emerald-50 text-emerald-600',
    'bg-amber-50 text-amber-600': 'bg-amber-50 text-amber-600',
    'bg-rose-50 text-rose-600': 'bg-red-50 text-red-600'
  };

  const colorClass = colorMap[color] || 'bg-slate-50 text-slate-600';

  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-premium transition-all duration-300 hover:shadow-lg hover:-translate-y-1 group">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-2xl ${colorClass}`}>
          <Icon size={24} />
        </div>
        {subtitle && (
          <span className={`text-[10px] font-bold px-2 py-1 rounded-lg uppercase tracking-wider ${colorClass.replace('text-', 'bg-').replace('50', '100').replace('bg-', 'text-')}`}>
            {subtitle}
          </span>
        )}
      </div>
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <div className="flex items-baseline gap-1 mt-1">
        <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
      </div>
    </div>
  );
};

const DuenosPage = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState([]);
  const [summary, setSummary] = useState({ total: 0, conAnimales: 0, porDocumento: [] });
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedDueno, setSelectedDueno] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resList, resSum] = await Promise.all([
        duenoService.getAll(),
        duenoService.getSummary()
      ]);
      setData(resList.data);
      setSummary(resSum.data);
    } catch (error) {
      toast.error('Error al cargar datos de dueños');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: '¿Desactivar dueño?',
      text: 'El dueño dejará de aparecer en las listas activas.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#4f46e5', // indigo-600
      confirmButtonText: 'Sí, desactivar',
      cancelButtonText: 'Cancelar',
      customClass: {
        popup: 'rounded-[2rem]'
      }
    });

    if (result.isConfirmed) {
      try {
        await duenoService.delete(id);
        toast.success('Dueño desactivado');
        fetchData();
      } catch (error) {
        toast.error('Error al eliminar');
      }
    }
  };

  const filteredData = data.filter(d => 
    d.nombre_completo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.numero_documento.includes(searchTerm)
  );

  return (
    <div className="bg-[#F8FAFC] p-4 md:p-10 font-sans min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
              <MdGroup className="text-indigo-600" />
              Gestión de Dueños
            </h1>
            <p className="text-slate-500 font-medium mt-1">Panel administrativo de propietarios y socios</p>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={async () => {
                const waitToast = toast.loading('Calculando aportaciones socio...');
                try {
                  const response = await duenoService.getReporteProyectado();
                  generarReporteDuenosPdf(response.data);
                  toast.success('Reporte de Propietarios generado');
                } catch (e) {
                  toast.error('Error al generar proyección');
                } finally {
                  toast.dismiss(waitToast);
                }
              }}
              className="flex items-center gap-2 px-5 py-2.5 bg-white text-indigo-600 border border-indigo-100 rounded-xl text-sm font-bold shadow-sm hover:shadow-md hover:bg-slate-50 transition-all active:scale-95 whitespace-nowrap"
            >
              <MdFileDownload size={20} /> Proyección Mensual
            </button>
            <button 
              onClick={() => { setSelectedDueno(null); setIsFormOpen(true); }}
              className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95 whitespace-nowrap"
            >
              <MdAddCircle size={20} /> Registrar Dueño
            </button>
          </div>
        </div>

        {/* Summary Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <SummaryCard 
            title="Total Propietarios" 
            value={summary.total} 
            color="bg-indigo-50 text-indigo-600" 
            icon={MdGroup} 
            subtitle="Activos"
          />
          <SummaryCard 
            title="Con Propiedades" 
            value={summary.conAnimales} 
            color="bg-emerald-50 text-emerald-600" 
            icon={MdAssignmentInd} 
            subtitle="Socios"
          />
          <SummaryCard 
            title="Principales" 
            value={summary.porDocumento.find(d => d.tipo_documento === 'DNI')?.cantidad || 0} 
            color="bg-amber-50 text-amber-600" 
            icon={MdFilterList} 
            subtitle="DNI"
          />
           <SummaryCard 
            title="Empresas" 
            value={summary.porDocumento.find(d => d.tipo_documento === 'RUC')?.cantidad || 0} 
            color="bg-rose-50 text-rose-600" 
            icon={MdAssignmentInd} 
            subtitle="RUC"
          />
        </div>

        {/* Content Section */}
        <div className="bg-white rounded-3xl shadow-premium border border-slate-100 overflow-hidden">
          {/* Table Toolbar */}
          <div className="p-8 border-b border-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
             <div className="relative flex-1 max-w-md group">
                <MdSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-2xl transition-colors group-focus-within:text-indigo-600" />
                <input 
                  type="text" 
                  placeholder="Buscar por nombre o documento..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium placeholder-slate-400 text-slate-800 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none transition-all shadow-sm"
                />
             </div>
             <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  Resultados: <span className="text-indigo-600">{filteredData.length}</span>
                </span>
             </div>
          </div>

          {/* Table Content */}
          <div className="overflow-x-auto">
            {loading ? (
              <div className="py-24 text-center">
                <BiLoaderAlt className="w-12 h-12 text-indigo-600 animate-spin mx-auto" />
                <p className="text-slate-500 font-medium mt-4 animate-pulse">Sincronizando registros...</p>
              </div>
            ) : filteredData.length === 0 ? (
              <div className="py-24 text-center">
                 <div className="flex flex-col items-center gap-3">
                    <MdGroup className="text-slate-200 text-5xl" />
                    <p className="text-slate-400 font-medium">No se encontraron dueños.</p>
                 </div>
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead className="text-[10px] uppercase font-bold text-slate-400 tracking-wider border-b border-slate-50 bg-slate-50/30">
                  <tr>
                    <th className="px-8 py-5">Dueño / Socio</th>
                    <th className="px-8 py-5">Documento</th>
                    <th className="px-8 py-5">Contacto</th>
                    <th className="px-8 py-5">Ubicación</th>
                    <th className="px-8 py-5 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredData.map((dueno) => (
                    <tr key={dueno.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold text-sm">
                            {dueno.nombre_completo.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-bold text-slate-700 group-hover:text-indigo-600 transition-colors">{dueno.nombre_completo}</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">ID: {dueno.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-bold uppercase tracking-wider">{dueno.tipo_documento}</span>
                          <span className="text-sm font-bold text-slate-700">{dueno.numero_documento}</span>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-slate-500">
                            <MdPhone size={14} className="text-indigo-400" />
                            <span className="text-xs font-semibold">{dueno.telefono || 'Sin teléfono'}</span>
                          </div>
                          <div className="flex items-center gap-2 text-slate-500">
                            <MdEmail size={14} className="text-indigo-400" />
                            <span className="text-xs font-semibold truncate max-w-[150px]">{dueno.correo || 'Sin correo'}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex items-start gap-2 text-slate-500">
                          <MdLocationOn size={16} className="text-indigo-400 shrink-0 mt-0.5" />
                          <div>
                             <p className="text-xs font-bold text-slate-700">{dueno.ciudad || 'N/A'}</p>
                             <p className="text-[10px] font-semibold text-slate-400 truncate max-w-[150px]">{dueno.direccion}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-5 text-right">
                         <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={() => { setSelectedDueno(dueno); setIsDetailOpen(true); }}
                              className="p-2.5 bg-white border border-slate-200 text-slate-400 hover:text-indigo-600 hover:border-indigo-200 hover:shadow-sm rounded-xl transition-all"
                              title="Ver Ficha"
                            >
                               <MdVisibility size={16} />
                            </button>
                            <button 
                              onClick={() => { setSelectedDueno(dueno); setIsFormOpen(true); }}
                              className="p-2.5 bg-white border border-slate-200 text-slate-400 hover:text-indigo-600 hover:border-indigo-200 hover:shadow-sm rounded-xl transition-all"
                              title="Editar"
                            >
                               <MdEdit size={16} />
                            </button>
                            <button 
                              onClick={() => handleDelete(dueno.id)}
                              className="p-2.5 bg-white border border-slate-200 text-slate-400 hover:text-red-500 hover:border-red-100 hover:bg-red-50 rounded-xl transition-all"
                              title="Eliminar"
                            >
                               <MdDelete size={16} />
                            </button>
                         </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      <DuenoFormModal 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedDueno}
        onSuccess={fetchData}
      />

      <DuenoDetailModal 
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        dueno={selectedDueno}
      />
    </div>
  );
};

export default DuenosPage;
