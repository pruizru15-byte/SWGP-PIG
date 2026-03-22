import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Genera un PDF estratégico para los dueños con proyecciones de aporte mensual
 */
export const generarReporteDuenosPdf = (data) => {
    const doc = new jsPDF('landscape');
    const pageWidth = doc.internal.pageSize.getWidth();
    const today = new Date().toLocaleDateString('es-PE', { 
        day: '2-digit', month: 'long', year: 'numeric'
    });

    // --- CONFIGURACIÓN DE ESTILOS ---
    const primaryColor = [79, 70, 229]; // Indigo-600
    const secondaryColor = [71, 85, 105]; // Slate-600

    // --- CABECERA ---
    doc.setFontSize(28);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("RUEST", pageWidth / 2, 20, { align: "center" });
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.text("SISTEMA DE GESTIÓN PORCINA - REPORTE DE SOCIOS Y PROYECCIÓN MENSUAL", pageWidth / 2, 27, { align: "center" });
    
    doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setLineWidth(0.5);
    doc.line(20, 31, pageWidth - 20, 31);

    // Título del Reporte
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 41, 59);
    doc.text("PLANILLA DE APORTACIONES Y CENSO DE PROPIEDAD", pageWidth / 2, 42, { align: "center" });
    
    doc.setFontSize(9);
    doc.setFont("helvetica", "italic");
    doc.text(`Proyección calculada para el próximo mes (30 días). Fecha: ${today}`, pageWidth - 20, 48, { align: "right" });

    // --- TABLA DE DUEÑOS ---
    autoTable(doc, {
        startY: 55,
        head: [['Socio / Dueño', 'Doc. Identidad', 'Madres', 'Padr.', 'Cochin.', 'Tot. Animales', 'Consumo Mes (Kg)', 'Aporte Est. (S/.)']],
        body: data.map(d => [
            { content: d.nombre_completo, styles: { fontStyle: 'bold' } },
            d.numero_documento,
            d.count_madres,
            d.count_padrillos,
            d.count_cochinitos,
            d.total_animales,
            `${d.consumo_mensual_kg.toLocaleString()} Kg`,
            `S/. ${d.aporte_mensual_estimado.toLocaleString()}`
        ]),
        theme: 'striped',
        headStyles: { 
            fillColor: primaryColor, 
            textColor: 255, 
            fontSize: 9,
            halign: 'center'
        },
        columnStyles: {
            0: { cellWidth: 50 },
            2: { halign: 'center' },
            3: { halign: 'center' },
            4: { halign: 'center' },
            5: { halign: 'center', fontStyle: 'bold' },
            6: { halign: 'right' },
            7: { halign: 'right', fontStyle: 'bold', textColor: [5, 150, 105] } // Emerald cost
        },
        styles: { 
            fontSize: 8, 
            cellPadding: 4,
            valign: 'middle'
        }
    });

    // --- RESUMEN TOTAL ---
    const totalGlobalAporte = data.reduce((sum, d) => sum + d.aporte_mensual_estimado, 0);
    const totalGlobalAnimales = data.reduce((sum, d) => sum + d.total_animales, 0);

    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 41, 59);
    const finalY = doc.lastAutoTable.finalY + 15;
    
    doc.text(`Total Recaudación Proyectada: S/. ${totalGlobalAporte.toLocaleString()}`, pageWidth - 20, finalY, { align: 'right' });
    doc.text(`Población Total Bajo Gestión: ${totalGlobalAnimales} animales`, pageWidth - 20, finalY + 7, { align: 'right' });

    // Pie de página
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(`Página ${i} de ${pageCount} | RUEST - Transparencia y Gestión de Socios`, pageWidth / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });
    }

    doc.save(`reporte_socios_ruest_${new Date().toISOString().split('T')[0]}.pdf`);
};
