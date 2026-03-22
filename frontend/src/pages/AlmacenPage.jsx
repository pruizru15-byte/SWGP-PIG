import React, { useState, useEffect } from 'react';
import { 
    MdInventory, MdTrendingUp, MdCalendarToday, 
    MdInfo, MdHistory, MdRestaurant, MdOutlineWarning,
    MdCheckCircleOutline, MdFileDownload
} from 'react-icons/md';
import { BiLoaderAlt } from 'react-icons/bi';
import almacenService from '../services/almacenService';
import { generarAlmacenPdf } from '../utils/almacenPdfGenerator';
import toast from 'react-hot-toast';

const AlmacenPage = () => {
    const [loading, setLoading] = useState(true);
    const [resumen, setResumen] = useState(null);
    const [compras, setCompras] = useState([]);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [res, det] = await Promise.all([
                almacenService.getResumen(),
                almacenService.getComprasDetalle()
            ]);
            setResumen(res);
            setCompras(det);
        } catch (error) {
            console.error("Error cargando datos de almacén:", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex h-[80vh] items-center justify-center">
                <BiLoaderAlt className="animate-spin text-indigo-500 text-5xl" />
            </div>
        );
    }

    return (
        <div className="bg-[#F8FAFC] p-10 font-sans min-h-screen">
            <div className="max-w-7xl mx-auto">
                {/* Header Pro */}
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
                            Almacén de <span className="text-indigo-600">Alimentos</span>
                        </h1>
                        <p className="text-slate-500 font-medium mt-1">
                            Control de Stock y Proyección de Consumo
                        </p>
                    </div>
                    <button 
                        onClick={() => {
                            const waitToast = toast.loading('Calculando proyecciones estratégicas...');
                            setTimeout(() => {
                                generarAlmacenPdf(resumen, compras);
                                toast.success('Reporte Estratégico generado', { id: waitToast });
                            }, 1000);
                        }}
                        className="flex items-center px-6 py-3 bg-white text-indigo-600 border border-indigo-100 rounded-xl text-sm font-bold shadow-sm hover:shadow-md hover:bg-slate-50 transition-all active:scale-95 whitespace-nowrap gap-2"
                    >
                        <MdFileDownload size={20} /> Exportar Reporte Estratégico
                    </button>
                </div>

                {/* Dashboard Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                    <KPICard 
                        label="Stock Total Disponible"
                        value={`${resumen?.total_stock || 0} kg`}
                        icon={<MdInventory size={24} />}
                        sublabel="Total en Almacén"
                        color="indigo"
                    />

                    <KPICard 
                        label="Consumo Diario Estimado"
                        value={`${resumen?.consumo_diario || 0} kg`}
                        icon={<MdTrendingUp size={24} />}
                        sublabel={`Para ${resumen?.detalle_animales.madres + resumen?.detalle_animales.padrillos + resumen?.detalle_animales.cochinitos} animales`}
                        color="blue"
                    />

                    <KPICard 
                        label="Días de Stock Restante"
                        value={`${resumen?.dias_disponibles || 0} días`}
                        icon={<MdCalendarToday size={24} />}
                        sublabel={resumen?.dias_disponibles < 3 ? "¡REABASTECER URGENTE!" : "Suministro Seguro"}
                        color={resumen?.dias_disponibles < 3 ? "red" : "emerald"}
                        highlight={resumen?.dias_disponibles < 7}
                    />
                </div>

                {/* Historial Table */}
                <div className="bg-white rounded-3xl shadow-premium border border-slate-100 overflow-hidden">
                    <div className="p-8 border-b border-slate-50 flex justify-between items-center">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl shadow-sm border border-indigo-100/50">
                                <MdHistory size={24} />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-800 tracking-tight">Historial de Suministros</h2>
                                <p className="text-slate-500 font-medium text-sm">Proyección por cada compra realizada</p>
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-slate-50/50">
                                    <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-wider">Fecha</th>
                                    <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-wider">Alimento / Marca</th>
                                    <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Cantidad</th>
                                    <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Duración Estimada</th>
                                    <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-wider">Proveedor</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {compras.length > 0 ? compras.map((item) => (
                                    <tr key={item.id} className="hover:bg-slate-50/80 transition-all duration-300 group">
                                        <td className="px-8 py-5">
                                            <div className="flex flex-col">
                                                <span className="text-sm font-bold text-slate-700">{new Date(item.fecha).toLocaleDateString('es-ES')}</span>
                                                <span className="text-xs text-slate-400 font-medium">{item.nro_comprobante}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-indigo-100 group-hover:text-indigo-600 transition-all">
                                                    <MdRestaurant size={20} />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-slate-700 leading-none">{item.tipo_alimento}</p>
                                                    <p className="text-xs text-slate-400 font-medium mt-1">{item.marca_alimento}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5 text-center">
                                            <span className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg text-xs font-bold">
                                                {item.cantidad} KG
                                            </span>
                                        </td>
                                        <td className="px-8 py-5 text-center">
                                            <div className="flex flex-col items-center">
                                                <span className={`text-sm font-bold ${item.dias_duracion < 7 ? 'text-red-600' : 'text-emerald-600'}`}>
                                                    {item.dias_duracion} días
                                                </span>
                                                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Proyectado</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{item.proveedor}</span>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="5" className="px-8 py-20 text-center">
                                            <div className="flex flex-col items-center">
                                                <MdOutlineWarning size={48} className="text-slate-200 mb-4" />
                                                <p className="text-slate-400 font-medium italic">No hay registros de suministros de alimento</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

const KPICard = ({ label, value, icon, sublabel, color, highlight }) => {
    const colorStyles = {
        indigo: "bg-indigo-50 text-indigo-600 border-indigo-100",
        blue: "bg-blue-50 text-blue-600 border-blue-100",
        emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
        red: "bg-red-50 text-red-600 border-red-100 animate-pulse"
    };

    return (
        <div className={`p-6 bg-white rounded-3xl shadow-premium border border-slate-100 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 relative overflow-hidden group`}>
            {highlight && <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 blur-[40px] rounded-full -mr-10 -mt-10 group-hover:bg-red-500/10 transition-colors" />}
            
            <div className="flex items-center gap-4 mb-4">
                <div className={`p-3 rounded-2xl ${colorStyles[color]} border shadow-sm`}>
                    {icon}
                </div>
                <div>
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</h3>
                    <div className="text-2xl font-bold text-slate-800 tracking-tight">{value}</div>
                </div>
            </div>

            <div className="flex items-center gap-2 mt-2">
                {color === 'emerald' ? (
                    <MdCheckCircleOutline className="text-emerald-500" />
                ) : color === 'red' ? (
                    <MdOutlineWarning className="text-red-500" />
                ) : (
                    <MdInfo className="text-slate-300" />
                )}
                <span className={`text-xs font-semibold ${color === 'red' ? 'text-red-600' : 'text-slate-500'}`}>
                    {sublabel}
                </span>
            </div>
        </div>
    );
};

export default AlmacenPage;
