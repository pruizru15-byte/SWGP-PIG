import React, { useState, useEffect } from 'react';
import {
    MdBusiness, MdAdd, MdSearch, MdShoppingCart,
    MdLocalTaxi, MdFilterList, MdArrowForward, MdFilterListOff,
    MdFileDownload
} from 'react-icons/md';
import { BiLoaderAlt } from 'react-icons/bi';
import proveedorService from '../services/proveedorService';
import { generarAbastecimientoPdf } from '../utils/abastecimientoPdfGenerator';
import toast from 'react-hot-toast';
import compraService from '../services/compraService';
import viaticoService from '../services/viaticoService';
import DetalleModal from '../components/abastecimiento/DetalleModal';
import FormularioRegistroModal from '../components/abastecimiento/FormularioRegistroModal';

const ProveedoresPage = () => {
    const [activeTab, setActiveTab] = useState('proveedores');
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedItem, setSelectedItem] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);

    // Carga de datos según la pestaña activa
    const fetchData = async () => {
        setLoading(true);
        try {
            let result;
            if (activeTab === 'proveedores') result = await proveedorService.getAll();
            if (activeTab === 'compras') result = await compraService.getAll();
            if (activeTab === 'viaticos') result = await viaticoService.getAll();
            setData(result || []);
        } catch (error) {
            console.error("Error cargando datos:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleViewDetails = (item) => {
        setSelectedItem(item);
        setIsModalOpen(true);
    };

    const normalizeText = (text) => {
        return text ? text.toString().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") : "";
    };

    const getFilteredData = () => {
        if (!searchTerm) return data;
        const search = normalizeText(searchTerm);

        return data.filter(item => {
            if (activeTab === 'proveedores') {
                return normalizeText(item.razon_social).includes(search) ||
                    normalizeText(item.ruc).includes(search) ||
                    normalizeText(item.categoria).includes(search) ||
                    normalizeText(item.direccion).includes(search);
            }
            if (activeTab === 'compras') {
                return normalizeText(item.proveedor_nombre).includes(search) ||
                    normalizeText(item.nro_comprobante).includes(search) ||
                    normalizeText(item.descripcion).includes(search) ||
                    normalizeText(item.metodo_pago).includes(search);
            }
            if (activeTab === 'viaticos') {
                return normalizeText(item.tipo_gasto).includes(search) ||
                    normalizeText(item.descripcion).includes(search) ||
                    item.monto?.toString().includes(search);
            }
            return false;
        });
    };

    const filteredData = getFilteredData();

    useEffect(() => { fetchData(); }, [activeTab]);

    return (
        <div className="bg-[#F8FAFC] p-6 md:p-10 font-sans min-h-screen flex flex-col">
            <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col">

                {/* 1. Header Premium */}
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
                            <MdBusiness className="text-indigo-600" /> Abastecimiento
                        </h1>
                        <p className="text-slate-500 font-medium">Gestión integral de proveedores y gastos</p>
                    </div>
                    <div className="flex gap-3">
                        <button 
                            onClick={async () => {
                                const waitToast = toast.loading('Consolidando datos de abastecimiento...');
                                try {
                                    const [p, c, v] = await Promise.all([
                                        proveedorService.getAll(),
                                        compraService.getAll(),
                                        viaticoService.getAll()
                                    ]);
                                    generarAbastecimientoPdf({ proveedores: p, compras: c, viaticos: v }, 'general');
                                    toast.success('Reporte General generado', { id: waitToast });
                                } catch (e) {
                                    toast.error('Error al consolidar datos');
                                    toast.dismiss(waitToast);
                                }
                            }}
                            className="flex items-center gap-2 px-5 py-3 bg-white text-indigo-600 border border-indigo-100 rounded-xl text-sm font-bold shadow-sm hover:shadow-md hover:bg-slate-50 transition-all active:scale-95 whitespace-nowrap"
                        >
                            <MdFileDownload size={20} /> Reporte General
                        </button>
                        <button 
                            onClick={() => {
                                const waitToast = toast.loading(`Generando reporte de ${activeTab}...`);
                                setTimeout(() => {
                                    generarAbastecimientoPdf(filteredData, activeTab);
                                    toast.success(`Reporte de ${activeTab} generado`, { id: waitToast });
                                }, 800);
                            }}
                            className="flex items-center gap-2 px-5 py-3 bg-white text-slate-600 border border-slate-200 rounded-xl text-sm font-bold shadow-sm hover:shadow-md hover:bg-slate-50 transition-all active:scale-95 whitespace-nowrap"
                        >
                            <MdFileDownload size={20} /> Exportar {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
                        </button>
                        <button 
                            onClick={() => setIsFormModalOpen(true)}
                            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95"
                        >
                            <MdAdd className="text-xl" /> Nuevo Registro
                        </button>
                    </div>
                </div>

                {/* 2. Navegación por Tabs (Diseño Limpio) */}
                <div className="flex gap-2 mb-6 p-1 bg-slate-100 w-fit rounded-2xl">
                    {[
                        { id: 'proveedores', label: 'Proveedores', icon: <MdBusiness /> },
                        { id: 'compras', label: 'Compras', icon: <MdShoppingCart /> },
                        { id: 'viaticos', label: 'Viáticos', icon: <MdLocalTaxi /> }
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === tab.id
                                ? 'bg-white text-indigo-600 shadow-sm'
                                : 'text-slate-500 hover:text-slate-700'
                                }`}
                        >
                            {tab.icon} {tab.label}
                        </button>
                    ))}
                </div>

                {/* 3. Buscador */}
                <div className="relative group mb-6">
                    <MdSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-2xl group-focus-within:text-indigo-600 transition-colors" />
                    <input
                        type="text"
                        placeholder={`Buscar en ${activeTab}... (razón social, ruc, comprobante...)`}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-medium focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all shadow-sm"
                    />
                </div>

                {/* 4. Contenedor Principal con Scroll Interno Invisible */}
                <div className="flex-1 bg-white rounded-3xl border border-slate-100 shadow-premium overflow-hidden flex flex-col">

                    {/* Área de scroll con altura máxima y scrollbar oculto */}
                    <div className="p-6 overflow-y-auto max-h-[500px] scrollbar-hide">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-20">
                                <BiLoaderAlt className="animate-spin text-indigo-500 text-5xl mb-4" />
                                <p className="text-slate-400 font-medium italic">Sincronizando datos...</p>
                            </div>
                        ) : filteredData.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {filteredData.map((item, idx) => (
                                    <div
                                        key={idx}
                                        className="p-6 rounded-3xl border border-slate-50 bg-slate-50/30 hover:bg-white hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group"
                                    >
                                        {/* Contenido de la tarjeta (igual al anterior) */}
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="p-3 bg-white rounded-2xl shadow-sm group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                                {activeTab === 'proveedores' && <MdBusiness className="text-2xl" />}
                                                {activeTab === 'compras' && <MdShoppingCart className="text-2xl" />}
                                                {activeTab === 'viaticos' && <MdLocalTaxi className="text-2xl" />}
                                            </div>
                                            <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-lg text-[10px] font-bold uppercase">
                                                Activo
                                            </span>
                                        </div>
                                        <h3 className="font-bold text-slate-800 text-lg mb-1 truncate">
                                            {activeTab === 'viaticos' ? item.tipo_gasto : (item.razon_social || item.descripcion || `Registro #${item.id}`)}
                                        </h3>
                                        <div className="flex items-center justify-between mb-4">
                                            <p className="text-slate-500 text-xs font-medium italic">
                                                {activeTab === 'proveedores' ? `RUC: ${item.ruc}` : `Fecha: ${item.fecha}`}
                                            </p>
                                            {activeTab === 'viaticos' && (
                                                <span className="text-indigo-600 font-bold text-sm">
                                                    S/. {item.monto?.toFixed(2)}
                                                </span>
                                            )}
                                        </div>
                                        {activeTab === 'viaticos' && item.compra_comprobante && (
                                            <div className="mb-4 p-2 bg-indigo-50 border border-indigo-100 rounded-xl">
                                                <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">Ref. Factura</p>
                                                <p className="text-xs text-indigo-600 font-medium truncate">{item.compra_comprobante}</p>
                                            </div>
                                        )}
                                        <button 
                                            onClick={() => handleViewDetails(item)}
                                            className="w-full py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl text-xs font-bold flex items-center justify-center gap-2 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all active:scale-95"
                                        >
                                            Ver detalles <MdArrowForward />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-20 text-center">
                                <div className="p-6 bg-slate-50 text-slate-300 rounded-full mb-4">
                                    <MdFilterListOff size={48} />
                                </div>
                                <h3 className="text-lg font-bold text-slate-700 mb-1">No hay coincidencias</h3>
                                <p className="text-slate-400 text-sm max-w-xs mx-auto">
                                    No encontramos resultados para "<span className="text-indigo-600 font-bold">{searchTerm}</span>" en esta categoría.
                                </p>
                                <button 
                                    onClick={() => setSearchTerm('')}
                                    className="mt-6 text-indigo-600 font-bold text-xs uppercase tracking-widest hover:text-indigo-700 transition-colors"
                                >
                                    Limpiar búsqueda
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Footer de la tabla/lista para indicar más contenido */}
                    {!loading && filteredData.length > 0 && (
                        <div className="px-6 py-3 bg-slate-50/50 border-t border-slate-100 text-center">
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                                Desliza para ver más registros
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* MODAL DE DETALLES */}
            <DetalleModal 
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setSelectedItem(null);
                }}
                item={selectedItem}
                type={activeTab}
            />
            {/* MODAL DE FORMULARIO DE REGISTRO */}
            <FormularioRegistroModal 
                isOpen={isFormModalOpen}
                onClose={() => setIsFormModalOpen(false)}
                activeTab={activeTab}
                onRefresh={fetchData}
            />
        </div>
    );
};

export default ProveedoresPage;