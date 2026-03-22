import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Genera un PDF formal de los tipos de alimento para la empresa Ruest
 */
export const generarAlimentosPdf = (data) => {
    const doc = new jsPDF('landscape');
    const pageWidth = doc.internal.pageSize.getWidth();
    const today = new Date().toLocaleDateString('es-PE', { 
        day: '2-digit', month: 'long', year: 'numeric'
    });

    // --- CONFIGURACIÓN DE ESTILOS ---
    const primaryColor = [79, 70, 229]; // Indigo-600 (Main)
    const accentColor = [245, 158, 11]; // Amber-500 (Feed)
    const secondaryColor = [71, 85, 105]; // Slate-600

    // --- CABECERA ---
    doc.setFontSize(28);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("RUEST", pageWidth / 2, 20, { align: "center" });
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.text("SISTEMA DE GESTIÓN PORCINA - CONTROL DE DIETAS Y SUMINISTROS", pageWidth / 2, 27, { align: "center" });
    
    doc.setDrawColor(accentColor[0], accentColor[1], accentColor[2]);
    doc.setLineWidth(0.5);
    doc.line(20, 31, pageWidth - 20, 31);

    // Título del Reporte
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 41, 59);
    doc.text("CATÁLOGO DE FORMULACIONES Y TIPOS DE ALIMENTO", pageWidth / 2, 42, { align: "center" });
    
    doc.setFontSize(9);
    doc.setFont("helvetica", "italic");
    doc.text(`Fecha de emisión: ${today}`, pageWidth - 20, 48, { align: "right" });

    // --- TABLA DE ALIMENTOS ---
    autoTable(doc, {
        startY: 55,
        head: [['Alimento', 'Marca', 'Categoría', 'Proteína (%)', 'Energía (kcal)', 'Proveedor', 'Precio Unit.']],
        body: data.map(item => [
            { content: item.nombre, styles: { fontStyle: 'bold' } },
            item.marca || 'MARCA PROPIA',
            item.categoria.toUpperCase(),
            `${item.porcentaje_proteina}%`,
            `${item.energia_kcal} kcal/kg`,
            item.proveedor || '-',
            `$${item.precio_unitario?.toFixed(2)} / ${item.unidad_medida}`
        ]),
        theme: 'striped',
        headStyles: { 
            fillColor: accentColor, 
            textColor: 255, 
            fontSize: 9,
            halign: 'center'
        },
        columnStyles: {
            0: { cellWidth: 50 },
            3: { halign: 'center' },
            4: { halign: 'center' },
            6: { halign: 'right', fontStyle: 'bold', textColor: primaryColor }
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
        doc.text(`Página ${i} de ${pageCount} | RUEST - Calidad Nutricional Garantizada`, pageWidth / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });
    }

    doc.save(`catalogo_alimentos_ruest_${new Date().toISOString().split('T')[0]}.pdf`);
};
