import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Genera un PDF formal del historial sanitario para la empresa Ruest
 */
export const generarSanidadPdf = (data, stats = {}) => {
    const doc = new jsPDF('landscape');
    const pageWidth = doc.internal.pageSize.getWidth();
    const today = new Date().toLocaleDateString('es-PE', { 
        day: '2-digit', month: 'long', year: 'numeric'
    });

    // --- CONFIGURACIÓN DE ESTILOS ---
    const primaryColor = [5, 150, 105]; // Emerald-600
    const secondaryColor = [71, 85, 105]; // Slate-600

    // --- CABECERA ---
    doc.setFontSize(28);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("RUEST", pageWidth / 2, 20, { align: "center" });
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.text("SISTEMA DE GESTIÓN PORCINA - CONTROL DE SANIDAD E HIGIENE", pageWidth / 2, 27, { align: "center" });
    
    doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setLineWidth(0.5);
    doc.line(20, 31, pageWidth - 20, 31);

    // Título del Reporte
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 41, 59);
    doc.text("HISTORIAL CLÍNICO Y CONTROL SANITARIO", pageWidth / 2, 42, { align: "center" });
    
    doc.setFontSize(9);
    doc.setFont("helvetica", "italic");
    doc.text(`Fecha de emisión: ${today}`, pageWidth - 20, 48, { align: "right" });

    // --- RESUMEN DE ACTIVIDAD ---
    if (stats.total !== undefined) {
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.text("Resumen Operativo:", 20, 55);
        
        doc.setFontSize(9);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
        doc.text(`Total Intervenciones: ${stats.total} | Próximas Dosis: ${stats.upcoming || 0} | Aplicaciones este mes: ${stats.thisMonth || 0}`, 20, 61);
    }

    // --- TABLA DE REGISTROS ---
    autoTable(doc, {
        startY: 68,
        head: [['Animal', 'Cat.', 'Medicamento / Procedimiento', 'Fecha Aplic.', 'Diagnóstico / Motivo', 'Veterinario', 'Próx. Refuerzo']],
        body: data.map(r => [
            `#${r.animal_id} (${r.tipo_animal.toUpperCase()})`,
            r.medicamento_categoria.toUpperCase(),
            r.medicamento_nombre,
            new Date(r.fecha_aplicacion).toLocaleDateString(),
            r.diagnostico || r.motivo || 'N/A',
            r.veterinario || 'RESP. N/A',
            r.fecha_proxima_aplicacion ? new Date(r.fecha_proxima_aplicacion).toLocaleDateString() : '-'
        ]),
        theme: 'striped',
        headStyles: { 
            fillColor: primaryColor, 
            textColor: 255, 
            fontSize: 9,
            halign: 'center'
        },
        columnStyles: {
            0: { cellWidth: 35, fontStyle: 'bold' },
            1: { cellWidth: 25, halign: 'center' },
            4: { cellWidth: 'auto' },
            6: { cellWidth: 25, halign: 'center', textColor: [225, 29, 72], fontStyle: 'bold' }
        },
        styles: { 
            fontSize: 8, 
            cellPadding: 4,
            valign: 'middle'
        }
    });

    // Pie de página
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(`Página ${i} de ${pageCount} | RUEST - Garantía de Sanidad y Bienestar Animal`, pageWidth / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });
    }

    doc.save(`historial_sanitario_ruest_${new Date().toISOString().split('T')[0]}.pdf`);
};
