import { useState, useRef } from 'react';
import { Upload, Download, FileText, DollarSign } from 'lucide-react';
import { processFile } from '../utils/processor';
import { exportToTXT, exportToXLSX } from '../utils/exporters';
import { ProcessingResult } from '../types';
import { logFileProcessing, logExport } from '../utils/activityLogger';

export default function ProcessPage() {
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);
    const startTime = Date.now();

    try {
      const content = await file.text();
      const processed = await processFile(content, file.name);
      setResult(processed);

      const processingTime = Date.now() - startTime;

      await logFileProcessing({
        file_name: file.name,
        file_size: file.size,
        module: 'process',
        processing_type: 'date_shift',
        input_records: content.split('\n').length,
        output_records: processed.modifiedLines.length,
        changes_made: processed.changes.length,
        total_amount: processed.totalImportes,
        unique_invoices: processed.uniqueInvoices,
        processing_time_ms: processingTime,
        status: 'success'
      });
    } catch (error) {
      const processingTime = Date.now() - startTime;

      await logFileProcessing({
        file_name: file.name,
        file_size: file.size,
        module: 'process',
        processing_type: 'date_shift',
        input_records: 0,
        output_records: 0,
        changes_made: 0,
        processing_time_ms: processingTime,
        status: 'error',
        error_details: error instanceof Error ? error.message : 'Error desconocido'
      });

      alert('Error al procesar el archivo. Por favor, verifica el formato.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleExportTXT = () => {
    if (!result) return;
    exportToTXT(result.modifiedLines, result.originalFileName);
    logExport('process', 'txt', result.originalFileName, result.modifiedLines.length);
  };

  const handleExportXLSX = () => {
    if (!result) return;
    exportToXLSX(result.changes, result.totalImportes, result.uniqueInvoices, result.originalFileName);
    logExport('process', 'xlsx', result.originalFileName, result.changes.length);
  };

  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-r from-[#61892F] to-[#86C232] rounded-xl shadow-xl p-8 text-white">
        <h2 className="text-3xl font-bold mb-4">Procesador de Archivos OSDE</h2>
        <p className="text-lg opacity-90">
          Sube tu archivo TXT de OSDE para procesar y corregir las fechas automáticamente
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-8 border-2 border-gray-200">
        <div className="flex flex-col items-center justify-center space-y-6">
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt"
            onChange={handleFileUpload}
            className="hidden"
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
            className="flex items-center space-x-3 bg-[#86C232] text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-[#61892F] transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Upload size={24} />
            <span>{loading ? 'Procesando...' : 'Cargar Archivo TXT'}</span>
          </button>

          {loading && (
            <div className="flex items-center space-x-3 text-[#86C232]">
              <div className="animate-spin rounded-full h-8 w-8 border-4 border-[#86C232] border-t-transparent"></div>
              <span className="font-medium">Procesando archivo...</span>
            </div>
          )}
        </div>
      </div>

      {result && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-gradient-to-br from-[#61892F] to-[#86C232] rounded-xl shadow-2xl p-8 text-white border-4 border-[#4a6b22]">
              <div className="flex items-center justify-center space-x-3 mb-4">
                <DollarSign size={40} className="animate-pulse" />
                <h3 className="text-3xl font-bold">TOTAL IMPORTES</h3>
              </div>
              <div className="text-center">
                <p className="text-5xl font-black tracking-tight">
                  ${result.totalImportes.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className="text-sm mt-3 opacity-90">
                  Suma del índice 17
                </p>
              </div>
            </div>

            <div className="bg-gradient-to-br from-[#61892F] to-[#86C232] rounded-xl shadow-2xl p-8 text-white border-4 border-[#4a6b22]">
              <div className="flex items-center justify-center space-x-3 mb-4">
                <FileText size={40} className="animate-pulse" />
                <h3 className="text-3xl font-bold">FACTURAS ÚNICAS</h3>
              </div>
              <div className="text-center">
                <p className="text-5xl font-black tracking-tight">
                  {result.uniqueInvoices}
                </p>
                <p className="text-sm mt-3 opacity-90">
                  Total de facturas distintas
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-8 border-2 border-gray-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-[#86C232]">Resumen de Modificaciones</h3>
              <div className="flex space-x-3">
                <button
                  onClick={handleExportTXT}
                  className="flex items-center space-x-2 bg-[#86C232] text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-[#61892F] transition-all shadow-md hover:shadow-lg"
                >
                  <FileText size={20} />
                  <span>Exportar TXT</span>
                </button>
                <button
                  onClick={handleExportXLSX}
                  className="flex items-center space-x-2 bg-[#86C232] text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-[#61892F] transition-all shadow-md hover:shadow-lg"
                >
                  <Download size={20} />
                  <span>Exportar XLSX</span>
                </button>
              </div>
            </div>

            {result.changes.length > 0 ? (
              <>
                <div className="mb-4 p-4 bg-green-50 border-l-4 border-[#86C232] rounded">
                  <p className="text-lg font-semibold text-[#86C232]">
                    Total de líneas modificadas: {result.changes.length}
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-[#86C232] text-white">
                        <th className="px-4 py-3 text-left text-sm font-semibold">Línea Mod.</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold">Origen</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold">Afiliado</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold">Cód. Orig.</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold">Desc. Origen</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold">Cód. Dest.</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold">Desc. Destino</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold">Fecha Orig.</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold">Fecha Cálculo</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold">Nueva Fecha</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold">+Días</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.changes.map((change, index) => (
                        <tr
                          key={index}
                          className={`border-b ${
                            index % 2 === 0 ? 'bg-gray-50' : 'bg-white'
                          } hover:bg-green-50 transition-colors`}
                        >
                          <td className="px-4 py-3 text-sm">{change.linea_modificada}</td>
                          <td className="px-4 py-3 text-sm">{change.linea_origen}</td>
                          <td className="px-4 py-3 text-sm font-medium">{change.afiliado}</td>
                          <td className="px-4 py-3 text-sm">{change.codigo_origen}</td>
                          <td className="px-4 py-3 text-sm">{change.desc_origen}</td>
                          <td className="px-4 py-3 text-sm">{change.codigo_destino}</td>
                          <td className="px-4 py-3 text-sm">{change.desc_destino}</td>
                          <td className="px-4 py-3 text-sm">{change.fecha_original}</td>
                          <td className={`px-4 py-3 text-sm font-medium ${change.usa_fecha_calculada ? 'text-blue-600 bg-blue-50' : ''}`}>
                            {change.fecha_origen_calculo}
                            {change.usa_fecha_calculada && <span className="ml-1 text-xs">✓</span>}
                          </td>
                          <td className="px-4 py-3 text-sm font-semibold text-[#86C232]">
                            {change.nueva_fecha}
                          </td>
                          <td className="px-4 py-3 text-sm font-semibold">{change.dias_sumados}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <div className="p-6 bg-yellow-50 border-l-4 border-yellow-400 rounded">
                <p className="text-lg text-yellow-800">
                  No se realizaron modificaciones con la lógica actual.
                </p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
