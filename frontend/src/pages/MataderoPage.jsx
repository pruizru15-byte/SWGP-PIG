import React, { useState, useEffect } from 'react';
import { 
  MdSearch, 
  MdFilterList, 
  MdScale, 
  MdCalendarToday, 
  MdTrendingUp,
  MdCheckCircle,
  MdCancel,
  MdAttachMoney,
  MdAgriculture,
  MdAnalytics,
  MdLayers,
  MdTimeline,
  MdChevronRight,
  MdOutlineScale,
  MdFemale
} from 'react-icons/md';
import { BiLoaderAlt } from 'react-icons/bi';
import mataderoService from '../services/mataderoService';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';

const SummaryCard = ({ title, value, unit, icon: Icon, color }) => (
  <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-premium transition-all hover:shadow-lg group">
    <div className="flex items-center gap-4">
      <div className={`p-4 rounded-2xl bg-${color}-50 text-${color}-600 group-hover:scale-110 transition-transform shadow-sm`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-tight">{title}</p>
        <div className="flex items-baseline gap-1 mt-1">
            <h3 className="text-2xl font-bold text-slate-800 tracking-tight" style={{ fontFamily: 'Urbanist' }}>{value}</h3>
            {unit && <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{unit}</span>}
        </div>
      </div>
    </div>
  </div>
);

const MataderoPage = () => {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('engorde');
  const [data, setData] = useState([]);
  const [historial, setHistorial] = useState([]);
  const [stats, setStats] = useState({ totalWeight: 0, avgWeight: 0, totalReady: 0 });
  const [search, setSearch] = useState('');
  
  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await mataderoService.getEngordeCochinitos();
      setData(res);
      
      const totalW = res.reduce((acc, curr) => acc + (parseFloat(curr.peso_actual) || 0), 0);
      setStats({
          totalReady: res.length,
          totalWeight: totalW.toFixed(1),
          avgWeight: res.length > 0 ? (totalW / res.length).toFixed(1) : 0
      });
    } catch (error) {
      toast.error('Error al cargar datos del matadero');
    } finally {
      setLoading(false);
    }
  };

  const fetchHistorial = async () => {
    setLoading(true);
    try {
      const res = await mataderoService.getHistorialMatadero({ search });
      setHistorial(res);
    } catch (error) {
      toast.error('Error al cargar historial');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'engorde') {
        fetchData();
    } else {
        fetchHistorial();
    }
  }, [activeTab, search]);

  const handleProcess = async (item, action) => {
    const title = action === 'vendido' ? 'Registrar Venta' : 'Registrar Muerte';
    const confirmButtonText = action === 'vendido' ? 'Vender' : 'Confirmar';
    const confirmButtonColor = action === 'vendido' ? '#6366f1' : '#f43f5e';

    const { value: formValues } = await Swal.fire({
      title: `<span style="font-family: Urbanist; font-weight: 800;">${title}</span>`,
      html:
        action === 'vendido' ? `
          <div class="space-y-4 p-4 text-left">
            <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Peso de Venta (Kg)</label>
            <input id="swal-input1" class="swal2-input !m-0 !w-full !rounded-xl !border-slate-100 !bg-slate-50 !text-sm" placeholder="Ej. 105.5">
            <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Precio Unitario / Total</label>
            <input id="swal-input2" class="swal2-input !m-0 !w-full !rounded-xl !border-slate-100 !bg-slate-50 !text-sm" placeholder="Monto pactado">
            <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Comprador</label>
            <input id="swal-input3" class="swal2-input !m-0 !w-full !rounded-xl !border-slate-100 !bg-slate-50 !text-sm" placeholder="Nombre completo">
            <textarea id="swal-input4" class="swal2-textarea !m-0 !w-full !rounded-xl !border-slate-100 !bg-slate-50 !text-sm" placeholder="Notas adicionales..."></textarea>
          </div>
        ` : `
          <div class="p-4 text-left">
            <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Causa de Muerte</label>
            <textarea id="swal-input1" class="swal2-textarea !m-0 !w-full !rounded-xl !border-slate-100 !bg-slate-50 !text-sm" placeholder="Detalle el motivo del deceso..."></textarea>
          </div>
        `,
      focusConfirm: false,
      showCancelButton: true,
      cancelButtonText: 'Cancelar',
      confirmButtonText,
      confirmButtonColor,
      preConfirm: () => {
        if (action === 'vendido') {
          const peso = document.getElementById('swal-input1').value;
          const precio = document.getElementById('swal-input2').value;
          if (!peso || !precio) {
            Swal.showValidationMessage('Peso y Precio son obligatorios');
            return false;
          }
          return {
            estado: 'vendido',
            peso_venta: peso,
            precio_venta: precio,
            nombre_comprador: document.getElementById('swal-input3').value,
            observaciones: document.getElementById('swal-input4').value
          };
        } else {
          const causa = document.getElementById('swal-input1').value;
          if (!causa) {
            Swal.showValidationMessage('La causa es obligatoria');
            return false;
          }
          return {
            estado: 'muerto',
            observaciones: causa
          };
        }
      }
    });

    if (formValues) {
      try {
        await mataderoService.processedSlaughter(item.id, formValues);
        toast.success('Procesado correctamente');
        if (activeTab === 'engorde') fetchData(); else fetchHistorial();
      } catch (error) {
        toast.error('Error al procesar');
      }
    }
  };

  const currentData = activeTab === 'engorde' ? data.filter(item => 
    item.arete?.toLowerCase().includes(search.toLowerCase()) || 
    item.cerda_arete?.toLowerCase().includes(search.toLowerCase())
  ) : historial;

  return (
    <div className="bg-[#F8FAFC] p-4 md:p-10 font-sans min-h-screen text-slate-700">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header Premium */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-2">
          <div>
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight" style={{ fontFamily: 'Urbanist' }}>Sección de Matadero</h1>
            <p className="text-slate-500 font-medium mt-1">Control de engorde y comercialización de cochinitos</p>
          </div>
          <div className="flex items-center gap-3 bg-white p-2 px-6 rounded-3xl border border-slate-100 shadow-sm">
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-2xl">
                  <MdAgriculture size={22} />
              </div>
              <p className="text-xs font-bold text-slate-700 uppercase tracking-widest">{stats.totalReady} Listos</p>
          </div>
        </div>

        {/* Analytics Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <SummaryCard title="Población" value={stats.totalReady} unit="Animales" icon={MdLayers} color="indigo" />
            <SummaryCard title="Biomasa Total" value={stats.totalWeight} unit="Kg" icon={MdScale} color="amber" />
            <SummaryCard title="Promedio" value={stats.avgWeight} unit="Kg/Unit" icon={MdTimeline} color="emerald" />
            <SummaryCard title="Ingreso Est." value={(stats.totalWeight * 12.5).toLocaleString()} unit="S/." icon={MdAttachMoney} color="indigo" />
        </div>

        {/* Tabs and Search Switcher */}
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6 bg-white p-4 rounded-[2.5rem] shadow-premium border border-slate-50">
            <div className="flex bg-slate-50 p-1 rounded-2xl shrink-0">
                <button 
                    onClick={() => setActiveTab('engorde')}
                    className={`px-8 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${activeTab === 'engorde' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-500'}`}
                >
                    En Engorde
                </button>
                <button 
                    onClick={() => setActiveTab('historial')}
                    className={`px-8 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${activeTab === 'historial' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-500'}`}
                >
                    Historial / Pela
                </button>
            </div>

            <div className="relative group flex-1 w-full max-w-xl">
                <MdSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 text-2xl group-focus-within:text-indigo-400 transition-colors" />
                <input 
                    type="text" 
                    placeholder="Buscar por arete, madre u observaciones..." 
                    className="w-full pl-12 pr-4 py-3 bg-slate-50/50 border border-transparent rounded-2xl text-sm font-medium placeholder-slate-300 text-slate-600 focus:bg-white focus:border-indigo-100 outline-none transition-all uppercase"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>
        </div>

        {/* List Content */}
        <div className="grid grid-cols-1 gap-6 pb-20">
            {loading ? (
                <div className="py-24 text-center">
                    <BiLoaderAlt className="w-12 h-12 text-indigo-500 animate-spin mx-auto opacity-40" />
                    <p className="text-slate-400 text-xs font-bold mt-6 uppercase tracking-[0.3em]">Sincronizando Sistema...</p>
                </div>
            ) : currentData.length === 0 ? (
                <div className="py-32 text-center text-slate-400 font-bold bg-white rounded-[3rem] border border-dashed border-slate-200">
                    <MdAgriculture className="mx-auto mb-4 scale-150 opacity-20" size={40} />
                    {activeTab === 'engorde' ? 'No hay cochinitos en fase de engorde.' : 'El historial de procesados está vacío.'}
                </div>
            ) : currentData.map((item) => {
                const isReady = activeTab === 'engorde' && parseFloat(item.peso_actual) >= 80;
                const isSold = item.estado === 'vendido';
                const isDead = item.estado === 'muerto';

                return (
                    <div key={item.id} className="bg-white p-6 rounded-[2.5rem] shadow-premium border border-slate-100 flex flex-col md:flex-row items-center gap-8 group hover:shadow-lg transition-all duration-300">
                        {/* Icon Box */}
                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 border shadow-sm transition-transform group-hover:scale-105 duration-300 
                            ${activeTab === 'engorde' ? (isReady ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100') : 
                            (isSold ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : 'bg-rose-50 text-rose-600 border-rose-100')}`}>
                            <MdOutlineScale size={32} />
                        </div>

                        {/* Core Info */}
                        <div className="min-w-[180px]">
                            <h3 className="text-2xl font-black text-slate-800 tracking-tighter" style={{ fontFamily: 'Urbanist' }}>{item.arete || 'S/A'}</h3>
                            <div className="flex items-center gap-2 mt-1">
                                    <MdFemale className="text-pink-300" size={14} />
                                    <span className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Madre: #{item.cerda_arete}</span>
                            </div>
                            <div className="mt-3">
                                    <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest 
                                        ${activeTab === 'engorde' ? (isReady ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700') : 
                                        (isSold ? 'bg-indigo-100 text-indigo-700' : 'bg-rose-100 text-rose-700')}`}>
                                        {activeTab === 'engorde' ? (isReady ? 'Listo Salida' : 'En Engorde') : 
                                        (isSold ? 'Vendido' : 'Pela / Baja')}
                                    </span>
                            </div>
                        </div>

                        {/* Vertical Dividers for Stats Grid */}
                        <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-8 w-full md:border-l border-slate-100 md:pl-8">
                            <div className="space-y-1">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Peso {activeTab === 'engorde' ? 'Actual' : 'Entrega'}</p>
                                <div className="flex items-baseline gap-1">
                                    <p className="text-xl font-black text-slate-800 tracking-tighter">{activeTab === 'engorde' ? item.peso_actual : (item.peso_venta || item.peso_actual)}</p>
                                    <span className="text-[10px] font-bold text-slate-400 uppercase">Kg</span>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Temporalidad</p>
                                <div className="flex items-center gap-2 text-slate-700 font-bold text-sm">
                                    <MdCalendarToday className="text-indigo-400" size={16} />
                                    {activeTab === 'engorde' ? 
                                        `${Math.floor((new Date() - new Date(item.fecha_modificacion)) / (1000 * 60 * 60 * 24))} Días` : 
                                        new Date(item.fecha_venta || item.fecha_muerte || item.fecha_modificacion).toLocaleDateString()}
                                </div>
                            </div>

                            <div className="col-span-1 md:col-span-2 space-y-1">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{activeTab === 'engorde' ? 'Análisis de Meta' : 'Observaciones de Salida'}</p>
                                {activeTab === 'engorde' ? (
                                    <div className="flex items-center gap-3">
                                         <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden max-w-[120px]">
                                              <div 
                                                className={`h-full rounded-full ${isReady ? 'bg-emerald-500' : 'bg-amber-500'}`} 
                                                style={{ width: `${Math.min((item.peso_actual/100)*100, 100)}%` }}
                                              ></div>
                                         </div>
                                         <span className="text-[9px] font-black text-indigo-400 tracking-widest uppercase">Target 100Kg</span>
                                    </div>
                                ) : (
                                    <p className="text-xs font-bold text-slate-500 italic truncate max-w-[280px]">
                                        {item.observaciones || (isSold ? `Comprado por ${item.nombre_comprador}` : 'S/O')}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Final Actions */}
                        <div className="flex items-center gap-3 md:border-l border-slate-100 md:pl-8 shrink-0 w-full md:w-auto mt-4 md:mt-0 pt-4 md:pt-0 border-t md:border-t-0">
                            {activeTab === 'engorde' ? (
                                <>
                                    <button 
                                        onClick={() => handleProcess(item, 'vendido')}
                                        className="flex-1 md:flex-none px-6 py-2.5 bg-indigo-600 text-white rounded-[1.2rem] text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-100 hover:bg-slate-900 transition-all active:scale-95 flex items-center justify-center gap-2"
                                    >
                                        <MdAttachMoney size={18} /> Vender
                                    </button>
                                    <button 
                                        onClick={() => handleProcess(item, 'muerto')}
                                        className="px-4 py-2.5 bg-red-50 text-red-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-100 transition-colors flex items-center justify-center gap-2"
                                        title="Reportar Muerte"
                                    >
                                        <MdCancel size={18} /> 
                                    </button>
                                </>
                            ) : (
                                <div className="flex items-center gap-4">
                                     {isSold && (
                                         <div className="bg-emerald-50 text-emerald-600 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border border-emerald-100 shadow-inner">
                                              S/ {item.precio_venta}
                                         </div>
                                     )}
                                     <button className="p-2 text-slate-300 hover:text-indigo-600 transition-colors">
                                         <MdChevronRight size={32} />
                                     </button>
                                </div>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
      </div>
    </div>
  );
};

export default MataderoPage;
