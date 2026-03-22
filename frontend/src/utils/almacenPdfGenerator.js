import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Genera un PDF estratégico del almacén de alimentos para la empresa Ruest
 * Incluye proyecciones de consumo, reposición y equivalencia en "Chanchos Pelados"
 */
export const generarAlmacenPdf = (resumen, compras) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const today = new Date().toLocaleDateString('es-PE', { 
        day: '2-digit', month: 'long', year: 'numeric'
    });

    // --- CONFIGURACIÓN DE ESTILOS ---
    const primaryColor = [79, 70, 229]; // Indigo-600
    const secondaryColor = [71, 85, 105]; // Slate-600

    // --- CABECERA ---
    doc.setFontSize(26);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("RUEST", pageWidth / 2, 20, { align: "center" });
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.text("SISTEMA DE GESTIÓN PORCINA - REPORTE ESTRATÉGICO DE ALMACÉN", pageWidth / 2, 27, { align: "center" });
    
    doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setLineWidth(0.5);
    doc.line(20, 31, pageWidth - 20, 31);

    // Título del Reporte
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 41, 59);
    doc.text("ESTADO DE SUMINISTROS Y PROYECCIÓN OPERATIVA", pageWidth / 2, 42, { align: "center" });
    
    doc.setFontSize(9);
    doc.setFont("helvetica", "italic");
    doc.text(`Fecha de emisión: ${today}`, pageWidth - 20, 48, { align: "right" });

    // --- 1. RESUMEN DE INVENTARIO Y CONSUMO ---
    const totalAnimales = (resumen?.detalle_animales?.madres || 0) + 
                         (resumen?.detalle_animales?.padrillos || 0) + 
                         (resumen?.detalle_animales?.cochinitos || 0);

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("1. Estado del Stock Actual:", 20, 58);

    autoTable(doc, {
        startY: 62,
        head: [['Métrica de Almacén', 'Cifra Actual', 'Proyección / Estado']],
        body: [
            ['Stock Total Disponible', `${resumen?.total_stock || 0} KG`, 'Físico en bodega'],
            ['Consumo Diario Total', `${resumen?.consumo_diario || 0} KG`, `Para ${totalAnimales} animales`],
            ['Días de Suministro', `${resumen?.dias_disponibles || 0} DÍAS`, resumen?.dias_disponibles < 7 ? 'CRÍTICO' : 'SEGURO']
        ],
        theme: 'grid',
        headStyles: { fillColor: primaryColor, textColor: 255 },
        styles: { fontSize: 10, cellPadding: 3 }
    });

    // --- 2. RECUENTO POR CATEGORÍA ---
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("2. Recuento de Población:", 20, doc.lastAutoTable.finalY + 12);

    autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 16,
        head: [['Categoría Animal', 'Población Activa', 'Consumo Proyectado (Día)']],
        body: [
            ['Cerdas Madres', resumen?.detalle_animales?.madres || 0, `${((resumen?.detalle_animales?.madres || 0) * 2.5).toFixed(2)} KG`],
            ['Padrillos', resumen?.detalle_animales?.padrillos || 0, `${((resumen?.detalle_animales?.padrillos || 0) * 2.5).toFixed(2)} KG`],
            ['Cochinitos (Juveniles)', resumen?.detalle_animales?.cochinitos || 0, `${((resumen?.detalle_animales?.cochinitos || 0) * 0.5).toFixed(2)} KG`]
        ],
        theme: 'striped',
        headStyles: { fillColor: [71, 85, 105], textColor: 255 },
        styles: { fontSize: 10, cellPadding: 3 }
    });

    // --- 3. PROYECCIÓN DE COMPRA Y REPOSICIÓN (OFFSET PELA) ---
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("3. Estrategia de Reposición (Equivalencia en Chanchos Pelados):", 20, doc.lastAutoTable.finalY + 12);

    const consumoMensual = (resumen?.consumo_diario || 0) * 30;
    const kilosAReponer = consumoMensual;
    
    // Asunciones de mercado para el cálculo estratégico
    const precioKgAlimento = 2.5; // Estimado S/.2.5
    const costoMesTotal = consumoMensual * precioKgAlimento;
    
    const precioKgCarnePela = 18.0; // Estimado S/.18.0
    const pesoPromedioCanal = 80;   // 80kg por cerdo pelado
    const ingresoPorCerdo = pesoPromedioCanal * precioKgCarnePela; // ~1440
    
    const chanchosNecesarios = Math.ceil(costoMesTotal / ingresoPorCerdo);

    autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 16,
        body: [
            ['Consumo Proyectado Mes (30 días)', `${consumoMensual.toLocaleString()} KG`],
            ['Costo Estimado Reposición Alimento', `S/. ${costoMesTotal.toLocaleString()}`],
            ['Equivalencia en "Chanchos Pelados"', `${chanchosNecesarios} Cerdes Faenados`],
            ['Frecuencia de Reposición Sugerida', `Cada ${resumen?.dias_disponibles || 0} días`],
            ['Peso en Canal (Promedio Ref.)', `${pesoPromedioCanal} KG por animal`]
        ],
        theme: 'grid',
        styles: { fontSize: 10, cellPadding: 4 },
        columnStyles: {
            0: { fontStyle: 'bold', cellWidth: 100 },
            1: { halign: 'right', textColor: primaryColor }
        }
    });

    // --- 4. HISTORIAL RECIENTE ---
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("4. Historial de Abastecimiento (Últimas Compras):", 20, doc.lastAutoTable.finalY + 12);

    autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 16,
        head: [['Fecha', 'Proveedor', 'Alimento', 'Cantidad', 'Duración Est.']],
        body: (compras || []).slice(0, 8).map(c => [
            new Date(c.fecha).toLocaleDateString(),
            c.proveedor,
            c.tipo_alimento,
            `${c.cantidad} KG`,
            `${c.dias_duracion} días`
        ]),
        theme: 'striped',
        styles: { fontSize: 8 }
    });

    // Pie de página
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(`Página ${i} de ${pageCount} | RUEST - Planificación Estratégica Alimentaria`, pageWidth / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });
    }

    doc.save(`reporte_estrategico_almacen_ruest_${new Date().toISOString().split('T')[0]}.pdf`);
};
