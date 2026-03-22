import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Genera un PDF formal de las razas y líneas genéticas para la empresa Ruest
 */
export const generarRazasPdf = (data) => {
    const doc = new jsPDF();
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
    doc.text("RUEST", pageWidth / 2, 25, { align: "center" });
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.text("SISTEMA DE GESTIÓN PORCINA - CATÁLOGO GENÉTICO", pageWidth / 2, 32, { align: "center" });
    
    doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setLineWidth(0.5);
    doc.line(20, 36, pageWidth - 20, 36);

    // Título del Reporte
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 41, 59); // Slate-800
    doc.text("CATÁLOGO DE RAZAS Y LÍNEAS GENÉTICAS", pageWidth / 2, 48, { align: "center" });
    
    doc.setFontSize(9);
    doc.setFont("helvetica", "italic");
    doc.text(`Fecha de emisión: ${today}`, pageWidth - 20, 55, { align: "right" });

    // --- TABLA DE RAZAS ---
    autoTable(doc, {
        startY: 65,
        head: [['N°', 'Nombre de la Raza', 'Descripción Técnica / Observaciones', 'Estado']],
        body: data.map((raza, index) => [
            index + 1,
            raza.nombre.toUpperCase(),
            raza.descripcion || 'Sin descripción técnica registrada.',
            'ACTIVA'
        ]),
        theme: 'striped',
        headStyles: { 
            fillColor: primaryColor, 
            textColor: 255, 
            fontSize: 10,
            halign: 'center'
        },
        columnStyles: {
            0: { cellWidth: 15, halign: 'center' },
            1: { cellWidth: 45, fontStyle: 'bold' },
            2: { cellWidth: 'auto' },
            3: { cellWidth: 25, halign: 'center', textColor: [16, 185, 129], fontStyle: 'bold' }
        },
        styles: { 
            fontSize: 9, 
            cellPadding: 5,
            valign: 'middle'
        },
        margin: { top: 60 }
    });

    // Pie de página
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(`Página ${i} de ${pageCount} | RUEST - Registro de Genética Animal`, pageWidth / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });
    }

    doc.save(`catalogo_razas_ruest_${new Date().toISOString().split('T')[0]}.pdf`);
};
