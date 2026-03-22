import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Genera un PDF formal de las cerdas madres para la empresa Ruest
 */
export const generarCerdasPdf = (data, summary) => {
    const doc = new jsPDF('landscape'); // Horizontal para que quepan más columnas
    const pageWidth = doc.internal.pageSize.getWidth();
    const today = new Date().toLocaleDateString('es-PE', { 
        day: '2-digit', month: 'long', year: 'numeric'
    });

    // --- CONFIGURACIÓN DE ESTILOS ---
    const primaryColor = [99, 102, 241]; // Indigo-500
    const secondaryColor = [71, 85, 105]; // Slate-600

    // --- CABECERA ---
    doc.setFontSize(28);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("RUEST", pageWidth / 2, 20, { align: "center" });
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.text("SISTEMA DE GESTIÓN PORCINA - CONTROL DE REPRODUCTORES", pageWidth / 2, 27, { align: "center" });
    
    doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setLineWidth(0.5);
    doc.line(20, 31, pageWidth - 20, 31);

    // Título del Reporte
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 41, 59);
    doc.text("INVENTARIO Y ESTADO DE CERDAS MADRES", pageWidth / 2, 42, { align: "center" });
    
    doc.setFontSize(9);
    doc.setFont("helvetica", "italic");
    doc.text(`Fecha de reporte: ${today}`, pageWidth - 20, 48, { align: "right" });

    // --- RESUMEN (KPIs) ---
    if (summary) {
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.text("Resumen de Población:", 20, 55);
        
        doc.setFontSize(9);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
        doc.text(`Total Madres: ${summary.total} | En Gestación: ${summary.gestacion} | En Descanso: ${summary.descanso} | Índice Genético: ${summary.indice} L/P`, 20, 61);
    }

    // --- TABLA DE CERDAS ---
    autoTable(doc, {
        startY: 68,
        head: [['Arete', 'Nombre', 'Raza', 'Propiedad / Dueño', 'Próximo Parto', 'Estado']],
        body: data.map(c => [
            `#${c.arete}`,
            c.nombre || 'N/A',
            c.raza,
            c.duenos_nombres || 'Administración',
            c.fecha_parto_esperado ? new Date(c.fecha_parto_esperado).toLocaleDateString() : 'Sin programar',
            c.estado.toUpperCase()
        ]),
        theme: 'grid',
        headStyles: { 
            fillColor: primaryColor, 
            textColor: 255, 
            fontSize: 10,
            halign: 'center'
        },
        columnStyles: {
            0: { cellWidth: 25, halign: 'center', fontStyle: 'bold' },
            1: { cellWidth: 35 },
            2: { cellWidth: 30 },
            4: { cellWidth: 35, halign: 'center' },
            5: { cellWidth: 30, halign: 'center', fontStyle: 'bold' }
        },
        styles: { 
            fontSize: 9, 
            cellPadding: 4,
            valign: 'middle'
        },
        didParseCell: function(data) {
            if (data.section === 'body' && data.column.index === 5) {
                const status = data.cell.text[0];
                if (status === 'ACTIVA' || status === 'GESTANTE') {
                    data.cell.styles.textColor = [16, 185, 129]; // Emerald
                } else if (status === 'DESCANSO') {
                    data.cell.styles.textColor = [245, 158, 11]; // Amber
                } else {
                    data.cell.styles.textColor = [239, 68, 68]; // Red
                }
            }
        }
    });

    // Pie de página
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(`Página ${i} de ${pageCount} | RUEST - Control Reproductivo de Excelencia`, pageWidth / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });
    }

    doc.save(`inventario_cerdas_ruest_${new Date().toISOString().split('T')[0]}.pdf`);
};
