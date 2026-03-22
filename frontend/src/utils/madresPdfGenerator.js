import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Genera un PDF formal de la administración de madres (gestaciones) para la empresa Ruest
 */
export const generarMadresPdf = (data) => {
    const doc = new jsPDF('landscape');
    const pageWidth = doc.internal.pageSize.getWidth();
    const today = new Date().toLocaleDateString('es-PE', { 
        day: '2-digit', month: 'long', year: 'numeric'
    });

    // --- CONFIGURACIÓN DE ESTILOS ---
    const primaryColor = [236, 72, 153]; // Pink-500
    const secondaryColor = [71, 85, 105]; // Slate-600

    // --- CABECERA ---
    doc.setFontSize(28);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("RUEST", pageWidth / 2, 20, { align: "center" });
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.text("SISTEMA DE GESTIÓN PORCINA - ADMINISTRACIÓN DE REPRODUCTORAS", pageWidth / 2, 27, { align: "center" });
    
    doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setLineWidth(0.5);
    doc.line(20, 31, pageWidth - 20, 31);

    // Título del Reporte
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 41, 59);
    doc.text("CONTROL GESTACIONAL Y PLANIFICACIÓN DE PARTOS", pageWidth / 2, 42, { align: "center" });
    
    doc.setFontSize(9);
    doc.setFont("helvetica", "italic");
    doc.text(`Fecha de programación: ${today}`, pageWidth - 20, 48, { align: "right" });

    // --- TABLA DE GESTACIONES ---
    autoTable(doc, {
        startY: 55,
        head: [['Madre (Arete/Nombre)', 'Fecha Servicio', 'Semental', 'Parto Estimado', 'Días Restantes', 'Dieta Sug.', 'Estado']],
        body: data.map(item => {
            const diasRestantes = Math.ceil((new Date(item.fecha_parto_programada) - new Date()) / (1000 * 60 * 60 * 24));
            return [
                `#${item.cerda_arete} - ${item.cerda_nombre || 'S.N.'}`,
                new Date(item.fecha_servicio).toLocaleDateString(),
                item.padrillo_arete || 'N/A',
                new Date(item.fecha_parto_programada).toLocaleDateString(),
                diasRestantes > 0 ? `${diasRestantes} días` : 'HOY/PASADO',
                `${item.porcion_sugerida} Kg`,
                item.estado.replace('_', ' ').toUpperCase()
            ];
        }),
        theme: 'striped',
        headStyles: { 
            fillColor: primaryColor, 
            textColor: 255, 
            fontSize: 9,
            halign: 'center'
        },
        columnStyles: {
            0: { cellWidth: 50, fontStyle: 'bold' },
            3: { halign: 'center', fontStyle: 'bold' },
            4: { halign: 'center' },
            5: { halign: 'center' },
            6: { halign: 'center', fontStyle: 'bold' }
        },
        styles: { 
            fontSize: 8, 
            cellPadding: 4,
            valign: 'middle'
        },
        didParseCell: function(data) {
            if (data.section === 'body' && data.column.index === 6) {
                const status = data.cell.text[0];
                if (status === 'EN CURSO') data.cell.styles.textColor = [79, 70, 229]; // Indigo
                if (status === 'CONFIRMADO') data.cell.styles.textColor = [16, 185, 129]; // Emerald
                if (status === 'FALLIDO') data.cell.styles.textColor = [239, 68, 68]; // Red
            }
        }
    });

    // Pie de página
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(`Página ${i} de ${pageCount} | RUEST - Planificación y Control de Partos`, pageWidth / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });
    }

    doc.save(`planificacion_partos_ruest_${new Date().toISOString().split('T')[0]}.pdf`);
};
