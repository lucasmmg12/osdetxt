export interface ProcessingChange {
  linea_modificada: number;
  linea_origen: number;
  afiliado: string;
  codigo_origen: string;
  codigo_destino: string;
  desc_origen: string;
  desc_destino: string;
  fecha_original: string;
  fecha_origen_calculo: string;
  nueva_fecha: string;
  dias_sumados: number;
  usa_fecha_calculada: boolean;
}

export interface ProcessingResult {
  modifiedLines: string[];
  changes: ProcessingChange[];
  totalImportes: number;
  uniqueInvoices: number;
  originalFileName: string;
}
