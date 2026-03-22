import React, { useState, useEffect } from 'react';
import { 
    MdClose, MdBusiness, MdShoppingCart, MdLocalTaxi, 
    MdSave, MdOutlineCategory, MdNumbers, MdPhone,
    MdEmail, MdLocationOn, MdCalendarToday, MdDescription,
    MdAttachMoney, MdPayment, MdReceipt
} from 'react-icons/md';
import { BiLoaderAlt } from 'react-icons/bi';
import Swal from 'sweetalert2';
import proveedorService from '../../services/proveedorService';
import compraService from '../../services/compraService';
import viaticoService from '../../services/viaticoService';
import alimentoService from '../../services/alimentoService';

const inputClasses = "w-full bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3 text-sm font-bold text-slate-700 outline-none transition-all focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-300 focus:bg-white";

const FormularioRegistroModal = ({ isOpen, onClose, activeTab, onRefresh }) => {
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    
    // Listas para selectores
    const [proveedores, setProveedores] = useState([]);
    const [alimentos, setAlimentos] = useState([]);
    const [compras, setCompras] = useState([]);

    // Estado del formulario unificado
    const [formData, setFormData] = useState({
        // Proveedor
        razon_social: '', ruc: '', telefono: '', email: '', direccion: '', categoria: '',
        // Compra
        proveedor_id: '', fecha: new Date().toISOString().split('T')[0],
        tipo_alimento_id: '', descripcion: '', cantidad: '', precio_unitario: '',
        total: 0, metodo_pago: 'efectivo', nro_comprobante: '', observaciones: '',
        // Viático
        compra_id: '', tipo_gasto: '', monto: ''
    });

    useEffect(() => {
        if (isOpen) {
            resetForm();
            loadSelectorsData();
        }
    }, [isOpen, activeTab]);

    // Cálculo automático de total para compras
    useEffect(() => {
        if (activeTab === 'compras') {
            const cant = parseFloat(formData.cantidad) || 0;
            const prec = parseFloat(formData.precio_unitario) || 0;
            setFormData(prev => ({ ...prev, total: (cant * prec).toFixed(2) }));
        }
    }, [formData.cantidad, formData.precio_unitario]);

    const resetForm = () => {
        setFormData({
            razon_social: '', ruc: '', telefono: '', email: '', direccion: '', categoria: '',
            proveedor_id: '', fecha: new Date().toISOString().split('T')[0],
            tipo_alimento_id: '', descripcion: '', cantidad: '', precio_unitario: '',
            total: 0, metodo_pago: 'efectivo', nro_comprobante: '', observaciones: '',
            compra_id: '', tipo_gasto: '', monto: ''
        });
    };

    const loadSelectorsData = async () => {
        setLoading(true);
        try {
            if (activeTab === 'compras') {
                const [provs, alims] = await Promise.all([
                    proveedorService.getAll(),
                    alimentoService.getAlimentos()
                ]);
                setProveedores(provs || []);
                setAlimentos(alims || []);
            } else if (activeTab === 'viaticos') {
                const comps = await compraService.getAll();
                setCompras(comps || []);
            }
        } catch (error) {
            console.error("Error cargando selectores:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            let response;
            if (activeTab === 'proveedores') {
                response = await proveedorService.create(formData);
            } else if (activeTab === 'compras') {
                response = await compraService.create(formData);
            } else if (activeTab === 'viaticos') {
                response = await viaticoService.create(formData);
            }

            Swal.fire({
                icon: 'success',
                title: '¡Éxito!',
                text: 'Registro guardado correctamente',
                timer: 2000,
                showConfirmButton: false,
                customClass: { popup: 'rounded-3xl' }
            });

            onRefresh();
            onClose();
        } catch (error) {
            console.error("Error al guardar:", error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Hubo un problema al procesar la solicitud',
                customClass: { popup: 'rounded-3xl' }
            });
        } finally {
            setSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose}></div>
            
            <div className="relative bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                
                {/* Header */}
                <div className="p-8 border-b border-slate-50 flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-black text-slate-800 tracking-tight" style={{ fontFamily: 'Urbanist' }}>
                            Nuevo <span className="text-indigo-600 capitalize">{activeTab.slice(0, -1)}</span>
                        </h2>
                        <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em] mt-1">Completa los campos obligatorios</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 transition-colors">
                        <MdClose size={24} />
                    </button>
                </div>

                {/* Form Body */}
                <form onSubmit={handleSubmit} className="p-8 max-h-[70vh] overflow-y-auto scrollbar-hide">
                    
                    {loading ? (
                        <div className="py-20 flex flex-col items-center">
                            <BiLoaderAlt className="animate-spin text-indigo-500 text-4xl mb-4" />
                            <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Sincronizando catálogos...</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            
                            {/* FORM PROVEEDORES */}
                            {activeTab === 'proveedores' && (
                                <>
                                    <FormGroup label="Razón Social" icon={<MdBusiness />}>
                                        <input required name="razon_social" value={formData.razon_social} onChange={handleChange} className={inputClasses} placeholder="Ej: Agropecuaria SAC" />
                                    </FormGroup>
                                    <FormGroup label="RUC" icon={<MdNumbers />}>
                                        <input required name="ruc" value={formData.ruc} onChange={handleChange} className={inputClasses} placeholder="20123456789" />
                                    </FormGroup>
                                    <FormGroup label="Teléfono" icon={<MdPhone />}>
                                        <input name="telefono" value={formData.telefono} onChange={handleChange} className={inputClasses} placeholder="987 654 321" />
                                    </FormGroup>
                                    <FormGroup label="Categoría" icon={<MdOutlineCategory />}>
                                        <select name="categoria" value={formData.categoria} onChange={handleChange} className={inputClasses}>
                                            <option value="">Seleccione...</option>
                                            <option value="Alimento">Alimento</option>
                                            <option value="Medicinas">Medicinas</option>
                                            <option value="Servicios">Servicios</option>
                                            <option value="Otros">Otros</option>
                                        </select>
                                    </FormGroup>
                                    <FormGroup label="Email" icon={<MdEmail />}>
                                        <input type="email" name="email" value={formData.email} onChange={handleChange} className={inputClasses} placeholder="proveedor@empresa.com" />
                                    </FormGroup>
                                    <FormGroup label="Dirección" icon={<MdLocationOn />} className="md:col-span-2">
                                        <input name="direccion" value={formData.direccion} onChange={handleChange} className={inputClasses} placeholder="Av. Los Laureles 123..." />
                                    </FormGroup>
                                </>
                            )}

                            {/* FORM COMPRAS */}
                            {activeTab === 'compras' && (
                                <>
                                    <FormGroup label="Proveedor" icon={<MdBusiness />}>
                                        <select required name="proveedor_id" value={formData.proveedor_id} onChange={handleChange} className={inputClasses}>
                                            <option value="">Seleccione...</option>
                                            {proveedores.map(p => <option key={p.id} value={p.id}>{p.razon_social}</option>)}
                                        </select>
                                    </FormGroup>
                                    <FormGroup label="Fecha de Compra" icon={<MdCalendarToday />}>
                                        <input required type="date" name="fecha" value={formData.fecha} onChange={handleChange} className={inputClasses} />
                                    </FormGroup>
                                    <FormGroup label="Tipo Alimento (Opcional)" icon={<MdOutlineCategory />}>
                                        <select name="tipo_alimento_id" value={formData.tipo_alimento_id} onChange={handleChange} className={inputClasses}>
                                            <option value="">Ninguno / Mezcla propia</option>
                                            {alimentos.map(a => <option key={a.id} value={a.id}>{a.nombre} ({a.marca})</option>)}
                                        </select>
                                    </FormGroup>
                                    <FormGroup label="Nro Comprobante" icon={<MdReceipt />}>
                                        <input name="nro_comprobante" value={formData.nro_comprobante} onChange={handleChange} className={inputClasses} placeholder="F001-000123" />
                                    </FormGroup>
                                    <FormGroup label="Cantidad (kg/unid)" icon={<MdShoppingCart />}>
                                        <input required type="number" step="0.01" name="cantidad" value={formData.cantidad} onChange={handleChange} className={inputClasses} placeholder="0.00" />
                                    </FormGroup>
                                    <FormGroup label="Precio Unitario" icon={<MdAttachMoney />}>
                                        <input required type="number" step="0.01" name="precio_unitario" value={formData.precio_unitario} onChange={handleChange} className={inputClasses} placeholder="0.00" />
                                    </FormGroup>
                                    <FormGroup label="Método de Pago" icon={<MdPayment />}>
                                        <select name="metodo_pago" value={formData.metodo_pago} onChange={handleChange} className={inputClasses}>
                                            <option value="efectivo">Efectivo</option>
                                            <option value="transferencia">Transferencia</option>
                                            <option value="tarjeta">Tarjeta</option>
                                            <option value="credito">Crédito</option>
                                        </select>
                                    </FormGroup>
                                    <FormGroup label="TOTAL CALCULADO" icon={<MdAttachMoney />} className="bg-indigo-50/50">
                                        <input disabled value={`S/. ${formData.total}`} className={`${inputClasses} !bg-transparent font-black text-indigo-600 border-none`} />
                                    </FormGroup>
                                </>
                            )}

                            {/* FORM VIATICOS */}
                            {activeTab === 'viaticos' && (
                                <>
                                    <FormGroup label="Compra Vinculada" icon={<MdShoppingCart />}>
                                        <select name="compra_id" value={formData.compra_id} onChange={handleChange} className={inputClasses}>
                                            <option value="">Gasto Independiente (Sin factura)</option>
                                            {compras.map(c => <option key={c.id} value={c.id}>{c.fecha} - {c.proveedor_nombre} ({c.nro_comprobante})</option>)}
                                        </select>
                                    </FormGroup>
                                    <FormGroup label="Tipo de Gasto" icon={<MdLocalTaxi />}>
                                        <input required name="tipo_gasto" value={formData.tipo_gasto} onChange={handleChange} className={inputClasses} placeholder="Ej: Taxi, Peaje, Almuerzo" />
                                    </FormGroup>
                                    <FormGroup label="Monto del Gasto" icon={<MdAttachMoney />}>
                                        <input required type="number" step="0.01" name="monto" value={formData.monto} onChange={handleChange} className={inputClasses} placeholder="0.00" />
                                    </FormGroup>
                                    <FormGroup label="Fecha del Gasto" icon={<MdCalendarToday />}>
                                        <input required type="date" name="fecha" value={formData.fecha} onChange={handleChange} className={inputClasses} />
                                    </FormGroup>
                                    <FormGroup label="Descripción" icon={<MdDescription />} className="md:col-span-2">
                                        <textarea name="descripcion" value={formData.descripcion} onChange={handleChange} className={`${inputClasses} min-h-[80px] pt-3`} placeholder="Detalles adicionales sobre el gasto..."></textarea>
                                    </FormGroup>
                                </>
                            )}
                        </div>
                    )}

                    {/* Footer Buttons */}
                    <div className="mt-10 flex gap-4">
                        <button type="button" onClick={onClose} className="flex-1 py-4 bg-slate-50 text-slate-500 rounded-2xl font-bold uppercase tracking-widest text-[11px] hover:bg-slate-100 transition-all active:scale-95">
                            Cancelar
                        </button>
                        <button disabled={submitting} type="submit" className="flex-[2] py-4 bg-indigo-600 text-white rounded-2xl font-bold uppercase tracking-widest text-[11px] shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50">
                            {submitting ? <BiLoaderAlt className="animate-spin text-xl" /> : <><MdSave /> Guardar Registro</>}
                        </button>
                    </div>
                </form>
            </div>

        </div>
    );
};

const FormGroup = ({ label, icon, children, className = "" }) => (
    <div className={`p-4 rounded-3xl border border-slate-50 ${className}`}>
        <label className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1 mb-2 flex items-center gap-2">
            <span className="text-indigo-400 opacity-60">{icon}</span> {label}
        </label>
        {children}
    </div>
);

export default FormularioRegistroModal;
