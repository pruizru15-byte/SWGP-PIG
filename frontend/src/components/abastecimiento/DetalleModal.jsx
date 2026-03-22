import React, { useState, useEffect } from 'react';
import { 
    MdClose, MdBusiness, MdShoppingCart, MdLocalTaxi, 
    MdPhone, MdEmail, MdLocationOn, MdHistory,
    MdReceipt, MdDescription, MdAttachMoney, MdCalendarToday
} from 'react-icons/md';
import { BiLoaderAlt } from 'react-icons/bi';
import compraService from '../../services/compraService';
import viaticoService from '../../services/viaticoService';

const DetalleModal = ({ isOpen, onClose, item, type }) => {
    const [loadingRelacionados, setLoadingRelacionados] = useState(false);
    const [relacionados, setRelacionados] = useState([]);

    useEffect(() => {
        if (isOpen && item) {
            fetchRelacionados();
        }
    }, [isOpen, item, type]);

    const fetchRelacionados = async () => {
        setLoadingRelacionados(true);
        try {
            let data = [];
            if (type === 'proveedores') {
                data = await compraService.getByProveedor(item.id);
            } else if (type === 'compras') {
                data = await viaticoService.getByCompra(item.id);
            }
            setRelacionados(data || []);
        } catch (error) {
            console.error("Error cargando datos relacionados:", error);
        } finally {
            setLoadingRelacionados(false);
        }
    };

    if (!isOpen || !item) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Overlay */}
            <div 
                className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            ></div>

            {/* Modal Container */}
            <div className="relative bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                
                {/* Header */}
                <div className="p-8 border-b border-slate-50 flex justify-between items-start">
                    <div className="flex gap-4 items-center">
                        <div className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl">
                            {type === 'proveedores' && <MdBusiness size={28} />}
                            {type === 'compras' && <MdShoppingCart size={28} />}
                            {type === 'viaticos' && <MdLocalTaxi size={28} />}
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">
                                {type === 'viaticos' ? item.tipo_gasto : (item.razon_social || item.descripcion || `ID: ${item.id}`)}
                            </h2>
                            <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mt-1">
                                Detalle de {type === 'proveedores' ? 'Proveedor' : type === 'compras' ? 'Compra' : 'Gasto/Viático'}
                            </p>
                        </div>
                    </div>
                    <button 
                        onClick={onClose}
                        className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-slate-600 transition-colors"
                    >
                        <MdClose size={24} />
                    </button>
                </div>

                {/* Content Area */}
                <div className="p-8 max-h-[70vh] overflow-y-auto scrollbar-hide">
                    
                    {/* INFO PRINCIPAL */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                        {type === 'proveedores' && (
                            <>
                                <InfoItem icon={<MdReceipt />} label="RUC" value={item.ruc || 'N/A'} />
                                <InfoItem icon={<MdPhone />} label="Teléfono" value={item.telefono || 'N/A'} />
                                <InfoItem icon={<MdEmail />} label="Email" value={item.email || 'N/A'} />
                                <InfoItem icon={<MdLocationOn />} label="Dirección" value={item.direccion || 'N/A'} className="md:col-span-2" />
                            </>
                        )}

                        {type === 'compras' && (
                            <>
                                <InfoItem icon={<MdBusiness />} label="Proveedor" value={item.proveedor_nombre} />
                                <InfoItem icon={<MdCalendarToday />} label="Fecha" value={item.fecha} />
                                <InfoItem icon={<MdAttachMoney />} label="Precio Unitario" value={`S/. ${item.precio_unitario?.toFixed(2)}`} />
                                <InfoItem icon={<MdAttachMoney />} label="Total" value={`S/. ${item.total?.toFixed(2)}`} className="text-indigo-600 font-bold" />
                                <InfoItem icon={<MdReceipt />} label="Nro Comprobante" value={item.nro_comprobante || 'Sin comprobante'} />
                                <InfoItem icon={<MdDescription />} label="Descripción" value={item.descripcion || 'Sin descripción'} className="md:col-span-2" />
                            </>
                        )}

                        {type === 'viaticos' && (
                            <>
                                <InfoItem icon={<MdAttachMoney />} label="Monto" value={`S/. ${item.monto?.toFixed(2)}`} className="text-indigo-600 font-bold" />
                                <InfoItem icon={<MdCalendarToday />} label="Fecha" value={item.fecha} />
                                <InfoItem icon={<MdReceipt />} label="Ref. Compra" value={item.compra_comprobante || 'Factura Directa'} />
                                <InfoItem icon={<MdDescription />} label="Descripción" value={item.descripcion || 'Sin descripción adicional'} className="md:col-span-2" />
                            </>
                        )}
                    </div>

                    {/* DATOS RELACIONADOS (TABLAS) */}
                    {(type === 'proveedores' || type === 'compras') && (
                        <div>
                            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest mb-4 flex items-center gap-2">
                                <MdHistory className="text-indigo-500" />
                                {type === 'proveedores' ? 'Últimas Compras' : 'Viáticos Asociados'}
                            </h3>

                            {loadingRelacionados ? (
                                <div className="flex justify-center py-6">
                                    <BiLoaderAlt className="animate-spin text-indigo-500 text-2xl" />
                                </div>
                            ) : relacionados.length > 0 ? (
                                <div className="bg-slate-50 rounded-2xl overflow-hidden border border-slate-100">
                                    <table className="w-full text-left text-xs">
                                        <thead className="bg-slate-100/50 text-slate-400 font-bold uppercase tracking-tighter">
                                            <tr>
                                                <th className="px-4 py-3">Fecha</th>
                                                <th className="px-4 py-3">{type === 'proveedores' ? 'Concepto' : 'Tipo Gasto'}</th>
                                                <th className="px-4 py-3 text-right">Monto</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {relacionados.map((rel, idx) => (
                                                <tr key={idx} className="hover:bg-white transition-colors">
                                                    <td className="px-4 py-3 font-medium text-slate-600">{rel.fecha}</td>
                                                    <td className="px-4 py-3 text-slate-800 font-bold capitalize">{rel.descripcion || rel.tipo_gasto}</td>
                                                    <td className="px-4 py-3 text-right font-black text-slate-900">S/. {(rel.total || rel.monto)?.toFixed(2)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="p-6 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                                    <p className="text-xs text-slate-400 font-medium">No se encontraron registros vinculados.</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer Action */}
                <div className="p-8 bg-slate-50/50 border-t border-slate-50 text-right">
                    <button 
                        onClick={onClose}
                        className="px-8 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-100 transition-all active:scale-95 shadow-sm"
                    >
                        Cerrar Ventana
                    </button>
                </div>
            </div>
        </div>
    );
};

const InfoItem = ({ icon, label, value, className = "" }) => (
    <div className={`p-4 bg-slate-50/50 rounded-2xl border border-slate-50 ${className}`}>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 mb-1.5">
            <span className="text-indigo-400">{icon}</span> {label}
        </p>
        <p className="text-sm font-bold text-slate-700 truncate">{value}</p>
    </div>
);

export default DetalleModal;
