import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Genera un PDF de auditoría de faenado (pela) para uno o varios cerdos
 * Incluye pesos, merma, ventas y rentabilidad estratégica.
 */
export const generarPelaPdf = (pelas) => {
    // Si es un solo objeto, lo convertimos en array para el loop
    const dataList = Array.isArray(pelas) ? pelas : [pelas];
    
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const today = new Date().toLocaleDateString('es-PE', { 
        day: '2-digit', month: 'long', year: 'numeric'
    });

    const primaryColor = [225, 29, 72]; // Rose-600 (Matadero)
    const secondaryColor = [71, 85, 105]; // Slate-600

    dataList.forEach((item, index) => {
        if (index > 0) doc.addPage();

        // --- CABECERA ---
        doc.setFontSize(26);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.text("RUEST", pageWidth / 2, 20, { align: "center" });
        
        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
        doc.text("SISTEMA DE GESTIÓN PORCINA - ARCHIVO DE FAENADO Y PELA", pageWidth / 2, 27, { align: "center" });
        
        doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.setLineWidth(0.5);
        doc.line(20, 31, pageWidth - 20, 31);

        // Título del Reporte
        doc.setFontSize(16);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(30, 41, 59);
        doc.text(`AUDITORÍA DE FAENADO: ARETE #${item.cochinito_arete || 'N/A'}`, pageWidth / 2, 42, { align: "center" });
        
        doc.setFontSize(9);
        doc.setFont("helvetica", "italic");
        doc.text(`Registro #${item.id} | Fecha Faenado: ${new Date(item.fecha).toLocaleDateString()}`, pageWidth - 20, 48, { align: "right" });

        // --- 1. DATOS DE PESO Y MERMA ---
        const mermaKg = (item.peso_vivo - item.peso_carcasa).toFixed(2);
        const mermaPorc = ((mermaKg / item.peso_vivo) * 100).toFixed(1);

        doc.setFontSize(12);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.text("1. Análisis de Peso y Merma:", 20, 58);

        autoTable(doc, {
            startY: 62,
            head: [['Indicador', 'Peso (Kg)', 'Observación']],
            body: [
                ['Peso en Pie (Vivo)', `${item.peso_vivo} Kg`, 'Registro previo'],
                ['Peso en Canal (Muerto/Carcasa)', `${item.peso_carcasa} Kg`, 'Peso limpio'],
                ['Merma Total (Pérdida)', `${mermaKg} Kg`, `Representa el ${mermaPorc}% del animal`]
            ],
            theme: 'grid',
            headStyles: { fillColor: primaryColor },
            styles: { fontSize: 10 }
        });

        // --- 2. DESGLOSE DE CORTES ---
        doc.setFontSize(12);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.text("2. Desglose de Distribución (Cortes):", 20, doc.lastAutoTable.finalY + 12);

        autoTable(doc, {
            startY: doc.lastAutoTable.finalY + 16,
            head: [['Corte', 'Peso (Kg)', 'Corte', 'Peso (Kg)']],
            body: [
                ['Brazo 1', `${item.peso_brazo1} Kg`, 'Brazo 2', `${item.peso_brazo2} Kg`],
                ['Pierna 1', `${item.peso_pierna1} Kg`, 'Pierna 2', `${item.peso_pierna2} Kg`],
                ['Cabeza', `${item.peso_cabeza} Kg`, 'Columna / Otros', `${item.peso_columna || 0} Kg`]
            ],
            theme: 'plain',
            styles: { fontSize: 9, cellPadding: 2, border: { bottom: 1, color: [220, 220, 220] } }
        });

        // --- 3. BALANCE ECONÓMICO Y RENTABILIDAD ---
        const metaIngreso = item.peso_vivo * item.precio_kilo_referencia;
        const actualRecaudado = item.total_ventas || 0;
        const diferencia = actualRecaudado - metaIngreso;
        const metaLograda = diferencia >= 0;

        doc.setFontSize(12);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.text("3. Balance Económico vs Meta:", 20, doc.lastAutoTable.finalY + 12);

        autoTable(doc, {
            startY: doc.lastAutoTable.finalY + 16,
            body: [
                ['Meta de Ingreso (Venta Animal Entero)', `S/. ${metaIngreso.toFixed(2)}`, `@ S/. ${item.precio_kilo_referencia}/Kg`],
                ['Ingreso Real Obtenido (Venta por Partes)', `S/. ${actualRecaudado.toFixed(2)}`, metaLograda ? 'SUPERADO' : 'POR DEBAJO'],
                ['Rentabilidad Adicional / Diferencia', `S/. ${diferencia.toFixed(2)}`, metaLograda ? 'GANANCIA' : 'MENOR VALOR']
            ],
            theme: 'grid',
            styles: { fontSize: 10, cellPadding: 4 },
            columnStyles: {
                0: { fontStyle: 'bold', cellWidth: 80 },
                1: { halign: 'right', fontStyle: 'bold', textColor: metaLograda ? [16, 185, 129] : [239, 68, 68] },
                2: { halign: 'center', fontSize: 8 }
            }
        });

        // --- 4. DETALLE DE VENTAS ---
        if (item.ventas && item.ventas.length > 0) {
            doc.setFontSize(12);
            doc.setFont("helvetica", "bold");
            doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
            doc.text("4. Historial de Ventas (Clientes):", 20, doc.lastAutoTable.finalY + 12);

            autoTable(doc, {
                startY: doc.lastAutoTable.finalY + 16,
                head: [['Cliente', 'Parte', 'Kilos', 'Precio Unit.', 'Total Pagado', 'Estado']],
                body: item.ventas.map(v => [
                    v.cliente_nombre,
                    v.parte,
                    `${v.kilos_vendidos} Kg`,
                    `S/. ${v.precio_kilo}`,
                    `S/. ${v.monto_pagado.toFixed(2)}`,
                    v.estado_pago.toUpperCase()
                ]),
                theme: 'striped',
                headStyles: { fillColor: [71, 85, 105], fontSize: 8 },
                styles: { fontSize: 8 }
            });
        }

        // Firma e Identidad (solo al final de cada página si es individual, o solo al final de todo)
        const currentY = doc.lastAutoTable.finalY + 20;
        if (currentY < 250) {
            doc.setDrawColor(200);
            doc.line(130, currentY + 15, 180, currentY + 15);
            doc.setFontSize(8);
            doc.text("Firma de Responsable", 140, currentY + 19);
        }
    });

    // Pie de página global
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(`Impreso el ${today} | Página ${i} de ${pageCount} | RUEST - Certificado de Calidad y Rendimiento`, pageWidth / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });
    }

    const filename = dataList.length === 1 
        ? `auditoria_pela_${dataList[0].cochinito_arete}_${new Date().toISOString().split('T')[0]}.pdf`
        : `auditoria_pela_masiva_${new Date().toISOString().split('T')[0]}.pdf`;

    doc.save(filename);
};
