import React, { useState, useEffect } from 'react';
import { MdClose, MdFileDownload, MdFemale, MdPerson, MdCreditCard, MdPhone, MdEmail, MdLocationOn } from 'react-icons/md';
import { BiLoaderAlt } from 'react-icons/bi';
import api from '../../services/api';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import html2canvas from 'html2canvas';

const CerdaViewModal = ({ isOpen, onClose, cerda: initialCerda }) => {
    const [cerda, setCerda] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen && initialCerda) {
            fetchFullData();
        } else {
            setCerda(null);
        }
    }, [isOpen, initialCerda]);

    const fetchFullData = async () => {
        setLoading(true);
        try {
            const response = await api.get(`/cerdas/${initialCerda.id}`);
            setCerda(response.data);
        } catch (error) {
            console.error('Error fetching cerda details:', error);
            setCerda(initialCerda); // Fallback to basic data
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen || !initialCerda) return null;

    const exportToPDF = () => {
        if (!cerda) return;
        const doc = new jsPDF();
        doc.setFontSize(20);
        doc.text('Ficha Técnica de Madre', 20, 20);
        doc.setFontSize(12);
        doc.text(`Arete: ${cerda.arete}`, 20, 35);
        doc.text(`Nombre: ${cerda.nombre || 'N/A'}`, 20, 45);
        doc.text(`Raza: ${cerda.raza}`, 20, 55);
        doc.text(`Estado: ${cerda.estado}`, 20, 65);
        doc.text(`Fecha Nacimiento: ${cerda.fecha_nacimiento}`, 20, 75);
        
        if (cerda.duenos && cerda.duenos.length > 0) {
            doc.text('Dueños:', 20, 85);
            cerda.duenos.forEach((d, i) => {
                doc.text(`- ${d.nombre_completo} (${d.numero_documento})`, 30, 95 + (i * 10));
            });
        }
        
        doc.save(`Ficha_Cerda_${cerda.arete}.pdf`);
    };

    const exportToPNG = async () => {
        const element = document.getElementById('ficha-tecnica');
        const canvas = await html2canvas(element);
        const link = document.createElement('a');
        link.download = `Ficha_Cerda_${cerda.arete}.png`;
        link.href = canvas.toDataURL();
        link.click();
    };

    const currentCerda = cerda || initialCerda;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-xl transition-all duration-500">
            <div className="bg-white w-full max-w-5xl rounded-[4rem] shadow-premium overflow-hidden animate-in fade-in zoom-in duration-500 border border-white/20 flex flex-col md:flex-row h-auto max-h-[90vh]">
                {/* Left Side: Photo & Highlight */}
                <div className="w-full md:w-1/3 bg-gradient-to-br from-slate-50 to-pink-50/20 p-12 flex flex-col items-center justify-center relative border-r border-slate-100/50">
                    <MdFemale className="absolute top-10 left-10 text-8xl text-pink-200/20 -rotate-12 pointer-events-none" />
                    
                    <div className="relative group">
                        <div className="absolute -inset-4 bg-pink-100/50 rounded-[4rem] blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                        <div className="relative w-56 h-56 rounded-[3.5rem] bg-white shadow-premium border-8 border-white overflow-hidden mb-10 transition-transform hover:scale-105 duration-700">
                            {currentCerda.imagen_url ? (
                                <img src={`http://localhost:4000${currentCerda.imagen_url}`} alt={currentCerda.nombre} className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-pink-50/50 to-white">
                                    <MdFemale size={80} className="text-pink-200" />
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="text-center space-y-3 z-10">
                        <h3 className="text-4xl font-black text-slate-800 tracking-tight leading-none" style={{ fontFamily: 'Urbanist' }}>
                            {currentCerda.nombre || `Madre ${currentCerda.arete}`}
                        </h3>
                        <p className="inline-flex items-center gap-2 px-6 py-2.5 bg-pink-600 text-white rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] shadow-lg shadow-pink-200">
                            <span className="opacity-70">Arete</span> #{currentCerda.arete}
                        </p>
                    </div>

                    <div className="mt-12 w-full bg-white/80 backdrop-blur-md rounded-[2.5rem] p-8 border border-white shadow-premium relative overflow-hidden group">
                         <div className="absolute top-0 left-0 w-1 h-full bg-pink-500"></div>
                         <div className="flex justify-between items-end mb-5">
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Estatus Reproductivo</p>
                                <span className="text-xl font-black text-slate-800 leading-none">{currentCerda.estado || 'Activo'}</span>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-pink-50 flex items-center justify-center">
                                <span className="w-3 h-3 rounded-full bg-pink-500 animate-pulse"></span>
                            </div>
                         </div>
                         <p className="text-[9px] font-bold text-pink-400/80 uppercase tracking-widest italic">Registro de Ganadería SWGP</p>
                    </div>
                </div>

                {/* Right Side: Details */}
                <div id="ficha-tecnica" className="flex-1 p-14 flex flex-col overflow-hidden">
                    <div className="flex justify-between items-start mb-12">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <span className="w-8 h-[2px] bg-pink-500"></span>
                                <h4 className="text-[11px] font-black text-pink-400 uppercase tracking-[0.4em]">Ficha Técnica de la Madre</h4>
                            </div>
                            <p className="text-slate-400 text-base font-medium">Información genealógica y productiva</p>
                        </div>
                        <button 
                            onClick={onClose} 
                            className="group relative bg-slate-50 hover:bg-slate-900 p-4 rounded-[2rem] transition-all duration-500 text-slate-400 hover:text-white border border-slate-100 hover:border-slate-900 shadow-sm"
                        >
                            <MdClose size={24} className="transition-transform group-hover:rotate-90 duration-500" />
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto pr-4 custom-scrollbar">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
                            <DataBox label="Línea Genética" value={currentCerda.raza} />
                            <DataBox label="Fecha Nacimiento" value={currentCerda.fecha_nacimiento ? new Date(currentCerda.fecha_nacimiento).toLocaleDateString() : 'N/A'} />
                            <DataBox label="Peso Actual" value={currentCerda.peso_actual ? `${currentCerda.peso_actual} Kg` : 'No registrado'} />
                            <DataBox label="Origen / Procedencia" value={currentCerda.procedencia || 'No especificado'} />
                        </div>

                        <div className="space-y-8">
                            <div className="p-10 bg-slate-50/50 rounded-[3.5rem] border border-slate-100 relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-100/20 rounded-full -mr-24 -mt-24 blur-3xl"></div>
                                <h5 className="flex items-center gap-3 text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] mb-8">
                                    <MdPerson className="text-indigo-300" size={18} /> Vínculos de Propiedad
                                </h5>
                                
                                {loading ? (
                                    <div className="flex flex-col items-center justify-center py-10 opacity-30">
                                        <BiLoaderAlt className="animate-spin text-3xl mb-4" />
                                        <p className="text-[10px] font-black uppercase tracking-widest">Cargando propietarios...</p>
                                    </div>
                                ) : currentCerda.duenos && currentCerda.duenos.length > 0 ? (
                                    <div className="grid grid-cols-1 gap-4">
                                        {currentCerda.duenos.map((d) => (
                                            <div key={d.id} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center justify-between hover:shadow-md transition-all group">
                                                <div className="flex items-center gap-5">
                                                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-400 font-bold text-lg border border-indigo-100/50 group-hover:scale-110 transition-transform">
                                                        {d.nombre_completo.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-black text-slate-700 leading-tight">{d.nombre_completo}</p>
                                                        <div className="flex items-center gap-4 mt-1">
                                                            <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold">
                                                                <MdCreditCard size={12} className="text-slate-300" /> {d.numero_documento}
                                                            </div>
                                                            {d.telefono && (
                                                                <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold">
                                                                    <MdPhone size={12} className="text-slate-300" /> {d.telefono}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="hidden sm:block text-right pr-4">
                                                    <p className="text-[9px] font-black text-slate-200 uppercase tracking-widest mb-1">Participación</p>
                                                    <p className="text-[10px] font-bold text-indigo-400 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100/30">Copropietario</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="p-10 bg-white/50 rounded-[2.5rem] border border-dashed border-slate-200 text-center">
                                        <p className="text-[11px] text-slate-400 font-black uppercase tracking-widest leading-relaxed">
                                            Sin propietarios asignados<br/>
                                            <span className="text-[10px] lowercase italic font-medium opacity-60">propiedad general de la administración</span>
                                        </p>
                                    </div>
                                )}
                            </div>

                            {currentCerda.observaciones && (
                                <div className="p-10 bg-amber-50/30 rounded-[3.5rem] border border-amber-100/50">
                                    <h5 className="text-[11px] font-black text-amber-500/60 uppercase tracking-[0.3em] mb-4">Notas y Observaciones</h5>
                                    <p className="text-sm text-slate-600 font-medium leading-relaxed italic">"{currentCerda.observaciones}"</p>
                                </div>
                            )}
                        </div>
                    </div>
                    
                    <div className="mt-12 flex gap-4 pt-4 border-t border-slate-50">
                        <button onClick={exportToPDF} className="flex-1 py-5 bg-indigo-600 text-white rounded-[2rem] font-black text-xs flex items-center justify-center gap-3 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 active:scale-95 tracking-widest uppercase">
                            <MdFileDownload size={22} /> Generar PDF
                        </button>
                        <button onClick={exportToPNG} className="flex-1 py-5 bg-slate-800 text-white rounded-[2rem] font-black text-xs flex items-center justify-center gap-3 hover:bg-slate-900 transition-all shadow-xl shadow-slate-100 active:scale-95 tracking-widest uppercase">
                            <MdFileDownload size={22} /> Capturar PNG
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const DataBox = ({ label, value }) => (
    <div className="p-8 rounded-[2.5rem] bg-white border border-slate-100 shadow-sm transition-all duration-300 hover:shadow-premium group">
        <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.25em] mb-4 group-hover:text-pink-400 transition-colors uppercase">{label}</p>
        <p className="text-xl font-black text-slate-700 tracking-tight leading-none" style={{ fontFamily: 'Urbanist' }}>{value || 'No Registrado'}</p>
    </div>
);

export default CerdaViewModal;
