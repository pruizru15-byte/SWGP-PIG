import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend
} from 'recharts';
import { 
  MdTrendingUp, MdTrendingDown, MdAttachMoney, MdPets, MdLocalHospital, 
  MdWarning, MdRestaurant, MdOutlineAccountBalanceWallet, MdSupervisorAccount, 
  MdKitchen, MdCalendarToday, MdAddCircle, MdFileDownload
} from 'react-icons/md';
import { BiLoaderAlt } from 'react-icons/bi';
import reportesService from '../services/reportesService';
import { generarReportePdf } from '../utils/reportePdfGenerator';
import toast from 'react-hot-toast';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

// Sub-componente KpiCard movido arriba para evitar ReferenceError
const KpiCard = ({ icon, label, value, color, badgeText, badgeClass, subtitle }) => {
  const iconColorClass = {
    slate: 'bg-slate-50 text-slate-600',
    amber: 'bg-amber-50 text-amber-600',
    red: 'bg-red-50 text-red-600',
    indigo: 'bg-indigo-50 text-indigo-600',
    emerald: 'bg-emerald-50 text-emerald-600',
  }[color] || 'bg-slate-50 text-slate-600';

  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-premium transition-all duration-300 hover:shadow-lg hover:-translate-y-1 group flex flex-col justify-between h-full">
      <div>
        <div className="flex justify-between items-start mb-4">
          <div className={`p-3 rounded-2xl ${iconColorClass} shadow-sm group-hover:shadow-md transition-all`}>
            {icon}
          </div>
          {badgeText && (
            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-lg uppercase tracking-wider ${badgeClass}`}>
              {badgeText}
            </span>
          )}
        </div>
        <p className="text-sm font-medium text-slate-500 mb-1">{label}</p>
        <h3 className="text-2xl font-bold text-slate-900 tracking-tight leading-none">{value}</h3>
      </div>
      {subtitle && <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight mt-4 pt-4 border-t border-slate-50">{subtitle}</p>}
    </div>
  );
};

const ReportesPage = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await reportesService.getDashboardData();
        setData(result);
      } catch (error) {
        toast.error('Error al cargar métricas del dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="bg-[#F8FAFC] p-10 font-sans min-h-screen flex items-center justify-center">
        <BiLoaderAlt className="w-16 h-16 text-indigo-400 animate-spin" />
      </div>
    );
  }

  if (!data) return null;

  // Format data for Recharts
  const censoData = [
    { name: 'Lactando', value: data.censo.lactando || 0 },
    { name: 'Destetado', value: data.censo.destetado || 0 },
    { name: 'Crecimiento', value: data.censo.crecimiento || 0 },
    { name: 'Engorde', value: data.censo.engorde || 0 }
  ];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 rounded-xl shadow-premium border border-slate-50">
          <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-1">{label || payload[0].name}</p>
          <p className="text-lg font-black text-indigo-500">{payload[0].value}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-[#F8FAFC] p-4 md:p-10 font-sans min-h-screen relative pb-20">
      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Reportes Estratégicos</h1>
            <p className="text-slate-500 font-medium mt-1">Centro de mando y métricas clave de crecimiento del sistema de Granja Ruest</p>
          </div>
          <button 
            onClick={() => generarReportePdf(data)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-indigo-100 transition-all active:scale-95 group"
          >
            <MdFileDownload size={20} className="group-hover:translate-y-0.5 transition-transform" />
            Descargar PDF Ejecutivo
          </button>
        </div>

        {/* TOP KPIs (The Big 4) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <KpiCard 
              icon={<MdOutlineAccountBalanceWallet size={24} />} 
              label="Balance de Caja" 
              value={`S/. ${data.flujoCaja.balance?.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} 
              color="indigo" 
              badgeText="Caja Real" 
              badgeClass="text-indigo-600 bg-indigo-50" 
              subtitle={`Ingresos: S/. ${data.flujoCaja.ingresos?.toLocaleString('es-PE')} | Egresos: S/. ${data.flujoCaja.egresos?.toLocaleString('es-PE')}`}
            />

            <KpiCard 
              icon={<MdAttachMoney size={24} />} 
              label="Proyección Ventas" 
              value={`S/. ${data.proyeccionVentas.ingresos_proyectados_s15?.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} 
              color="emerald" 
              badgeText="Proyección" 
              badgeClass="text-emerald-600 bg-emerald-50" 
              subtitle={`${data.proyeccionVentas.cantidad_engorde} cerdos en etapa de engorde`}
            />

            <KpiCard 
              icon={<MdPets size={24} />} 
              label="Población Total" 
              value={data.censo.total_cochinitos_activos} 
              color="amber" 
              badgeText="Lechones" 
              badgeClass="text-amber-600 bg-amber-50" 
              subtitle="Animales activos actualmente en granja"
            />

            <KpiCard 
              icon={<MdWarning size={24} />} 
              label="Cuentas por Cobrar" 
              value={`S/. ${data.totalDeuda?.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} 
              color="red" 
              badgeText="Pendiente" 
              badgeClass="text-red-600 bg-red-50" 
              subtitle="Facturas pendientes de ventas por partes"
            />
        </div>

        {/* NEW SECTION: Ingresos y Salidas Detalladas */}
        <div className="bg-white p-8 rounded-3xl shadow-premium border border-slate-100 flex flex-col relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50/30 rounded-full -mr-32 -mt-32 transition-transform duration-700 group-hover:scale-110"></div>
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-8 relative z-10">7. Reporte de Ingresos y Salidas por Compras de Alimento</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 relative z-10">
                {/* Visual Charts/Summary */}
                <div className="flex flex-col justify-center gap-6">
                    <div className="p-6 rounded-3xl bg-indigo-50 border border-indigo-100 transition-all hover:shadow-md">
                        <div className="flex items-center gap-3 mb-2 text-indigo-600">
                            <MdTrendingUp size={20} />
                            <span className="text-[10px] font-bold uppercase tracking-widest">Ingresos por Ventas</span>
                        </div>
                        <h4 className="text-3xl font-bold text-slate-900 leading-none">S/. {data.flujoCaja.ingresos?.toLocaleString('es-PE', { minimumFractionDigits: 2 })}</h4>
                        <div className="mt-4 flex flex-col gap-1.5 border-t border-indigo-100 pt-3">
                            <div className="flex justify-between text-[10px] items-center">
                                <span className="font-bold text-slate-500 uppercase tracking-tight">Venta en Pie:</span>
                                <span className="font-bold text-indigo-700">S/. {data.flujoCaja.detalle.ingresos_ventas_pie?.toLocaleString('es-PE', { minimumFractionDigits: 2 })}</span>
                            </div>
                            <div className="flex justify-between text-[10px] items-center">
                                <span className="font-bold text-slate-500 uppercase tracking-tight">Venta de Carne:</span>
                                <span className="font-bold text-indigo-700">S/. {data.flujoCaja.detalle.ingresos_ventas_carne?.toLocaleString('es-PE', { minimumFractionDigits: 2 })}</span>
                            </div>
                        </div>
                    </div>

                    <div className="p-6 rounded-3xl bg-amber-50 border border-amber-100 transition-all hover:shadow-md">
                        <div className="flex items-center gap-3 mb-2 text-amber-600">
                            <MdTrendingDown size={20} />
                            <span className="text-[10px] font-bold uppercase tracking-widest">Salidas por Compras</span>
                        </div>
                        <h4 className="text-3xl font-bold text-slate-900 leading-none">S/. {data.flujoCaja.egresos?.toLocaleString('es-PE', { minimumFractionDigits: 2 })}</h4>
                        <div className="mt-4 flex flex-col gap-1.5 border-t border-amber-100 pt-3">
                            <div className="flex justify-between text-[10px] items-center">
                                <span className="font-bold text-slate-500 uppercase tracking-tight">Compra Alimento:</span>
                                <span className="font-bold text-amber-700">S/. {data.flujoCaja.detalle.egresos_comida?.toLocaleString('es-PE', { minimumFractionDigits: 2 })}</span>
                            </div>
                            <div className="flex justify-between text-[10px] items-center">
                                <span className="font-bold text-slate-500 uppercase tracking-tight">Costo Sanidad:</span>
                                <span className="font-bold text-amber-700">S/. {data.flujoCaja.detalle.egresos_sanidad?.toLocaleString('es-PE', { minimumFractionDigits: 2 })}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Comparison Chart */}
                <div className="lg:col-span-2 h-[320px] bg-slate-50/50 rounded-3xl p-6 border border-slate-100/50">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={[
                            { name: 'Ventas en Pie', valor: data.flujoCaja.detalle.ingresos_ventas_pie, category: 'Ingresos' },
                            { name: 'Ventas de Carne', valor: data.flujoCaja.detalle.ingresos_ventas_carne, category: 'Ingresos' },
                            { name: 'Compra Alimento', valor: data.flujoCaja.detalle.egresos_comida, category: 'Salidas' },
                            { name: 'Sanidad', valor: data.flujoCaja.detalle.egresos_sanidad, category: 'Salidas' }
                        ]} margin={{ top: 20, right: 30, left: 20, bottom: 50 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b', fontWeight: 700 }} angle={-25} textAnchor="end" />
                            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b', fontWeight: 700 }} />
                            <RechartsTooltip cursor={{fill: 'rgba(99, 102, 241, 0.05)'}} content={<CustomTooltip />} />
                            <Bar dataKey="valor" radius={[10, 10, 0, 0]} barSize={50}>
                                <Cell fill="#6366f1" />
                                <Cell fill="#818cf8" />
                                <Cell fill="#f97316" />
                                <Cell fill="#fb923c" />
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>

        {/* MID SECTION: Demographics & Efficiency */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* 1. Censo e Inventario */}
            <div className="bg-white p-8 rounded-3xl shadow-premium border border-slate-100 lg:col-span-1">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-6">1. Censo por Etapa Biológica</h3>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie data={censoData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                                {censoData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                            </Pie>
                            <RechartsTooltip content={<CustomTooltip />} />
                            <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: '700', textTransform: 'uppercase' }} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                <div className="flex justify-between mt-6 p-5 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="text-center">
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Madres</p>
                        <p className="text-2xl font-bold text-slate-800">{data.censo.madres_activas}</p>
                    </div>
                    <div className="w-px bg-slate-200 h-10 self-center"></div>
                    <div className="text-center">
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Padrillos</p>
                        <p className="text-2xl font-bold text-slate-800">{data.censo.padrillos_activos}</p>
                    </div>
                </div>
            </div>

            {/* 2. Eficiencia Reproductiva */}
            <div className="bg-white p-8 rounded-3xl shadow-premium border border-slate-100 lg:col-span-2 flex flex-col">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-6">2. Eficiencia Reproductiva y Genética</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 flex-1">
                    {/* Madres */}
                    <div className="flex flex-col">
                        <div className="flex items-center gap-3 mb-5">
                            <div className="p-2 bg-pink-50 text-pink-600 rounded-xl"><MdPets size={20} /></div>
                            <h4 className="font-bold text-slate-800">Mejores Madres</h4>
                        </div>
                        <div className="space-y-3 max-h-[320px] overflow-y-auto scrollbar-hide pr-1">
                            {data.topCerdas?.length > 0 ? data.topCerdas.map((cerda, idx) => (
                                <div key={cerda.arete} className="flex justify-between items-center p-3 rounded-2xl bg-white border border-slate-100 hover:border-indigo-100 transition-colors shadow-sm">
                                    <div className="flex items-center gap-3">
                                        <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-bold ${idx === 0 ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-500'}`}>
                                            {idx + 1}
                                        </span>
                                        <div>
                                            <p className="text-xs font-bold text-slate-700">{cerda.nombre || cerda.arete}</p>
                                            <p className="text-[10px] font-medium text-slate-400 uppercase">{cerda.num_partos} Partos</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-bold text-indigo-600">{cerda.total_hijos_vivos}</p>
                                        <p className="text-[9px] font-bold text-slate-400 uppercase">Crías</p>
                                    </div>
                                </div>
                            )) : <p className="text-xs text-slate-400 italic">No hay registros disponibles.</p>}
                        </div>
                        <div className="mt-5 text-center p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100/50">
                            <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Promedio Granja</p>
                            <p className="text-xl font-bold text-indigo-600">{data.eficienciaMadres?.promedio_vivos_por_camada?.toFixed(1)} <span className="text-xs text-indigo-400 font-medium tracking-normal">lechones/parto</span></p>
                        </div>
                    </div>

                    {/* Padrillos */}
                    <div className="flex flex-col">
                        <div className="flex items-center gap-3 mb-5">
                            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl"><MdPets size={20} /></div>
                            <h4 className="font-bold text-slate-800">Eficiencia Padrillos</h4>
                        </div>
                        <div className="space-y-3 max-h-[320px] overflow-y-auto scrollbar-hide pr-1">
                            {data.eficienciaPadrillos?.length > 0 ? data.eficienciaPadrillos.map((p, idx) => (
                                <div key={p.arete} className="flex justify-between items-center p-3 rounded-2xl bg-white border border-slate-100 hover:border-indigo-100 transition-colors shadow-sm">
                                    <div>
                                        <p className="text-xs font-bold text-slate-700">{p.nombre || p.arete}</p>
                                        <p className="text-[10px] font-medium text-slate-400 uppercase">{p.servicios_con_exito} Exitosos</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-bold text-blue-600">{p.total_hijos}</p>
                                        <p className="text-[9px] font-bold text-slate-400 uppercase">Total Crías</p>
                                    </div>
                                </div>
                            )) : <p className="text-xs text-slate-400 italic">No hay registros de padrillos.</p>}
                        </div>
                    </div>
                </div>
            </div>

        </div>

        {/* BOTTOM SECTION: Expenses, Mortality, Sales, Debts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* 3. Gastos Operativos */}
            <div className="bg-white p-8 rounded-3xl shadow-premium border border-slate-100 flex flex-col">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-6">3. Gastos Operativos Estimados</h3>
                
                <div className="space-y-6 flex-1">
                    <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 relative overflow-hidden group hover:border-amber-200 transition-all duration-300">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-100/30 rounded-full -mr-10 -mt-10 group-hover:scale-150 transition-transform duration-700"></div>
                        <div className="relative z-10 flex justify-between items-center">
                            <div>
                                <div className="flex items-center gap-2 text-amber-600 mb-2">
                                    <MdRestaurant size={18} />
                                    <span className="text-[10px] font-bold uppercase tracking-widest">Consumo Estimado (Kilos)</span>
                                </div>
                                <h4 className="text-3xl font-bold text-slate-800">S/. {data.costosAlimentacion?.costo_estimado?.toFixed(2) || '0.00'}</h4>
                                <p className="text-xs font-semibold text-slate-400 mt-1">{data.costosAlimentacion?.total_kg?.toFixed(1) || '0'} Kg consumidos aproximadamente</p>
                            </div>
                        </div>
                    </div>

                    <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 relative overflow-hidden group hover:border-emerald-200 transition-all duration-300">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-100/30 rounded-full -mr-10 -mt-10 group-hover:scale-150 transition-transform duration-700"></div>
                        <div className="relative z-10 flex justify-between items-center">
                            <div>
                                <div className="flex items-center gap-2 text-emerald-600 mb-2">
                                    <MdLocalHospital size={18} />
                                    <span className="text-[10px] font-bold uppercase tracking-widest">Sanidad Médica</span>
                                </div>
                                <h4 className="text-3xl font-bold text-slate-800">S/. {data.costosSanidad?.costo_estimado?.toFixed(2) || '0.00'}</h4>
                                <p className="text-xs font-semibold text-slate-400 mt-1">{data.costosSanidad?.total_tratamientos || '0'} tratamientos aplicados</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* 4. Índices de Mortalidad */}
            <div className="bg-white p-8 rounded-3xl shadow-premium border border-slate-100">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">4. Causas de Mortalidad</h3>
                    <span className="bg-red-50 text-red-600 px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider">{data.totalMuertos} Bajas Totales</span>
                </div>
                
                <div className="space-y-4">
                    {data.mortalidad?.length > 0 ? (
                        <div className="h-48">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data.mortalidad} layout="vertical" margin={{ top: 0, right: 30, left: 20, bottom: 0 }}>
                                    <XAxis type="number" hide />
                                    <YAxis dataKey="causa_muerte" type="category" width={100} tick={{ fontSize: 10, fill: '#64748b', fontWeight: 700 }} axisLine={false} tickLine={false} />
                                    <RechartsTooltip content={<CustomTooltip />} cursor={{fill: '#f8fafc'}} />
                                    <Bar dataKey="cantidad" fill="#ef4444" radius={[0, 10, 10, 0]} barSize={20}>
                                        {data.mortalidad.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="py-16 text-center">
                            <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
                                <MdTrendingUp size={32} />
                            </div>
                            <p className="text-slate-400 font-bold italic text-sm">Excelente, no hay decesos registrados por enfermedad.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* 5. Rentabilidad Pela vs Entero */}
            <div className="bg-white p-8 rounded-3xl shadow-premium border border-slate-100">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-6">5. Rentabilidad Faenado vs Entero</h3>
                {data.rentabilidadPela?.total_pelas > 0 ? (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center text-sm">
                            <span className="font-semibold text-slate-500 uppercase tracking-widest text-[10px]">Ingreso Real por Partes (Pela)</span>
                            <span className="font-bold text-emerald-600">S/. {data.rentabilidadPela.ingreso_real_pelas?.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm border-b border-slate-100 pb-4">
                            <span className="font-semibold text-slate-500 uppercase tracking-widest text-[10px]">Estimado venta animal entero</span>
                            <span className="font-bold text-slate-700">S/. {data.rentabilidadPela.venta_entera_estimada?.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between items-center p-5 bg-indigo-50 rounded-2xl border border-indigo-100">
                            <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-indigo-600">Ganancia Extra por Pelar</span>
                            <span className={`font-bold text-2xl ${data.rentabilidadPela.ganancia_extra_por_pelar >= 0 ? 'text-indigo-700' : 'text-red-600'}`}>
                                {data.rentabilidadPela.ganancia_extra_por_pelar >= 0 ? '+' : ''} S/. {data.rentabilidadPela.ganancia_extra_por_pelar?.toFixed(2)}
                            </span>
                        </div>
                        <p className="text-[10px] text-slate-400 text-center font-medium">Métricas basadas en {data.rentabilidadPela.total_pelas} animales faenados localmente.</p>
                    </div>
                ) : (
                    <div className="py-16 text-center text-slate-400 font-bold italic text-sm bg-slate-50 rounded-3xl border border-slate-100 border-dashed">
                        Aún no se han faenado animales para balancear.
                    </div>
                )}
            </div>

            {/* 6. Deudores Activos */}
            <div className="bg-white p-8 rounded-3xl shadow-premium border border-slate-100 flex flex-col">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-6">6. Top Deudores por Faenado</h3>
                
                <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
                    {data.deudoresPela?.length > 0 ? data.deudoresPela.map((d, idx) => (
                        <div key={idx} className="flex justify-between items-center p-4 rounded-2xl bg-white border border-slate-100 hover:border-red-100 transition-all shadow-sm">
                            <div>
                                <p className="text-sm font-bold text-slate-700">{d.cliente_nombre}</p>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 flex items-center gap-1">
                                    <MdCalendarToday size={10} /> {new Date(d.ultima_compra).toLocaleDateString()}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-lg font-bold text-red-500">S/. {d.deuda_pendiente?.toFixed(2)}</p>
                                <p className="text-[9px] font-bold text-slate-400 uppercase mt-0.5">
                                    en {d.cantidad_compras_debiendo} ventas
                                </p>
                            </div>
                        </div>
                    )) : (
                         <div className="py-16 text-center text-slate-400 font-bold italic text-sm bg-slate-50 rounded-3xl border border-slate-100 border-dashed">
                             No hay deudas pendientes en el sistema.
                         </div>
                    )}
                </div>
            </div>

        </div>
      </div>
    </div>
  );
};

export default ReportesPage;
