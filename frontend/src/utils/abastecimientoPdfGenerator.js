import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Genera reportes de abastecimiento: Proveedores, Compras, Viáticos o Consolidado
 */
export const generarAbastecimientoPdf = (data, type = 'general') => {
    const doc = new jsPDF('landscape');
    const pageWidth = doc.internal.pageSize.getWidth();
    const today = new Date().toLocaleDateString('es-PE', { 
        day: '2-digit', month: 'long', year: 'numeric'
    });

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
    doc.text("SISTEMA DE GESTIÓN PORCINA - CONTROL DE ABASTECIMIENTO", pageWidth / 2, 27, { align: "center" });
    
    doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setLineWidth(0.5);
    doc.line(20, 31, pageWidth - 20, 31);

    // Título dinámico
    const titles = {
        proveedores: "CATÁLOGO DE PROVEEDORES Y SOCIOS COMERCIALES",
        compras: "REGISTRO DETALLADO DE COMPRAS E INSUMOS",
        viaticos: "REPORTE DE VIÁTICOS Y GASTOS OPERATIVOS",
        general: "RECONSOLIDACIÓN GENERAL DE EGRESOS POR ABASTECIMIENTO"
    };

    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 41, 59);
    doc.text(titles[type] || titles.general, pageWidth / 2, 42, { align: "center" });
    
    doc.setFontSize(9);
    doc.setFont("helvetica", "italic");
    doc.text(`Impreso el: ${today}`, pageWidth - 20, 48, { align: "right" });

    // --- CONTENIDO SEGÚN TIPO ---

    if (type === 'proveedores') {
        autoTable(doc, {
            startY: 55,
            head: [['Razón Social', 'RUC', 'Categoría', 'Teléfono', 'Email', 'Dirección']],
            body: data.map(p => [
                p.razon_social, p.ruc, p.categoria, p.telefono, p.correo, p.direccion
            ]),
            theme: 'striped',
            headStyles: { fillColor: primaryColor }
        });
    }

    if (type === 'compras') {
        const total = data.reduce((acc, c) => acc + (parseFloat(c.total) || 0), 0);
        
        autoTable(doc, {
            startY: 55,
            head: [['Fecha', 'Proveedor', 'Comprobante', 'Descripción', 'Cantidad', 'Precio Unit.', 'Total (S/.)']],
            body: data.map(c => [
                new Date(c.fecha).toLocaleDateString(),
                c.proveedor_nombre || 'N/A',
                c.nro_comprobante || '-',
                c.descripcion,
                c.cantidad,
                `S/. ${c.precio_unitario}`,
                { content: `S/. ${c.total.toFixed(2)}`, styles: { fontStyle: 'bold' } }
            ]),
            theme: 'grid',
            headStyles: { fillColor: primaryColor }
        });
        
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.text(`TOTAL EN COMPRAS ACUMULADO: S/. ${total.toLocaleString()}`, pageWidth - 20, doc.lastAutoTable.finalY + 12, { align: 'right' });
    }

    if (type === 'viaticos') {
        const total = data.reduce((acc, v) => acc + (parseFloat(v.monto) || 0), 0);
        
        autoTable(doc, {
            startY: 55,
            head: [['Fecha', 'Tipo de Gasto', 'Descripción', 'Ref. Compra', 'Monto (S/.)']],
            body: data.map(v => [
                new Date(v.fecha).toLocaleDateString(),
                v.tipo_gasto,
                v.descripcion,
                v.compra_comprobante || '-',
                { content: `S/. ${v.monto.toFixed(2)}`, styles: { fontStyle: 'bold' } }
            ]),
            theme: 'striped',
            headStyles: { fillColor: [71, 85, 105] }
        });

        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.text(`TOTAL EN GASTOS ACUMULADO: S/. ${total.toLocaleString()}`, pageWidth - 20, doc.lastAutoTable.finalY + 12, { align: 'right' });
    }

    if (type === 'general') {
        const { proveedores = [], compras = [], viaticos = [] } = data;
        
        const totalCompras = compras.reduce((acc, c) => acc + (parseFloat(c.total) || 0), 0);
        const totalViaticos = viaticos.reduce((acc, v) => acc + (parseFloat(v.monto) || 0), 0);
        const granTotal = totalCompras + totalViaticos;

        doc.setFontSize(12);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.text("Resumen de Egresos Operativos:", 20, 58);

        autoTable(doc, {
            startY: 62,
            head: [['Categoría de Abastecimiento', 'Frecuencia / Registros', 'Total de Inversión (S/.)']],
            body: [
                ['Compras Directas (Insumos/Alimento)', `${compras.length} trx`, `S/. ${totalCompras.toLocaleString()}`],
                ['Viáticos y Gastos Administrativos', `${viaticos.length} trx`, `S/. ${totalViaticos.toLocaleString()}`],
                [{ content: 'TOTAL GENERAL INVERTIDO', styles: { fontStyle: 'bold', fillColor: [248, 250, 252] } }, '-', { content: `S/. ${granTotal.toLocaleString()}`, styles: { fontStyle: 'bold', textColor: primaryColor } }]
            ],
            theme: 'grid',
            headStyles: { fillColor: primaryColor }
        });

        doc.setFontSize(12);
        doc.setFont("helvetica", "bold");
        doc.text("Top Proveedores (Socios Clave):", 20, doc.lastAutoTable.finalY + 15);

        autoTable(doc, {
            startY: doc.lastAutoTable.finalY + 19,
            head: [['Proveedor', 'RUC', 'Ubicación', 'Categoría']],
            body: proveedores.slice(0, 5).map(p => [p.razon_social, p.ruc, p.ciudad, p.categoria]),
            theme: 'striped',
            headStyles: { fillColor: [71, 85, 105] }
        });
    }

    // Pie de página
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(`Página ${i} de ${pageCount} | RUEST - Gestión Logística y Abastecimiento`, pageWidth / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });
    }

    doc.save(`reporte_${type}_ruest_${new Date().toISOString().split('T')[0]}.pdf`);
};
