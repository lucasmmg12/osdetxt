import * as XLSX from 'xlsx';
import { ProcessingChange } from '../types';

export function exportToTXT(modifiedLines: string[], fileName: string): void {
  const content = modifiedLines.join('\n');
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  const newFileName = fileName.replace(/\.txt$/i, '') + '_CORREGIDO.txt';

  link.href = url;
  link.download = newFileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportToXLSX(changes: ProcessingChange[], totalImportes: number, uniqueInvoices: number, fileName: string): void {
  const data = changes.map(c => ({
    'Línea Modificada': c.linea_modificada,
    'Línea Origen': c.linea_origen,
    'Afiliado': c.afiliado,
    'Código Origen': c.codigo_origen,
    'Descripción Origen': c.desc_origen,
    'Código Destino': c.codigo_destino,
    'Descripción Destino': c.desc_destino,
    'Fecha Original': c.fecha_original,
    'Fecha Cálculo': c.fecha_origen_calculo,
    'Usa Fecha Calculada': c.usa_fecha_calculada ? 'Sí' : 'No',
    'Nueva Fecha': c.nueva_fecha,
    'Días Sumados': c.dias_sumados
  }));

  data.push({
    'Línea Modificada': '',
    'Línea Origen': '',
    'Afiliado': '',
    'Código Origen': '',
    'Descripción Origen': '',
    'Código Destino': '',
    'Descripción Destino': '',
    'Fecha Original': '',
    'Fecha Cálculo': '',
    'Usa Fecha Calculada': '',
    'Nueva Fecha': 'TOTAL IMPORTES:',
    'Días Sumados': `$${totalImportes.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  } as any);

  data.push({
    'Línea Modificada': '',
    'Línea Origen': '',
    'Afiliado': '',
    'Código Origen': '',
    'Descripción Origen': '',
    'Código Destino': '',
    'Descripción Destino': '',
    'Fecha Original': '',
    'Fecha Cálculo': '',
    'Usa Fecha Calculada': '',
    'Nueva Fecha': 'FACTURAS ÚNICAS:',
    'Días Sumados': uniqueInvoices
  } as any);

  const worksheet = XLSX.utils.json_to_sheet(data);

  const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
  for (let C = range.s.c; C <= range.e.c; ++C) {
    const address = XLSX.utils.encode_col(C) + '1';
    if (!worksheet[address]) continue;
    worksheet[address].s = {
      font: { bold: true },
      fill: { fgColor: { rgb: "1a5d3c" } },
      alignment: { horizontal: "center" }
    };
  }

  const lastRow = range.e.r + 1;
  const secondLastRow = range.e.r;

  for (let C = range.s.c; C <= range.e.c; ++C) {
    const addressSecondLast = XLSX.utils.encode_col(C) + secondLastRow;
    if (worksheet[addressSecondLast]) {
      worksheet[addressSecondLast].s = {
        font: { bold: true, sz: 14 },
        fill: { fgColor: { rgb: "d4edda" } },
        alignment: { horizontal: "right" }
      };
    }

    const addressLast = XLSX.utils.encode_col(C) + lastRow;
    if (worksheet[addressLast]) {
      worksheet[addressLast].s = {
        font: { bold: true, sz: 14 },
        fill: { fgColor: { rgb: "d4edda" } },
        alignment: { horizontal: "right" }
      };
    }
  }

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Modificaciones');

  const newFileName = fileName.replace(/\.txt$/i, '') + '_RESUMEN.xlsx';
  XLSX.writeFile(workbook, newFileName);
}
