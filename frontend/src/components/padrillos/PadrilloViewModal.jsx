import React, { useState, useEffect } from 'react';
import { MdClose, MdMale, MdCalendarToday, MdScale, MdAnalytics, MdHistory, MdGroup, MdPerson, MdCreditCard, MdPhone, MdFileDownload } from 'react-icons/md';
import { BiLoaderAlt } from 'react-icons/bi';
import api from '../../services/api';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

const PadrilloViewModal = ({ isOpen, onClose, padrillo: initialPadrillo }) => {
    const [padrillo, setPadrillo] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen && initialPadrillo) {
            fetchFullData();
        } else {
            setPadrillo(null);
        }
    }, [isOpen, initialPadrillo]);

    const fetchFullData = async () => {
        setLoading(true);
        try {
            const response = await api.get(`/padrillos/${initialPadrillo.id}`);
            setPadrillo(response.data);
        } catch (error) {
            console.error('Error fetching padrillo details:', error);
            setPadrillo(initialPadrillo); // Fallback to basic data
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen || !initialPadrillo) return null;

    const formattedDate = (date) => {
        if (!date) return 'N/D';
        return new Date(date).toLocaleDateString('es-ES', {
            day: '2-digit',
            month: 'long',
            year: 'numeric'
        });
    };

    const exportToPDF = () => {
        if (!currentPadrillo) return;
        const doc = new jsPDF();
        doc.setFontSize(22);
        doc.setTextColor(30, 41, 59);
        doc.text('FICHA TÉCNICA DEL REPRODUCTOR', 20, 25);
        
        doc.setDrawColor(79, 70, 229);
        doc.setLineWidth(1);
        doc.line(20, 28, 60, 28);

        doc.setFontSize(14);
        doc.setFont(undefined, 'bold');
        doc.text('Información General', 20, 45);
        
        doc.setFontSize(11);
        doc.setFont(undefined, 'normal');
        doc.text(`Arete: ${currentPadrillo.arete}`, 25, 55);
        doc.text(`Nombre: ${currentPadrillo.nombre || 'N/A'}`, 25, 62);
        doc.text(`Raza: ${currentPadrillo.raza || 'N/D'}`, 25, 69);
        doc.text(`Fecha Nacimiento: ${formattedDate(currentPadrillo.fecha_nacimiento)}`, 25, 76);
        doc.text(`Peso Actual: ${currentPadrillo.peso_actual || 0} Kg`, 25, 83);
        doc.text(`Tasa Fertilidad: ${currentPadrillo.tasa_fertilidad || 0}%`, 25, 90);
        doc.text(`Procedencia: ${currentPadrillo.procedencia || 'N/D'}`, 25, 97);

        if (currentPadrillo.duenos && currentPadrillo.duenos.length > 0) {
            doc.setFontSize(14);
            doc.setFont(undefined, 'bold');
            doc.text('Propietarios y Socios', 20, 115);
            
            const tableData = currentPadrillo.duenos.map(d => [
                d.nombre_completo,
                d.numero_documento,
                d.telefono || 'N/A'
            ]);

            doc.autoTable({
                startY: 120,
                head: [['Nombre', 'Documento', 'Teléfono']],
                body: tableData,
                theme: 'grid',
                headStyles: { fillStyle: [79, 70, 229] }
            });
        }

        if (currentPadrillo.observaciones) {
            const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 15 : 115;
            doc.setFontSize(14);
            doc.setFont(undefined, 'bold');
            doc.text('Notas de Cría', 20, finalY);
            doc.setFontSize(10);
            doc.setFont(undefined, 'italic');
            doc.text(currentPadrillo.observaciones, 25, finalY + 10, { maxWidth: 160 });
        }

        doc.save(`Ficha_Padrillo_${currentPadrillo.arete}.pdf`);
    };

    const currentPadrillo = padrillo || initialPadrillo;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-xl transition-all duration-500">
            <div className="bg-white w-full max-w-5xl rounded-[4rem] shadow-premium overflow-hidden animate-in fade-in zoom-in duration-500 border border-white/20 flex flex-col md:flex-row h-auto max-h-[90vh]">
                {/* Left Side: Photo & Highlight */}
                <div className="w-full md:w-1/3 bg-gradient-to-br from-slate-50 to-indigo-50/30 p-12 flex flex-col items-center justify-center relative border-r border-slate-100/50">
                    <MdMale className="absolute top-10 left-10 text-8xl text-indigo-200/20 -rotate-12 pointer-events-none" />
                    
                    <div className="absolute top-10 right-10 flex gap-4">
                        <button 
                            onClick={exportToPDF}
                            className="bg-white/80 hover:bg-white p-4 rounded-2xl shadow-premium border border-white text-indigo-500 transition-all hover:scale-110 active:scale-95 group"
                            title="Exportar PDF"
                        >
                            <MdFileDownload size={22} className="group-hover:translate-y-0.5 transition-transform" />
                        </button>
                    </div>
                    <div className="relative group">
                        <div className="absolute -inset-4 bg-indigo-100/50 rounded-[4rem] blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                        <div className="relative w-56 h-56 rounded-[3.5rem] bg-white shadow-premium border-8 border-white overflow-hidden mb-10 transition-transform hover:scale-105 duration-700">
                            {currentPadrillo.imagen_url ? (
                                <img src={`http://localhost:4000${currentPadrillo.imagen_url}`} alt={currentPadrillo.nombre} className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-indigo-50/50 to-white">
                                    <MdMale size={80} className="text-indigo-200" />
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="text-center space-y-3 z-10">
                        <h3 className="text-4xl font-black text-slate-800 tracking-tight leading-none" style={{ fontFamily: 'Urbanist' }}>
                            {currentPadrillo.nombre || 'Sin Nombre'}
                        </h3>
                        <p className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] shadow-lg shadow-indigo-200">
                            <span className="opacity-70">Arete</span> #{currentPadrillo.arete}
                        </p>
                    </div>

                    <div className="mt-12 w-full bg-white/80 backdrop-blur-md rounded-[2.5rem] p-8 border border-white shadow-premium relative overflow-hidden group">
                         <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500"></div>
                         <div className="flex justify-between items-end mb-5">
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Tasa Fertilidad</p>
                                <span className="text-3xl font-black text-slate-800 leading-none">{currentPadrillo.tasa_fertilidad || '0.0'}<small className="text-sm text-indigo-400 ml-1">%</small></span>
                            </div>
                            <MdAnalytics className="text-indigo-100 text-4xl mb-1" />
                         </div>
                         <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                            <div className="bg-indigo-500 h-full rounded-full transition-all duration-1000 ease-out" style={{ width: `${currentPadrillo.tasa_fertilidad || 0}%` }}></div>
                         </div>
                    </div>
                </div>

                {/* Right Side: Details */}
                <div className="flex-1 p-14 flex flex-col overflow-hidden">
                    <div className="flex justify-between items-start mb-12">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <span className="w-8 h-[2px] bg-indigo-500"></span>
                                <h4 className="text-[11px] font-black text-indigo-400 uppercase tracking-[0.4em]">Ficha del Reproductor</h4>
                            </div>
                            <p className="text-slate-400 text-base font-medium">Historial genético y métricas de rendimiento</p>
                        </div>
                        <button 
                            onClick={onClose} 
                            className="group relative bg-slate-50 hover:bg-slate-900 p-4 rounded-[2rem] transition-all duration-500 text-slate-400 hover:text-white border border-slate-100 hover:border-slate-900 shadow-sm"
                        >
                            <MdClose size={24} className="transition-transform group-hover:rotate-90 duration-500" />
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto pr-4 custom-scrollbar">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-14">
                            <div className="grid grid-cols-1 gap-8">
                                <DetailItem icon={<MdCalendarToday />} label="Fecha Nacimiento" value={formattedDate(currentPadrillo.fecha_nacimiento)} />
                                <DetailItem icon={<MdAnalytics />} label="Raza Genética" value={currentPadrillo.raza} />
                            </div>
                            <div className="grid grid-cols-1 gap-8">
                                <DetailItem icon={<MdScale />} label="Peso Actual" value={`${currentPadrillo.peso_actual || '0.0'} Kg`} />
                                <DetailItem icon={<MdHistory />} label="Última Monta" value={formattedDate(currentPadrillo.fecha_ultima_monta)} />
                            </div>
                        </div>

                        <div className="space-y-12 mb-10">
                            <div className="p-10 bg-slate-50/50 rounded-[3.5rem] border border-slate-100 relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-100/20 rounded-full -mr-24 -mt-24 blur-3xl"></div>
                                <h5 className="flex items-center gap-3 text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] mb-8">
                                    <MdPerson className="text-indigo-300" size={18} /> Propietarios Registrados
                                </h5>
                                
                                {loading ? (
                                    <div className="flex flex-col items-center justify-center py-10 opacity-30">
                                        <BiLoaderAlt className="animate-spin text-3xl mb-4" />
                                        <p className="text-[10px] font-black uppercase tracking-widest">Cargando propietarios...</p>
                                    </div>
                                ) : currentPadrillo.duenos && currentPadrillo.duenos.length > 0 ? (
                                    <div className="grid grid-cols-1 gap-4">
                                        {currentPadrillo.duenos.map((d) => (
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
                                                    <p className="text-[10px] font-bold text-indigo-400 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100/30">Socio Ganadero</p>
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

                            <div className="grid md:grid-cols-2 gap-10">
                                <div>
                                    <h5 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
                                        Procedencia
                                    </h5>
                                    <p className="text-sm font-black text-slate-700 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                                        {currentPadrillo.procedencia || 'No especificada'}
                                    </p>
                                </div>
                                
                                {currentPadrillo.observaciones && (
                                    <div>
                                        <h5 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                                            Notas de Cría
                                        </h5>
                                        <div className="text-sm text-slate-500 leading-relaxed bg-amber-50/30 p-6 rounded-3xl border border-amber-50 italic">
                                            "{currentPadrillo.observaciones}"
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const DetailItem = ({ icon, label, value }) => (
    <div className="flex gap-6 group">
        <div className="w-14 h-14 rounded-3xl bg-indigo-50/50 flex items-center justify-center shrink-0 border border-indigo-100 transition-all duration-300 group-hover:bg-indigo-600 group-hover:text-white text-indigo-400 group-hover:shadow-lg group-hover:shadow-indigo-200">
            {React.cloneElement(icon, { size: 24 })}
        </div>
        <div className="flex flex-col justify-center">
            <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mb-1">{label}</p>
            <p className="text-lg font-black text-slate-700 tracking-tight leading-none" style={{ fontFamily: 'Urbanist' }}>{value || 'No Definido'}</p>
        </div>
    </div>
);

export default PadrilloViewModal;
