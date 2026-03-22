import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Genera un PDF formal del inventario de cochinitos para la empresa Ruest
 */
export const generarCochinitosPdf = (data, summary) => {
    const doc = new jsPDF('landscape');
    const pageWidth = doc.internal.pageSize.getWidth();
    const today = new Date().toLocaleDateString('es-PE', { 
        day: '2-digit', month: 'long', year: 'numeric'
    });

    // --- CONFIGURACIÓN DE ESTILOS ---
    const primaryColor = [99, 102, 241]; // Indigo-600
    const secondaryColor = [71, 85, 105]; // Slate-600

    // --- CABECERA ---
    doc.setFontSize(28);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("RUEST", pageWidth / 2, 20, { align: "center" });
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.text("SISTEMA DE GESTIÓN PORCINA - CONTROL DE CRÍAS Y ENGORDE", pageWidth / 2, 27, { align: "center" });
    
    doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setLineWidth(0.5);
    doc.line(20, 31, pageWidth - 20, 31);

    // Título del Reporte
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 41, 59);
    doc.text("INVENTARIO GENERAL DE COCHINITOS", pageWidth / 2, 42, { align: "center" });
    
    doc.setFontSize(9);
    doc.setFont("helvetica", "italic");
    doc.text(`Fecha de reporte: ${today}`, pageWidth - 20, 48, { align: "right" });

    // --- RESUMEN (KPIs) ---
    if (summary) {
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.text("Resumen de Población Juvenil:", 20, 55);
        
        doc.setFontSize(9);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
        doc.text(`Población Total: ${summary.total} | Lactando: ${summary.lactando} | Destetados: ${summary.destetados} | Peso Promedio: ${summary.peso_promedio} Kg`, 20, 61);
    }

    // --- TABLA DE COCHINITOS ---
    autoTable(doc, {
        startY: 68,
        head: [['Arete', 'F. Nacimiento', 'Sexo', 'Madre', 'Peso (Kg)', 'Estado']],
        body: data.map(c => [
            c.arete || 'S.A.',
            new Date(c.fecha_nacimiento).toLocaleDateString(),
            c.sexo.toUpperCase(),
            `#${c.cerda_arete || 'NA'}`,
            `${c.peso_actual || c.peso_nacimiento} Kg`,
            c.estado.toUpperCase()
        ]),
        theme: 'striped',
        headStyles: { 
            fillColor: primaryColor, 
            textColor: 255, 
            fontSize: 9,
            halign: 'center'
        },
        columnStyles: {
            0: { halign: 'center', fontStyle: 'bold' },
            1: { halign: 'center' },
            2: { halign: 'center' },
            3: { halign: 'center' },
            4: { halign: 'center' },
            5: { halign: 'center', fontStyle: 'bold' }
        },
        styles: { 
            fontSize: 8, 
            cellPadding: 3,
            valign: 'middle'
        },
        didParseCell: function(data) {
            if (data.section === 'body' && data.column.index === 5) {
                const status = data.cell.text[0];
                if (status === 'MUERTO') data.cell.styles.textColor = [239, 68, 68]; // Red
                if (status === 'VENDIDO') data.cell.styles.textColor = [59, 130, 246]; // Blue
                if (status === 'LACTANDO') data.cell.styles.textColor = [16, 185, 129]; // Emerald
            }
        }
    });

    // Pie de página
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(`Página ${i} de ${pageCount} | RUEST - Control de Crecimiento y Salud Animal`, pageWidth / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });
    }

    doc.save(`inventario_cochinitos_ruest_${new Date().toISOString().split('T')[0]}.pdf`);
};

/**
 * Genera un expediente individual detallado para un cochinito específico
 * Incluye datos generales, genealogía, pesos y salud.
 */
export const generarExpedienteCochinitoPdf = (cochinito, history, sanidad = []) => {
    const doc = new jsPDF('p', 'mm', 'a4');
    const pageWidth = doc.internal.pageSize.getWidth();
    const primaryColor = [79, 70, 229]; // Indigo-600
    const accentColor = [219, 39, 119]; // Pink-600
    const slateColor = [51, 65, 85]; // Slate-700

    // --- MARCO Y FONDO ---
    doc.setFillColor(248, 250, 252);
    doc.rect(0, 0, pageWidth, 40, 'F');
    
    // --- CABECERA ---
    doc.setFont("helvetica", "bold");
    doc.setFontSize(24);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("RUEST", 20, 20);
    
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text("SOLUCIONES PARA GESTIÓN PORCINA", 20, 26);

    doc.setFontSize(14);
    doc.setTextColor(slateColor[0], slateColor[1], slateColor[2]);
    doc.text("EXPEDIENTE INDIVIDUAL", pageWidth - 20, 22, { align: 'right' });
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Identificación: ${cochinito.arete || 'S.A.'}`, pageWidth - 20, 28, { align: 'right' });

    // Línea decorativa
    doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setLineWidth(1);
    doc.line(20, 40, pageWidth - 20, 40);

    // --- SECCIÓN 1: DATOS GENERALES ---
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("1. INFORMACIÓN GENERAL", 20, 55);

    autoTable(doc, {
        startY: 60,
        margin: { left: 20, right: 20 },
        body: [
            ['Arete de Control:', cochinito.arete || 'Sin asignar', 'Sexo:', cochinito.sexo.toUpperCase()],
            ['Fecha de Nacimiento:', new Date(cochinito.fecha_nacimiento).toLocaleDateString('es-PE'), 'Estado Actual:', cochinito.estado.toUpperCase()],
            ['Peso Nacimiento:', `${cochinito.peso_nacimiento} Kg`, 'Peso Actual:', `${cochinito.peso_actual || cochinito.peso_nacimiento} Kg`]
        ],
        theme: 'plain',
        styles: { fontSize: 10, cellPadding: 2 },
        columnStyles: {
            0: { fontStyle: 'bold', textColor: [100, 116, 139], cellWidth: 40 },
            1: { cellWidth: 45 },
            2: { fontStyle: 'bold', textColor: [100, 116, 139], cellWidth: 40 },
            3: { cellWidth: 45 }
        }
    });

    // --- SECCIÓN 2: GENEALOGÍA ---
    const currentY = doc.lastAutoTable.finalY + 10;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("2. GENEALOGÍA Y PROCEDENCIA", 20, currentY);

    autoTable(doc, {
        startY: currentY + 5,
        margin: { left: 20, right: 20 },
        body: [
            ['Nombre de la Madre:', cochinito.cerda_nombre || 'N/A', 'Arete Madre:', `#${cochinito.cerda_arete || 'N/A'}`],
            ['ID de Parición:', `#${cochinito.paricion_id || 'N/A'}`, 'Padrillo:', cochinito.padrillo_nombre || 'Padrillo Interno']
        ],
        theme: 'plain',
        styles: { fontSize: 10, cellPadding: 2 },
        columnStyles: {
            0: { fontStyle: 'bold', textColor: [100, 116, 139], cellWidth: 40 },
            1: { cellWidth: 45 },
            2: { fontStyle: 'bold', textColor: [100, 116, 139], cellWidth: 40 },
            3: { cellWidth: 45 }
        }
    });

    // --- SECCIÓN 3: EVOLUCIÓN DE PESO ---
    const weightY = doc.lastAutoTable.finalY + 12;
    doc.setFontSize(12);
    doc.text("3. HISTORIAL DE PESAJES", 20, weightY);

    autoTable(doc, {
        startY: weightY + 5,
        margin: { left: 20, right: 20 },
        head: [['Fecha de Pesaje', 'Peso Registrado (Kg)', 'Tipo de Medición', 'Incremento']],
        body: history.pesos.map((p, i) => {
            const prev = i > 0 ? history.pesos[i-1].peso : cochinito.peso_nacimiento;
            const diff = (p.peso - prev).toFixed(2);
            return [
                new Date(p.fecha_pesaje).toLocaleDateString('es-PE'),
                `${p.peso} Kg`,
                p.tipo_medicion.toUpperCase(),
                `${diff >= 0 ? '+' : ''}${diff} Kg`
            ];
        }),
        headStyles: { fillColor: primaryColor, textColor: 255, halign: 'center' },
        styles: { fontSize: 9, halign: 'center' },
        columnStyles: { 3: { fontStyle: 'bold' } }
    });

    // --- SECCIÓN 4: HISTORIAL SANITARIO ---
    if (sanidad && sanidad.length > 0) {
        const healthY = doc.lastAutoTable.finalY + 12;
        doc.setFontSize(12);
        doc.text("4. CONTROL SANITARIO Y MEDICACIÓN", 20, healthY);

        autoTable(doc, {
            startY: healthY + 5,
            margin: { left: 20, right: 20 },
            head: [['Fecha', 'Medicamento', 'Categoría', 'Dosis']],
            body: sanidad.map(s => [
                new Date(s.fecha_aplicacion).toLocaleDateString('es-PE'),
                s.medicamento_nombre,
                s.medicamento_categoria.toUpperCase(),
                s.dosis_aplicada || 'N/A'
            ]),
            headStyles: { fillColor: accentColor, textColor: 255, halign: 'center' },
            styles: { fontSize: 9, halign: 'center' }
        });
    }

    // Pie de página
    const bottomY = doc.internal.pageSize.getHeight() - 20;
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text("RUEST - Granja Porcina Tecnificada | Documento generado por el sistema de control biológico", pageWidth / 2, bottomY, { align: 'center' });
    doc.text(`Fecha de Impresión: ${new Date().toLocaleString()}`, pageWidth / 2, bottomY + 5, { align: 'center' });

    doc.save(`Expediente_${cochinito.arete || 'Lechon'}_${Date.now()}.pdf`);
};
