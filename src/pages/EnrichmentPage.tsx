import { useState, useRef } from 'react';
import { Upload, Download, FileText, AlertCircle, Package } from 'lucide-react';
import { enrichFile, EnrichmentResult } from '../utils/enrichProcessor';
import { logFileProcessing, logExport } from '../utils/activityLogger';

export default function EnrichmentPage() {
  const [result, setResult] = useState<EnrichmentResult | null>(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);
    const startTime = Date.now();

    try {
      const content = await file.text();
      const enriched = await enrichFile(content, file.name);
      setResult(enriched);

      const processingTime = Date.now() - startTime;

      await logFileProcessing({
        file_name: file.name,
        file_size: file.size,
        module: 'enrichment',
        processing_type: 'enrich',
        input_records: content.split('\n').length,
        output_records: enriched.enrichedLines.length,
        changes_made: enriched.totalPrestaciones,
        codes_not_found: Array.from(enriched.codigosNoEncontrados),
        processing_time_ms: processingTime,
        status: 'success'
      });
    } catch (error) {
      const processingTime = Date.now() - startTime;

      await logFileProcessing({
        file_name: file.name,
        file_size: file.size,
        module: 'enrichment',
        processing_type: 'enrich',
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

    const content = result.enrichedLines.join('\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `enriquecido_${result.originalFileName}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    logExport('enrichment', 'txt', result.originalFileName, result.enrichedLines.length);
  };

  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-r from-[#61892F] to-[#86C232] rounded-xl shadow-xl p-8 text-white">
        <h2 className="text-3xl font-bold mb-4">Enriquecimiento de Datos</h2>
        <p className="text-lg opacity-90">
          Agrega información de tipo y descripción a cada código del archivo TXT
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
                <FileText size={40} className="animate-pulse" />
                <h3 className="text-2xl font-bold">LÍNEAS PROCESADAS</h3>
              </div>
              <div className="text-center">
                <p className="text-5xl font-black tracking-tight">
                  {result.totalProcesadas}
                </p>
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl shadow-2xl p-8 text-white border-4 border-blue-800">
              <div className="flex items-center justify-center space-x-3 mb-4">
                <Package size={40} className="animate-pulse" />
                <h3 className="text-2xl font-bold">PRESTACIONES</h3>
              </div>
              <div className="text-center">
                <p className="text-5xl font-black tracking-tight">
                  {result.totalPrestaciones}
                </p>
                <p className="text-sm mt-3 opacity-90">Tipo P</p>
              </div>
            </div>

          </div>

          {result.codigosNoEncontrados.size > 0 && (
            <div className="bg-red-50 border-l-4 border-red-500 rounded-xl shadow-lg p-6">
              <div className="flex items-start space-x-3">
                <AlertCircle size={24} className="text-red-600 flex-shrink-0 mt-1" />
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-red-800 mb-3">
                    Códigos No Encontrados ({result.codigosNoEncontrados.size})
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {Array.from(result.codigosNoEncontrados).map((code) => (
                      <span
                        key={code}
                        className="bg-red-200 text-red-900 px-3 py-1 rounded-full text-sm font-semibold"
                      >
                        {code}
                      </span>
                    ))}
                  </div>
                  <p className="text-sm text-red-700 mt-3">
                    Estas líneas no fueron enriquecidas. Verifica que los códigos estén en el diccionario.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="bg-white rounded-xl shadow-lg p-8 border-2 border-gray-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-[#86C232]">Archivo Enriquecido</h3>
              <button
                onClick={handleExportTXT}
                className="flex items-center space-x-2 bg-[#86C232] text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-[#61892F] transition-all shadow-md hover:shadow-lg"
              >
                <Download size={20} />
                <span>Descargar TXT Enriquecido</span>
              </button>
            </div>

            <div className="bg-green-50 border-l-4 border-[#86C232] rounded p-4">
              <p className="text-lg font-semibold text-[#86C232]">
                Archivo procesado exitosamente con {result.totalPrestaciones} prestaciones
              </p>
            </div>

            <div className="mt-6 bg-gray-50 rounded-lg p-4 max-h-96 overflow-y-auto">
              <h4 className="text-sm font-semibold text-gray-700 mb-3">Vista previa (primeras 20 líneas):</h4>
              <pre className="text-xs font-mono text-gray-800 whitespace-pre-wrap break-all">
                {result.enrichedLines.slice(0, 20).join('\n')}
              </pre>
              {result.enrichedLines.length > 20 && (
                <p className="text-sm text-gray-600 mt-3 italic">
                  ... y {result.enrichedLines.length - 20} líneas más
                </p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
