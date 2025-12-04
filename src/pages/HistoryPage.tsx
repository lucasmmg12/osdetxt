import { useState, useEffect } from 'react';
import { Calendar, Filter, FileText, TrendingUp, CheckCircle, XCircle, Clock, ChevronDown, ChevronUp, Download } from 'lucide-react';
import { getActivityHistory, getFileProcessingHistory, getAdminOperationsHistory, getHistoryStats, HistoryFilters } from '../utils/activityLogger';
import * as XLSX from 'xlsx';

interface HistoryRecord {
  id: string;
  created_at: string;
  module?: string;
  action_type?: string;
  operation_type?: string;
  file_name?: string;
  record_count?: number;
  records_affected?: number;
  status?: string;
  success?: boolean;
  duration_ms?: number;
  processing_time_ms?: number;
  details?: any;
  operation_details?: any;
  error_message?: string;
  error_details?: string;
  changes_made?: number;
  total_amount?: number;
  unique_invoices?: number;
  target_table?: string;
}

export default function HistoryPage() {
  const [loading, setLoading] = useState(false);
  const [records, setRecords] = useState<HistoryRecord[]>([]);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [stats, setStats] = useState({ totalToday: 0, successfulToday: 0, errorsToday: 0, avgProcessingTime: 0 });
  const [filters, setFilters] = useState<HistoryFilters>({
    module: '',
    status: '',
    searchText: ''
  });
  const [viewMode, setViewMode] = useState<'all' | 'files' | 'admin'>('all');

  useEffect(() => {
    loadHistory();
    loadStats();
  }, [filters, viewMode]);

  const loadHistory = async () => {
    setLoading(true);
    try {
      let allRecords: HistoryRecord[] = [];

      if (viewMode === 'all' || viewMode === 'files') {
        const activityData = await getActivityHistory(filters, 50);
        const fileData = await getFileProcessingHistory(filters, 50);
        allRecords = [...activityData, ...fileData];
      }

      if (viewMode === 'all' || viewMode === 'admin') {
        const adminData = await getAdminOperationsHistory(filters, 50);
        allRecords = [...allRecords, ...adminData];
      }

      allRecords.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

      setRecords(allRecords);
    } catch (error) {
      console.error('Error loading history:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    const statsData = await getHistoryStats();
    setStats(statsData);
  };

  const toggleRow = (id: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedRows(newExpanded);
  };

  const getStatusBadge = (record: HistoryRecord) => {
    const isSuccess = record.status === 'success' || record.success === true;
    const isError = record.status === 'error' || record.success === false;

    if (isSuccess) {
      return (
        <span className="flex items-center space-x-1 text-green-600 bg-green-100 px-3 py-1 rounded-full text-sm font-semibold">
          <CheckCircle size={16} />
          <span>Exitoso</span>
        </span>
      );
    }

    if (isError) {
      return (
        <span className="flex items-center space-x-1 text-red-600 bg-red-100 px-3 py-1 rounded-full text-sm font-semibold">
          <XCircle size={16} />
          <span>Error</span>
        </span>
      );
    }

    return (
      <span className="flex items-center space-x-1 text-yellow-600 bg-yellow-100 px-3 py-1 rounded-full text-sm font-semibold">
        <Clock size={16} />
        <span>Advertencia</span>
      </span>
    );
  };

  const getModuleBadge = (module?: string) => {
    const moduleColors: Record<string, string> = {
      process: 'bg-blue-100 text-blue-800',
      enrichment: 'bg-purple-100 text-purple-800',
      admin: 'bg-orange-100 text-orange-800'
    };

    const moduleNames: Record<string, string> = {
      process: 'Corrimiento',
      enrichment: 'Enriquecimiento',
      admin: 'Admin'
    };

    if (!module) return null;

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${moduleColors[module] || 'bg-gray-100 text-gray-800'}`}>
        {moduleNames[module] || module}
      </span>
    );
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat('es-AR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).format(date);
  };

  const getActionLabel = (record: HistoryRecord) => {
    if (record.action_type) {
      const actionLabels: Record<string, string> = {
        file_upload: 'Carga de Archivo',
        export_txt: 'Exportar TXT',
        export_xlsx: 'Exportar XLSX'
      };
      return actionLabels[record.action_type] || record.action_type;
    }

    if (record.operation_type) {
      const operationLabels: Record<string, string> = {
        import_codes: 'Importar Códigos',
        add_code: 'Agregar Código',
        update_code: 'Actualizar Código',
        delete_code: 'Eliminar Código',
        clear_all: 'Eliminar Todos'
      };
      return operationLabels[record.operation_type] || record.operation_type;
    }

    return 'Operación Desconocida';
  };

  const exportToExcel = () => {
    const exportData = records.map(record => ({
      'Fecha/Hora': formatDate(record.created_at),
      'Módulo': record.module || 'Admin',
      'Operación': getActionLabel(record),
      'Archivo': record.file_name || '-',
      'Registros': record.record_count || record.records_affected || 0,
      'Estado': record.status === 'success' || record.success ? 'Exitoso' : 'Error',
      'Duración (ms)': record.duration_ms || record.processing_time_ms || '-',
      'Cambios': record.changes_made || '-',
      'Total': record.total_amount ? `$${record.total_amount}` : '-',
      'Error': record.error_message || record.error_details || '-'
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Historial');

    const fileName = `historial_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-r from-[#61892F] to-[#86C232] rounded-xl shadow-xl p-8 text-white">
        <h2 className="text-3xl font-bold mb-4">Historial de Actividades</h2>
        <p className="text-lg opacity-90">
          Registro completo de todas las operaciones realizadas en la plataforma
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-[#86C232]">
          <div className="flex items-center justify-between mb-2">
            <FileText size={32} className="text-[#86C232]" />
            <TrendingUp size={24} className="text-gray-400" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.totalToday}</p>
          <p className="text-sm text-gray-600 mt-1">Operaciones Hoy</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500">
          <div className="flex items-center justify-between mb-2">
            <CheckCircle size={32} className="text-green-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.successfulToday}</p>
          <p className="text-sm text-gray-600 mt-1">Exitosas</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-red-500">
          <div className="flex items-center justify-between mb-2">
            <XCircle size={32} className="text-red-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.errorsToday}</p>
          <p className="text-sm text-gray-600 mt-1">Con Errores</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500">
          <div className="flex items-center justify-between mb-2">
            <Clock size={32} className="text-blue-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats.avgProcessingTime}</p>
          <p className="text-sm text-gray-600 mt-1">Tiempo Promedio (ms)</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6 border-2 border-gray-200">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <Filter size={24} className="text-[#86C232]" />
            <h3 className="text-xl font-bold text-gray-900">Filtros</h3>
          </div>
          <button
            onClick={exportToExcel}
            className="flex items-center space-x-2 bg-[#86C232] text-white px-4 py-2 rounded-lg font-semibold hover:bg-[#61892F] transition-all"
          >
            <Download size={18} />
            <span>Exportar Excel</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Vista</label>
            <select
              value={viewMode}
              onChange={(e) => setViewMode(e.target.value as 'all' | 'files' | 'admin')}
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-[#86C232] focus:outline-none"
            >
              <option value="all">Todas las Operaciones</option>
              <option value="files">Solo Archivos</option>
              <option value="admin">Solo Admin</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Módulo</label>
            <select
              value={filters.module || ''}
              onChange={(e) => setFilters({ ...filters, module: e.target.value || undefined })}
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-[#86C232] focus:outline-none"
            >
              <option value="">Todos</option>
              <option value="process">Corrimiento</option>
              <option value="enrichment">Enriquecimiento</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Estado</label>
            <select
              value={filters.status || ''}
              onChange={(e) => setFilters({ ...filters, status: e.target.value || undefined })}
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-[#86C232] focus:outline-none"
            >
              <option value="">Todos</option>
              <option value="success">Exitoso</option>
              <option value="error">Error</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Buscar</label>
            <input
              type="text"
              placeholder="Nombre de archivo..."
              value={filters.searchText || ''}
              onChange={(e) => setFilters({ ...filters, searchText: e.target.value || undefined })}
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-[#86C232] focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg border-2 border-gray-200">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#86C232] border-t-transparent"></div>
          </div>
        ) : records.length === 0 ? (
          <div className="text-center py-16 text-gray-500">
            <Calendar size={48} className="mx-auto mb-4 text-gray-400" />
            <p className="text-lg">No hay registros para mostrar</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#86C232] text-white">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Fecha/Hora</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Módulo</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Operación</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Archivo</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Registros</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Estado</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Duración</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold">Detalles</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {records.map((record) => (
                  <>
                    <tr
                      key={record.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {formatDate(record.created_at)}
                      </td>
                      <td className="px-4 py-3">
                        {getModuleBadge(record.module)}
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">
                        {getActionLabel(record)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {record.file_name || '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 font-semibold">
                        {record.record_count || record.records_affected || 0}
                      </td>
                      <td className="px-4 py-3">
                        {getStatusBadge(record)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {record.duration_ms || record.processing_time_ms ? `${record.duration_ms || record.processing_time_ms}ms` : '-'}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => toggleRow(record.id)}
                          className="text-[#86C232] hover:text-[#61892F]"
                        >
                          {expandedRows.has(record.id) ? (
                            <ChevronUp size={20} />
                          ) : (
                            <ChevronDown size={20} />
                          )}
                        </button>
                      </td>
                    </tr>
                    {expandedRows.has(record.id) && (
                      <tr>
                        <td colSpan={8} className="px-4 py-4 bg-gray-50">
                          <div className="space-y-2">
                            {record.changes_made !== undefined && (
                              <p className="text-sm"><span className="font-semibold">Cambios realizados:</span> {record.changes_made}</p>
                            )}
                            {record.total_amount && (
                              <p className="text-sm"><span className="font-semibold">Total importe:</span> ${record.total_amount.toLocaleString('es-AR', { minimumFractionDigits: 2 })}</p>
                            )}
                            {record.unique_invoices && (
                              <p className="text-sm"><span className="font-semibold">Facturas únicas:</span> {record.unique_invoices}</p>
                            )}
                            {record.target_table && (
                              <p className="text-sm"><span className="font-semibold">Tabla afectada:</span> {record.target_table}</p>
                            )}
                            {(record.details || record.operation_details) && (
                              <div>
                                <p className="text-sm font-semibold mb-1">Detalles:</p>
                                <pre className="text-xs bg-white p-3 rounded border border-gray-200 overflow-x-auto">
                                  {JSON.stringify(record.details || record.operation_details, null, 2)}
                                </pre>
                              </div>
                            )}
                            {(record.error_message || record.error_details) && (
                              <div className="bg-red-50 border-l-4 border-red-500 p-3 rounded">
                                <p className="text-sm font-semibold text-red-800 mb-1">Error:</p>
                                <p className="text-sm text-red-700">{record.error_message || record.error_details}</p>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
