import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Genera un PDF formal de los reportes estratégicos para la empresa Ruest
 */
export const generarReportePdf = (data) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const today = new Date().toLocaleDateString('es-PE', { 
        day: '2-digit', month: 'long', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
    });

    // --- CONFIGURACIÓN DE ESTILOS ---
    const primaryColor = [99, 102, 241]; // Indigo-500
    const secondaryColor = [71, 85, 105]; // Slate-600
    const accentColor = [16, 185, 129]; // Emerald-500

    // --- CABECERA ---
    // Logo / Nombre de Empresa
    doc.setFontSize(28);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("RUEST", pageWidth / 2, 25, { align: "center" });
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.text("SISTEMA DE GESTIÓN PORCINA - TECNOLOGÍA AL SERVICIO DEL CAMPO", pageWidth / 2, 32, { align: "center" });
    
    doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setLineWidth(0.5);
    doc.line(20, 36, pageWidth - 20, 36);

    // Título del Reporte
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 41, 59); // Slate-800
    doc.text("REPORTE ESTRATÉGICO DE GESTIÓN Y KPIs", pageWidth / 2, 48, { align: "center" });
    
    doc.setFontSize(9);
    doc.setFont("helvetica", "italic");
    doc.text(`Generado el: ${today}`, pageWidth - 20, 55, { align: "right" });

    // --- 1. KPIs PRINCIPALES (TABLA RESUMEN) ---
    autoTable(doc, {
        startY: 62,
        head: [['Métrica Clave', 'Valor Actual', 'Nota de Estado']],
        body: [
            ['Balance de Caja Real', `S/. ${data.flujoCaja?.balance?.toLocaleString('es-PE', { minimumFractionDigits: 2 }) || '0.00'}`, 'Balance Real'],
            ['Proyección de Ventas (Engorde)', `S/. ${data.proyeccionVentas?.ingresos_proyectados_s15?.toLocaleString('es-PE', { minimumFractionDigits: 2 }) || '0.00'}`, 'Estimado S/. 15/kg'],
            ['Población Animal Total', `${data.censo?.total_cochinitos_activos || 0} lechones`, 'En granja'],
            ['Cuentas por Cobrar', `S/. ${data.totalDeuda?.toLocaleString('es-PE', { minimumFractionDigits: 2 }) || '0.00'}`, 'Pendiente de pago']
        ],
        theme: 'grid',
        headStyles: { fillColor: primaryColor, textColor: 255, fontSize: 10 },
        styles: { fontSize: 9, cellPadding: 3 }
    });

    // --- 2. DESGLOSE ECONÓMICO (INGRESOS Y SALIDAS) ---
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("7. Balance de Ingresos y Salidas (Compras)", 20, doc.lastAutoTable.finalY + 15);

    const detalle = data.flujoCaja?.detalle || {};

    autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 18,
        head: [['Categoría', 'Detalle transaccion', 'Ingresos (S/.)', 'Salidas (S/.)']],
        body: [
            ['Ventas de Animales', 'Venta bruta en pie', (detalle.ingresos_ventas_pie || 0).toLocaleString('es-PE', { minimumFractionDigits: 2 }), '-'],
            ['Ventas de Carne', 'Venta por partes (faenado)', (detalle.ingresos_ventas_carne || 0).toLocaleString('es-PE', { minimumFractionDigits: 2 }), '-'],
            ['Insumos Alimento', 'Compra directa de comida/alimento', '-', (detalle.egresos_comida || 0).toLocaleString('es-PE', { minimumFractionDigits: 2 })],
            ['Insumos Médicos', 'Gastos sanitarios aplicados', '-', (detalle.egresos_sanidad || 0).toLocaleString('es-PE', { minimumFractionDigits: 2 })],
            ['TOTALES', '', (data.flujoCaja?.ingresos || 0).toLocaleString('es-PE', { minimumFractionDigits: 2 }), (data.flujoCaja?.egresos || 0).toLocaleString('es-PE', { minimumFractionDigits: 2 })]
        ],
        theme: 'striped',
        headStyles: { fillColor: [51, 65, 85], textColor: 255 },
        footStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: 'bold' },
        styles: { fontSize: 8 }
    });

    // --- 3. CENSO BIOLÓGICO ---
    doc.setFontSize(12);
    doc.text("1. Censo por Etapa Biológica", 20, doc.lastAutoTable.finalY + 15);

    autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 18,
        head: [['Etapa Biológica', 'Población Actual', 'Distribución %']],
        body: [
            ['Lactando', data.censo.lactando, `${((data.censo.lactando / data.censo.total_cochinitos_activos) * 100).toFixed(1)}%`],
            ['Destetado', data.censo.destetado, `${((data.censo.destetado / data.censo.total_cochinitos_activos) * 100).toFixed(1)}%`],
            ['Crecimiento', data.censo.crecimiento, `${((data.censo.crecimiento / data.censo.total_cochinitos_activos) * 100).toFixed(1)}%`],
            ['Engorde', data.censo.engorde, `${((data.censo.engorde / data.censo.total_cochinitos_activos) * 100).toFixed(1)}%`],
            ['Madres Activas', data.censo.madres_activas, '-'],
            ['Padrillos Activos', data.censo.padrillos_activos, '-']
        ],
        theme: 'grid',
        headStyles: { fillColor: [245, 158, 11] }, // Amber
        styles: { fontSize: 8 }
    });

    // --- 4. EFICIENCIA REPRODUCTIVA ---
    doc.addPage();
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("2. Eficiencia Reproductiva - Top Madres", 20, 20);

    autoTable(doc, {
        startY: 25,
        head: [['Posición', 'Nombre/Arete', 'N° Partos', 'Total Crías Vivas', 'Eficiencia']],
        body: data.topCerdas.map((c, i) => [
            i + 1,
            c.nombre || c.arete,
            c.num_partos,
            c.total_hijos_vivos,
            `${(c.total_hijos_vivos / c.num_partos).toFixed(2)} lechones/parto`
        ]),
        headStyles: { fillColor: [236, 72, 153] }, // Pink
        styles: { fontSize: 8 }
    });

    // --- 5. TOP DEUDORES ---
    doc.setFontSize(12);
    doc.text("6. Cartera de Deudores (Venta por Partes)", 20, doc.lastAutoTable.finalY + 15);

    autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 18,
        head: [['Cliente', 'Última Compra', 'Deuda Pendiente', 'N° Pagos Pendientes']],
        body: data.deudoresPela.map(d => [
            d.cliente_nombre,
            new Date(d.ultima_compra).toLocaleDateString(),
            `S/. ${d.deuda_pendiente.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`,
            d.cantidad_compras_debiendo
        ]),
        headStyles: { fillColor: [239, 68, 68] }, // Red
        styles: { fontSize: 8 }
    });

    // Footer con números de página
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(`Página ${i} de ${pageCount} | RUEST - Granja Porcina Inteligente`, pageWidth / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });
    }

    doc.save(`reporte_estrategico_ruest_${new Date().toISOString().split('T')[0]}.pdf`);
};
