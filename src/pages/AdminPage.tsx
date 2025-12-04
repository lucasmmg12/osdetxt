import { useState, useRef, useEffect } from 'react';
import { Upload, Database, Trash2, AlertCircle, CheckCircle, Info, Plus, CreditCard as Edit2, X } from 'lucide-react';
import { parseExcelFile, importCodesToSupabase, clearAllCodes, getCodesCount, CodeToImport, ImportResult } from '../utils/codesImporter';
import { getAllDateShiftCodes, getDateShiftCodesCount, addDateShiftCode, updateDateShiftCode, deleteDateShiftCode, DateShiftCode } from '../utils/dateShiftCodesManager';
import { logAdminOperation } from '../utils/activityLogger';

export default function AdminPage() {
  const [loading, setLoading] = useState(false);
  const [parsedCodes, setParsedCodes] = useState<CodeToImport[]>([]);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [currentCount, setCurrentCount] = useState<number>(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [dateShiftCodes, setDateShiftCodes] = useState<DateShiftCode[]>([]);
  const [dateShiftCount, setDateShiftCount] = useState<number>(0);
  const [editingCode, setEditingCode] = useState<DateShiftCode | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCode, setNewCode] = useState('');
  const [newDescription, setNewDescription] = useState('');

  useEffect(() => {
    loadCurrentCount();
    loadDateShiftCodes();
  }, []);

  const loadCurrentCount = async () => {
    const count = await getCodesCount();
    setCurrentCount(count);
  };

  const loadDateShiftCodes = async () => {
    const codes = await getAllDateShiftCodes();
    const count = await getDateShiftCodesCount();
    setDateShiftCodes(codes);
    setDateShiftCount(count);
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setImportResult(null);
    try {
      const codes = await parseExcelFile(file);
      setParsedCodes(codes);
      alert(`✅ Archivo parseado correctamente. ${codes.length} códigos listos para importar.`);
    } catch (error) {
      alert('❌ Error al parsear el archivo. Verifica el formato.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async () => {
    if (parsedCodes.length === 0) {
      alert('Primero carga un archivo Excel');
      return;
    }

    const confirm = window.confirm(
      `¿Confirmas la importación de ${parsedCodes.length} códigos?\n\n` +
      `- Códigos nuevos: Se insertarán\n` +
      `- Códigos existentes: Se actualizarán`
    );

    if (!confirm) return;

    setLoading(true);
    try {
      const result = await importCodesToSupabase(parsedCodes);
      setImportResult(result);
      await loadCurrentCount();
      setParsedCodes([]);

      await logAdminOperation({
        operation_type: 'import_codes',
        target_table: 'codes_dictionary',
        records_affected: result.totalInserted + result.totalUpdated,
        operation_details: {
          total_processed: result.totalProcessed,
          inserted: result.totalInserted,
          updated: result.totalUpdated,
          duplicates: result.duplicates,
          errors_count: result.errors.length
        },
        success: result.success,
        error_message: result.errors.length > 0 ? result.errors.join('; ') : undefined
      });
    } catch (error) {
      await logAdminOperation({
        operation_type: 'import_codes',
        target_table: 'codes_dictionary',
        records_affected: 0,
        success: false,
        error_message: error instanceof Error ? error.message : 'Error desconocido'
      });

      alert('Error durante la importación');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleClearAll = async () => {
    const confirm = window.confirm(
      '⚠️ ADVERTENCIA: Esta acción eliminará TODOS los códigos de la base de datos.\n\n' +
      '¿Estás seguro de continuar?'
    );

    if (!confirm) return;

    const doubleConfirm = window.confirm(
      '⚠️ ÚLTIMA CONFIRMACIÓN: Se eliminarán todos los códigos.\n\n' +
      'Escribe "ELIMINAR" para confirmar'
    );

    if (!doubleConfirm) return;

    setLoading(true);
    const previousCount = currentCount;
    try {
      const result = await clearAllCodes();
      if (result.success) {
        alert('✅ Todos los códigos han sido eliminados');
        await loadCurrentCount();
        setImportResult(null);
        setParsedCodes([]);

        await logAdminOperation({
          operation_type: 'clear_all',
          target_table: 'codes_dictionary',
          records_affected: previousCount,
          success: true
        });
      } else {
        alert(`❌ Error: ${result.error}`);

        await logAdminOperation({
          operation_type: 'clear_all',
          target_table: 'codes_dictionary',
          records_affected: 0,
          success: false,
          error_message: result.error
        });
      }
    } catch (error) {
      await logAdminOperation({
        operation_type: 'clear_all',
        target_table: 'codes_dictionary',
        records_affected: 0,
        success: false,
        error_message: error instanceof Error ? error.message : 'Error desconocido'
      });

      alert('Error al eliminar códigos');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddDateShiftCode = async () => {
    if (!newCode.trim() || !newDescription.trim()) {
      alert('Por favor completa todos los campos');
      return;
    }

    setLoading(true);
    try {
      const result = await addDateShiftCode(newCode.trim(), newDescription.trim());
      if (result.success) {
        alert('✅ Código agregado exitosamente');
        setNewCode('');
        setNewDescription('');
        setShowAddForm(false);
        await loadDateShiftCodes();

        await logAdminOperation({
          operation_type: 'add_code',
          target_table: 'date_shift_codes',
          records_affected: 1,
          operation_details: { code: newCode.trim(), description: newDescription.trim() },
          success: true
        });
      } else {
        alert(`❌ Error: ${result.error}`);

        await logAdminOperation({
          operation_type: 'add_code',
          target_table: 'date_shift_codes',
          records_affected: 0,
          success: false,
          error_message: result.error
        });
      }
    } catch (error) {
      await logAdminOperation({
        operation_type: 'add_code',
        target_table: 'date_shift_codes',
        records_affected: 0,
        success: false,
        error_message: error instanceof Error ? error.message : 'Error desconocido'
      });

      alert('Error al agregar código');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateDateShiftCode = async () => {
    if (!editingCode || !editingCode.code.trim() || !editingCode.description.trim()) {
      alert('Por favor completa todos los campos');
      return;
    }

    setLoading(true);
    try {
      const result = await updateDateShiftCode(editingCode.id!, editingCode.code.trim(), editingCode.description.trim());
      if (result.success) {
        alert('✅ Código actualizado exitosamente');
        setEditingCode(null);
        await loadDateShiftCodes();

        await logAdminOperation({
          operation_type: 'update_code',
          target_table: 'date_shift_codes',
          records_affected: 1,
          operation_details: { id: editingCode.id, code: editingCode.code, description: editingCode.description },
          success: true
        });
      } else {
        alert(`❌ Error: ${result.error}`);

        await logAdminOperation({
          operation_type: 'update_code',
          target_table: 'date_shift_codes',
          records_affected: 0,
          success: false,
          error_message: result.error
        });
      }
    } catch (error) {
      await logAdminOperation({
        operation_type: 'update_code',
        target_table: 'date_shift_codes',
        records_affected: 0,
        success: false,
        error_message: error instanceof Error ? error.message : 'Error desconocido'
      });

      alert('Error al actualizar código');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDateShiftCode = async (id: string, code: string) => {
    const confirm = window.confirm(`¿Confirmas eliminar el código ${code}?`);
    if (!confirm) return;

    setLoading(true);
    try {
      const result = await deleteDateShiftCode(id);
      if (result.success) {
        alert('✅ Código eliminado exitosamente');
        await loadDateShiftCodes();

        await logAdminOperation({
          operation_type: 'delete_code',
          target_table: 'date_shift_codes',
          records_affected: 1,
          operation_details: { id, code },
          success: true
        });
      } else {
        alert(`❌ Error: ${result.error}`);

        await logAdminOperation({
          operation_type: 'delete_code',
          target_table: 'date_shift_codes',
          records_affected: 0,
          success: false,
          error_message: result.error
        });
      }
    } catch (error) {
      await logAdminOperation({
        operation_type: 'delete_code',
        target_table: 'date_shift_codes',
        records_affected: 0,
        success: false,
        error_message: error instanceof Error ? error.message : 'Error desconocido'
      });

      alert('Error al eliminar código');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-r from-[#61892F] to-[#86C232] rounded-xl shadow-xl p-8 text-white">
        <h2 className="text-3xl font-bold mb-4">Administración de Códigos</h2>
        <p className="text-lg opacity-90">
          Gestiona los códigos de corrimiento de fechas y del diccionario general
        </p>
      </div>

      <div className="bg-gradient-to-br from-[#61892F] to-[#86C232] rounded-xl shadow-2xl p-8 text-white border-4 border-[#4a6b22]">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <Database size={40} className="animate-pulse" />
            <h3 className="text-3xl font-bold">CÓDIGOS DE CORRIMIENTO DE FECHAS</h3>
          </div>
          <div className="text-center bg-white text-[#86C232] rounded-lg px-6 py-3">
            <p className="text-4xl font-black">{dateShiftCount}</p>
            <p className="text-xs font-semibold">Códigos Activos</p>
          </div>
        </div>

        <div className="bg-white bg-opacity-10 rounded-lg p-4 mb-4">
          <p className="text-sm leading-relaxed">
            Estos códigos controlan qué líneas desencadenan el corrimiento de fechas en el procesamiento de archivos. Solo las líneas con estos códigos sumarán días a la fecha de la línea siguiente.
          </p>
        </div>

        <div className="bg-white rounded-lg p-6 text-gray-800">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-xl font-bold text-[#86C232]">Listado de Códigos</h4>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="flex items-center space-x-2 bg-[#86C232] text-white px-4 py-2 rounded-lg font-semibold hover:bg-[#61892F] transition-all"
            >
              <Plus size={20} />
              <span>Agregar Código</span>
            </button>
          </div>

          {showAddForm && (
            <div className="bg-green-50 border-2 border-green-500 rounded-lg p-4 mb-4">
              <h5 className="font-bold text-green-800 mb-3">Nuevo Código</h5>
              <div className="grid grid-cols-2 gap-4 mb-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Código (6 dígitos)</label>
                  <input
                    type="text"
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    maxLength={6}
                    placeholder="400101"
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-green-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Descripción</label>
                  <input
                    type="text"
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    placeholder="Descripción del código"
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-green-500 focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={handleAddDateShiftCode}
                  disabled={loading}
                  className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 transition-all disabled:opacity-50"
                >
                  <CheckCircle size={18} />
                  <span>Guardar</span>
                </button>
                <button
                  onClick={() => {
                    setShowAddForm(false);
                    setNewCode('');
                    setNewDescription('');
                  }}
                  className="flex items-center space-x-2 bg-gray-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-gray-600 transition-all"
                >
                  <X size={18} />
                  <span>Cancelar</span>
                </button>
              </div>
            </div>
          )}

          <div className="max-h-96 overflow-y-auto">
            <table className="w-full">
              <thead className="bg-gray-100 sticky top-0">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-bold text-gray-700">Código</th>
                  <th className="px-4 py-3 text-left text-sm font-bold text-gray-700">Descripción</th>
                  <th className="px-4 py-3 text-center text-sm font-bold text-gray-700">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {dateShiftCodes.map((code) => (
                  <tr key={code.id} className="hover:bg-gray-50">
                    {editingCode?.id === code.id ? (
                      <>
                        <td className="px-4 py-3">
                          <input
                            type="text"
                            value={editingCode?.code || ''}
                            onChange={(e) => editingCode && setEditingCode({ ...editingCode, code: e.target.value })}
                            maxLength={6}
                            className="w-full px-2 py-1 border-2 border-blue-500 rounded focus:outline-none"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="text"
                            value={editingCode?.description || ''}
                            onChange={(e) => editingCode && setEditingCode({ ...editingCode, description: e.target.value })}
                            className="w-full px-2 py-1 border-2 border-blue-500 rounded focus:outline-none"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center space-x-2">
                            <button
                              onClick={handleUpdateDateShiftCode}
                              disabled={loading}
                              className="text-green-600 hover:text-green-800 disabled:opacity-50"
                              title="Guardar"
                            >
                              <CheckCircle size={20} />
                            </button>
                            <button
                              onClick={() => setEditingCode(null)}
                              className="text-gray-600 hover:text-gray-800"
                              title="Cancelar"
                            >
                              <X size={20} />
                            </button>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-4 py-3 font-mono font-bold text-[#86C232]">{code.code}</td>
                        <td className="px-4 py-3 text-gray-700">{code.description}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center space-x-3">
                            <button
                              onClick={() => setEditingCode(code)}
                              className="text-blue-600 hover:text-blue-800"
                              title="Editar"
                            >
                              <Edit2 size={18} />
                            </button>
                            <button
                              onClick={() => handleDeleteDateShiftCode(code.id!, code.code)}
                              disabled={loading}
                              className="text-red-600 hover:text-red-800 disabled:opacity-50"
                              title="Eliminar"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            {dateShiftCodes.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No hay códigos de corrimiento de fechas configurados
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="border-t-4 border-gray-300 pt-8">
        <h3 className="text-2xl font-bold text-white mb-4">DICCIONARIO GENERAL DE CÓDIGOS (Para Enriquecimiento)</h3>
        <p className="text-white mb-6">
          Estos códigos se utilizan exclusivamente para agregar descripciones a los archivos procesados. No afectan el corrimiento de fechas.
        </p>
      </div>

      <div className="bg-gradient-to-br from-[#61892F] to-[#86C232] rounded-xl shadow-2xl p-8 text-white border-4 border-[#4a6b22]">
        <div className="flex items-center justify-center space-x-3 mb-4">
          <Database size={40} className="animate-pulse" />
          <h3 className="text-3xl font-bold">CÓDIGOS EN BASE DE DATOS</h3>
        </div>
        <div className="text-center">
          <p className="text-5xl font-black tracking-tight">
            {currentCount}
          </p>
          <p className="text-sm mt-3 opacity-90">
            Total de códigos registrados
          </p>
        </div>
      </div>

      <div className="bg-blue-50 border-l-4 border-blue-500 rounded-xl shadow-lg p-6">
        <div className="flex items-start space-x-3">
          <Info size={24} className="text-blue-600 flex-shrink-0 mt-1" />
          <div>
            <h3 className="text-lg font-bold text-blue-800 mb-2">Formato del Archivo Excel</h3>
            <p className="text-blue-700 mb-2">El archivo debe tener la siguiente estructura:</p>
            <ul className="list-disc list-inside text-blue-700 space-y-1">
              <li><strong>Columna A:</strong> Código (6 dígitos numéricos, ej: 400101)</li>
              <li><strong>Columna B:</strong> Descripción (texto)</li>
              <li><strong>Fila 1:</strong> Encabezados (se ignoran)</li>
              <li><strong>Tipo:</strong> Automático (todos los códigos son tipo P)</li>
            </ul>
            <p className="text-blue-700 mt-3 text-sm italic">
              Los códigos duplicados en el archivo serán ignorados. Los códigos ya existentes en la base de datos se actualizarán.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-8 border-2 border-gray-200">
          <h3 className="text-2xl font-bold text-[#86C232] mb-6">1. Cargar Archivo Excel</h3>

          <input
            ref={fileInputRef}
            type="file"
            accept=".xls,.xlsx"
            onChange={handleFileSelect}
            className="hidden"
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
            className="w-full flex items-center justify-center space-x-3 bg-[#86C232] text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-[#61892F] transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Upload size={24} />
            <span>{loading ? 'Procesando...' : 'Seleccionar Archivo'}</span>
          </button>

          {parsedCodes.length > 0 && (
            <div className="mt-4 p-4 bg-green-50 border-l-4 border-green-500 rounded">
              <p className="text-green-800 font-semibold">
                ✅ {parsedCodes.length} códigos parseados correctamente
              </p>
              <p className="text-green-700 text-sm mt-1">
                Prestaciones: {parsedCodes.filter(c => c.type === 'P').length}
              </p>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-lg p-8 border-2 border-gray-200">
          <h3 className="text-2xl font-bold text-[#86C232] mb-6">2. Importar a Base de Datos</h3>

          <button
            onClick={handleImport}
            disabled={loading || parsedCodes.length === 0}
            className="w-full flex items-center justify-center space-x-3 bg-[#86C232] text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-[#61892F] transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Database size={24} />
            <span>{loading ? 'Importando...' : 'Importar Códigos'}</span>
          </button>

          {importResult && (
            <div className={`mt-4 p-4 border-l-4 rounded ${
              importResult.success
                ? 'bg-green-50 border-green-500'
                : 'bg-red-50 border-red-500'
            }`}>
              <div className="flex items-start space-x-2">
                {importResult.success ? (
                  <CheckCircle size={20} className="text-green-600 flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle size={20} className="text-red-600 flex-shrink-0 mt-0.5" />
                )}
                <div className="flex-1">
                  <p className={`font-semibold ${
                    importResult.success ? 'text-green-800' : 'text-red-800'
                  }`}>
                    {importResult.success ? '✅ Importación completada' : '❌ Importación con errores'}
                  </p>
                  <ul className={`text-sm mt-2 space-y-1 ${
                    importResult.success ? 'text-green-700' : 'text-red-700'
                  }`}>
                    <li>• Procesados: {importResult.totalProcessed}</li>
                    <li>• Insertados: {importResult.totalInserted}</li>
                    <li>• Actualizados: {importResult.totalUpdated}</li>
                    <li>• Duplicados: {importResult.duplicates}</li>
                    {importResult.errors.length > 0 && (
                      <li className="text-red-600 font-semibold">• Errores: {importResult.errors.length}</li>
                    )}
                  </ul>
                  {importResult.errors.length > 0 && (
                    <div className="mt-2 text-xs text-red-600 max-h-32 overflow-y-auto">
                      {importResult.errors.map((err, i) => (
                        <div key={i}>• {err}</div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-red-50 border-l-4 border-red-500 rounded-xl shadow-lg p-6">
        <div className="flex items-start space-x-3">
          <AlertCircle size={24} className="text-red-600 flex-shrink-0 mt-1" />
          <div className="flex-1">
            <h3 className="text-lg font-bold text-red-800 mb-2">Zona Peligrosa</h3>
            <p className="text-red-700 mb-4">
              Esta acción eliminará PERMANENTEMENTE todos los códigos de la base de datos.
            </p>
            <button
              onClick={handleClearAll}
              disabled={loading}
              className="flex items-center space-x-2 bg-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-red-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Trash2 size={20} />
              <span>Eliminar Todos los Códigos</span>
            </button>
          </div>
        </div>
      </div>

      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 shadow-2xl">
            <div className="flex items-center space-x-4">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#86C232] border-t-transparent"></div>
              <span className="text-xl font-semibold text-[#86C232]">Procesando...</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
