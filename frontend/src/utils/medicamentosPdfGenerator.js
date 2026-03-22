import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Genera un PDF formal del catálogo de medicamentos para la empresa Ruest
 */
export const generarMedicamentosPdf = (data) => {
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
    doc.text("SISTEMA DE GESTIÓN PORCINA - CATÁLOGO DE INSUMOS SANITARIOS", pageWidth / 2, 27, { align: "center" });
    
    doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setLineWidth(0.5);
    doc.line(20, 31, pageWidth - 20, 31);

    // Título del Reporte
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 41, 59);
    doc.text("VADEMÉCUM Y LISTADO DE MEDICAMENTOS", pageWidth / 2, 42, { align: "center" });
    
    doc.setFontSize(9);
    doc.setFont("helvetica", "italic");
    doc.text(`Fecha de actualización: ${today}`, pageWidth - 20, 48, { align: "right" });

    // --- TABLA DE MEDICAMENTOS ---
    autoTable(doc, {
        startY: 55,
        head: [['Nombre', 'Laboratorio', 'Categoría', 'Dosis Sugerida', 'Vía Admin.', 'P. Retiro', 'Precio Unit.']],
        body: data.map(m => [
            { content: m.nombre, styles: { fontStyle: 'bold' } },
            m.marca || 'GENÉRICO',
            m.categoria.toUpperCase(),
            m.dosis_recomendada || 'N/A',
            m.via_administracion ? m.via_administracion.replace('_', ' ').toUpperCase() : 'N/A',
            `${m.periodo_retiro_dias || 0} días`,
            `$${m.precio_unitario?.toFixed(2) || '0.00'}`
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
            4: { halign: 'center' },
            5: { halign: 'center' },
            6: { halign: 'right', fontStyle: 'bold', textColor: [5, 150, 105] } // Emerald price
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
        doc.text(`Página ${i} de ${pageCount} | RUEST - Gestión Eficiente de Fármacos e Insumos`, pageWidth / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });
    }

    doc.save(`catalogo_medicamentos_ruest_${new Date().toISOString().split('T')[0]}.pdf`);
};
