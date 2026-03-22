import React, { useState, useEffect } from 'react';
import { 
  MdCalendarToday, 
  MdAdd, 
  MdAddCircle,
  MdFemale, 
  MdChildCare, 
  MdMedicalServices, 
  MdInventory, 
  MdChevronRight,
  MdMale,
  MdGroup
} from 'react-icons/md';
import { BiLoaderAlt } from 'react-icons/bi';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import api from '../services/api';
import MedicamentoFormModal from '../components/sanidad/MedicamentoFormModal';
import SanidadFormModal from '../components/sanidad/SanidadFormModal';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isMedModalOpen, setIsMedModalOpen] = useState(false);
  const [isSanidadModalOpen, setIsSanidadModalOpen] = useState(false);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/metrics/dashboard');
      setData(response.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="h-[calc(100vh-64px)] flex items-center justify-center">
        <BiLoaderAlt className="w-12 h-12 text-indigo-600 animate-spin" />
      </div>
    );
  }

  const { metrics, proximosPartos, curvaCrecimiento } = data || {};

  return (
    <div className="bg-[#F8FAFC] p-8 font-sans min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Row 0: Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Panel de Gestión Porcina</h1>
            <p className="text-slate-500 font-medium">Control central de producción, salud e inventario</p>
          </div>
          <div className="flex gap-3">
             <div className="hidden md:flex items-center px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 shadow-sm">
                <MdCalendarToday size={18} className="mr-2 text-indigo-500" /> Hoy: {new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}
             </div>
             <button 
                onClick={() => setIsMedModalOpen(true)}
                className="flex items-center px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95"
             >
                <MdAddCircle size={20} className="mr-2" /> Nuevo Registro
             </button>
          </div>
        </div>

        {/* Row 1: Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard icon={<MdFemale size={24} />} label="Madres Activas" value={metrics?.madresActivas || 0} color="pink" badgeText="Activas" badgeClass="text-pink-600 bg-pink-50" />
          <StatCard icon={<MdChildCare size={24} />} label="Cochinitos (Engorde)" value={metrics?.cochinitosEngorde || 0} color="amber" badgeText="En Stock" badgeClass="text-amber-600 bg-amber-50" />
          <StatCard icon={<MdMedicalServices size={24} />} label="Sanidad Pendiente" value={metrics?.sanidadPendiente || 0} color="red" badgeText="Alertas" badgeClass="text-red-500 bg-red-50" />
          <StatCard 
            icon={<MdInventory size={24} />} 
            label="Alimento Disponible" 
            value={metrics?.alimentoDisponible || '0 Ton'} 
            color="emerald" 
            badgeText={metrics?.alimentoKg ? `${(metrics.alimentoKg / 50).toFixed(0)}%` : '0%'} 
            badgeClass={metrics?.alimentoKg > 1000 ? "text-emerald-600 bg-emerald-50" : "text-amber-600 bg-amber-50"} 
          />
        </div>

        {/* Row 2: Main Performance Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Crecimiento (Col 8) */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-3xl shadow-premium p-8 border border-slate-100 h-full flex flex-col">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Control de Crecimiento</h2>
                  <p className="text-xs text-slate-400 font-medium mt-1">Comparativa de promedios semanales</p>
                </div>
                <span className="text-[10px] font-bold text-indigo-500 bg-indigo-50 px-3 py-1.5 rounded-full uppercase tracking-widest">Real-Time Data</span>
              </div>
              
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 flex-1 items-center">
                <div className="xl:col-span-8">
                  <div className="h-64 w-full bg-slate-50/50 rounded-2xl p-4 overflow-hidden border border-slate-100/50">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={curvaCrecimiento} margin={{top: 10, right: 10, left: -20, bottom: 0}}>
                        <defs>
                          <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#6366f1" stopOpacity={1}/>
                            <stop offset="100%" stopColor="#4f46e5" stopOpacity={0.8}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700, fill: '#64748b'}} />
                        <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
                        <Tooltip cursor={{fill: '#f1f5f9', radius: 8}} contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)', padding: '12px'}} />
                        <Bar dataKey="peso" fill="url(#barGradient)" radius={[6, 6, 0, 0]} barSize={32} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="xl:col-span-4 space-y-5">
                  <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Pesajes Recientes</h3>
                  <div className="space-y-4">
                    {data?.ultimosPesajes?.map((pesaje, idx) => (
                      <div key={idx}>
                        <div className="flex justify-between items-end mb-1.5 px-0.5">
                          <span className="text-[11px] font-bold text-slate-700 truncate max-w-[90px]">#{pesaje.arete}</span>
                          <span className="text-xs font-black text-indigo-600">{pesaje.peso}kg</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-500 rounded-full transition-all duration-1000" style={{ width: `${Math.min(100, (pesaje.peso / 120 * 100))}%` }}></div>
                        </div>
                      </div>
                    ))}
                    {(!data?.ultimosPesajes || data.ultimosPesajes.length === 0) && (
                      <p className="text-xs text-slate-400 italic text-center py-4">Sin pesajes hoy</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Silo (Col 4) */}
          <div className="lg:col-span-4 h-full">
            <div className="bg-slate-900 rounded-3xl p-8 text-white shadow-xl shadow-slate-200 relative overflow-hidden h-full flex flex-col justify-between">
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-8">
                   <div>
                      <h3 className="text-xl font-bold">Estado del Silo</h3>
                      <p className="text-slate-400 text-xs mt-1">Capacidad: 5,000 Kg</p>
                   </div>
                   <div className="p-3 bg-white/5 rounded-2xl border border-white/10">
                      <MdInventory size={24} className="text-indigo-400" />
                   </div>
                </div>
                
                <div className="mb-10">
                  <div className="flex items-end justify-between mb-4">
                    <span className="text-5xl font-black">
                      {metrics?.alimentoKg ? (metrics.alimentoKg / 5000 * 100).toFixed(0) : 0}<span className="text-2xl opacity-40">%</span>
                    </span>
                    <div className="text-right">
                       <p className="text-sm font-bold">{metrics?.alimentoKg?.toLocaleString() || 0} Kg</p>
                       <p className="text-[10px] font-bold uppercase tracking-widest text-indigo-400">Stock Actual</p>
                    </div>
                  </div>
                  <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden border border-white/5">
                    <div className="h-full bg-gradient-to-r from-indigo-500 to-blue-400 rounded-full transition-all duration-1000" style={{ width: `${Math.min(100, (metrics?.alimentoKg / 5000 * 100) || 0)}%` }}></div>
                  </div>
                </div>
              </div>
              <div className="relative z-10 p-5 bg-white/5 border border-white/10 rounded-2xl">
                 <p className="text-xs font-semibold text-slate-400 leading-relaxed italic">
                    Reponer alimento cuando el stock baje del 20% para asegurar el suministro continuo.
                 </p>
              </div>
            </div>
          </div>
        </div>

        {/* Row 3: Complementary Operational Insights */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-8">
          {/* Próximos Partos (Fixed Height) */}
          <div className="bg-white rounded-3xl shadow-premium p-7 border border-slate-100 flex flex-col h-[400px]">
            <h2 className="text-lg font-bold text-slate-900 mb-5 flex items-center gap-2">
               <span className="size-2 bg-pink-500 rounded-full"></span> Próximos Partos
            </h2>
            <div className="space-y-3 flex-1 overflow-y-auto pr-2 custom-scrollbar">
              {data?.proximosPartos?.map((parto, idx) => (
                <div key={idx} className="flex items-center justify-between p-3.5 bg-slate-50/50 rounded-2xl border border-slate-100 hover:border-pink-200 hover:bg-white transition-all">
                  <div className="flex items-center gap-3">
                    <div className="size-8 bg-pink-50 text-pink-600 rounded-lg flex items-center justify-center font-black text-[10px] border border-pink-100/30">#{parto.arete}</div>
                    <div>
                      <p className="text-xs font-bold text-slate-700 truncate max-w-[100px]">{parto.padrillo || 'Semental N/A'}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">{new Date(parto.fecha).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}</p>
                    </div>
                  </div>
                  <span className="text-[9px] font-black text-pink-500 bg-pink-50 px-2 py-0.5 rounded-md uppercase border border-pink-100/50">{parto.estado}</span>
                </div>
              ))}
              {(!data?.proximosPartos || data.proximosPartos.length === 0) && (
                <div className="h-full flex items-center justify-center text-slate-300 italic text-xs">Sin partos próximamente</div>
              )}
            </div>
          </div>

          {/* Fertilidad Padrillos (Fixed Height & Chart Container) */}
          <div className="bg-white rounded-3xl shadow-premium p-7 border border-slate-100 flex flex-col h-[400px]">
            <h2 className="text-lg font-bold text-slate-900 mb-5 flex items-center gap-2">
               <span className="size-2 bg-indigo-500 rounded-full"></span> Fertilidad de Padrillos
            </h2>
            <div className="h-[250px] w-full mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.padrillosFertilidad} layout="vertical" margin={{left: -20, right: 20, top: 0, bottom: 0}}>
                  <XAxis type="number" hide domain={[0, 100]} />
                  <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700, fill: '#64748b'}} width={80} />
                  <Tooltip cursor={{fill: '#f1f5f9', radius: 4}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', padding: '8px'}} formatter={(val) => [`${val}%`, 'Fertilidad']} />
                  <Bar dataKey="rate" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={12} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-auto pt-4 border-t border-slate-50">
               <div className="p-3 bg-indigo-50/50 rounded-xl flex items-center justify-between">
                  <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Promedio General</span>
                  <span className="text-sm font-black text-indigo-600">
                    {data?.padrillosFertilidad?.length > 0 ? (data.padrillosFertilidad.reduce((acc, curr) => acc + curr.rate, 0) / data.padrillosFertilidad.length).toFixed(1) : 0}%
                  </span>
               </div>
            </div>
          </div>

          {/* Agenda Sanitaria (Fixed Height) */}
          <div className="bg-white rounded-3xl shadow-premium p-7 border border-slate-100 flex flex-col h-[400px]">
            <h2 className="text-lg font-bold text-slate-900 mb-5 flex items-center gap-2">
               <span className="size-2 bg-blue-500 rounded-full"></span> Agenda Sanitaria
            </h2>
            <div className="space-y-4 flex-1 overflow-y-auto pr-2 custom-scrollbar">
              {data?.proximasIntervenciones?.map((evento, idx) => (
                <AgendaItem key={idx} date={evento.date} title={evento.title} subtitle={evento.subtitle} color={evento.color || 'blue'} />
              ))}
              {(!data?.proximasIntervenciones || data.proximasIntervenciones.length === 0) && (
                <div className="h-full flex items-center justify-center text-slate-300 italic text-xs">Sin tareas en agenda</div>
              )}
            </div>
            <button 
              onClick={() => setIsSanidadModalOpen(true)}
              className="w-full mt-5 py-3.5 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-slate-800 transition-all active:scale-95 shadow-lg shadow-slate-100"
            >
              + REGISTRAR EVENTO
            </button>
          </div>
        </div>

        <MedicamentoFormModal isOpen={isMedModalOpen} onClose={() => setIsMedModalOpen(false)} />
        <SanidadFormModal isOpen={isSanidadModalOpen} onClose={() => setIsSanidadModalOpen(false)} onSuccess={fetchDashboardData} />
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value, color, unit, badgeText, badgeClass }) => {
  const iconColorClass = {
    pink: 'bg-pink-50 text-pink-600',
    amber: 'bg-amber-50 text-amber-600',
    red: 'bg-red-50 text-red-600',
    indigo: 'bg-indigo-50 text-indigo-600',
    blue: 'bg-blue-50 text-blue-600',
    emerald: 'bg-emerald-50 text-emerald-600',
  }[color];

  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-premium transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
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
      <div className="flex items-baseline gap-1">
        <h3 className="text-2xl font-bold text-slate-900">{value} {unit && value}</h3>
      </div>
    </div>
  );
};

const AgendaItem = ({ date, title, subtitle, color }) => {
  const colorMap = {
    blue: 'bg-blue-100 text-blue-600',
    purple: 'bg-purple-100 text-purple-600',
  };

  const monthNames = {
    '01': 'Ene', '02': 'Feb', '03': 'Mar', '04': 'Abr', 
    '05': 'May', '06': 'Jun', '07': 'Jul', '08': 'Ago', 
    '09': 'Sep', '10': 'Oct', '11': 'Nov', '12': 'Dic'
  };

  const formattedDate = date?.split(' ').map((d) => monthNames[d] || d) || ['-', '-'];

  return (
    <div className="flex gap-4 p-3 rounded-2xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
      <div className={`${colorMap[color]} size-10 rounded-xl shrink-0 flex items-center justify-center font-bold text-xs leading-tight text-center`}>
        <div>{formattedDate[0]}<br/>{formattedDate[1]}</div>
      </div>
      <div>
        <p className="text-sm font-bold text-slate-800 leading-none">{title}</p>
        <p className="text-[10px] text-slate-500 mt-1">{subtitle}</p>
      </div>
    </div>
  );
};

export default Dashboard;
