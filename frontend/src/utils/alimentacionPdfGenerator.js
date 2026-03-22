import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Genera un PDF formal del historial de alimentación para la empresa Ruest
 */
export const generarAlimentacionPdf = (data) => {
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
    doc.text("SISTEMA DE GESTIÓN PORCINA - CONTROL DE CONSUMO DIARIO", pageWidth / 2, 27, { align: "center" });
    
    doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setLineWidth(0.5);
    doc.line(20, 31, pageWidth - 20, 31);

    // Título del Reporte
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 41, 59);
    doc.text("HISTORIAL DE SUMINISTRO NUTRICIONAL", pageWidth / 2, 42, { align: "center" });
    
    doc.setFontSize(9);
    doc.setFont("helvetica", "italic");
    doc.text(`Fecha de reporte: ${today}`, pageWidth - 20, 48, { align: "right" });

    // --- TABLA DE REGISTROS ---
    autoTable(doc, {
        startY: 55,
        head: [['Fecha', 'Tipo Animal', 'Identificación / Grupo', 'Alimento Utilizado', 'Cantidad (Kg)', 'Frecuencia', 'Observaciones']],
        body: data.map(record => [
            new Date(record.fecha_alimentacion).toLocaleDateString(),
            record.tipo_animal.toUpperCase(),
            record.tipo_animal === 'grupo' ? record.descripcion_grupo : (record.animal_id ? `ID #${record.animal_id}` : 'N/A'),
            `${record.alimento_nombre} (${record.alimento_categoria.toUpperCase()})`,
            `${record.cantidad} Kg`,
            record.frecuencia?.replace(/_/g, ' ').toUpperCase(),
            record.observaciones || '-'
        ]),
        theme: 'striped',
        headStyles: { 
            fillColor: primaryColor, 
            textColor: 255, 
            fontSize: 9,
            halign: 'center'
        },
        columnStyles: {
            0: { halign: 'center' },
            4: { halign: 'center', fontStyle: 'bold', textColor: [5, 150, 105] }, // Emerald quantity
            5: { halign: 'center' },
            6: { cellWidth: 50, fontSize: 7 }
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
        doc.text(`Página ${i} de ${pageCount} | RUEST - Registro de Eficiencia Alimentaria`, pageWidth / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });
    }

    doc.save(`historial_alimentacion_ruest_${new Date().toISOString().split('T')[0]}.pdf`);
};
