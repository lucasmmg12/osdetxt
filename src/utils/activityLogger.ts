import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

export interface ActivityLog {
  module: 'process' | 'enrichment' | 'admin';
  action_type: string;
  file_name?: string;
  record_count?: number;
  status: 'success' | 'error' | 'warning';
  duration_ms?: number;
  details?: Record<string, any>;
  error_message?: string;
}

export interface FileProcessingLog {
  file_name: string;
  file_size?: number;
  module: 'process' | 'enrichment';
  processing_type: 'date_shift' | 'enrich';
  input_records: number;
  output_records: number;
  changes_made: number;
  total_amount?: number;
  unique_invoices?: number;
  codes_not_found?: string[];
  processing_time_ms: number;
  status: 'success' | 'error';
  error_details?: string;
}

export interface AdminOperationLog {
  operation_type: 'import_codes' | 'add_code' | 'update_code' | 'delete_code' | 'clear_all';
  target_table: 'codes_dictionary' | 'date_shift_codes';
  records_affected: number;
  operation_details?: Record<string, any>;
  success: boolean;
  error_message?: string;
}

export async function logActivity(log: ActivityLog): Promise<void> {
  try {
    const { error } = await supabase
      .from('activity_history')
      .insert({
        module: log.module,
        action_type: log.action_type,
        file_name: log.file_name,
        record_count: log.record_count || 0,
        status: log.status,
        duration_ms: log.duration_ms,
        details: log.details,
        error_message: log.error_message
      });

    if (error) {
      console.error('Error logging activity:', error);
    }
  } catch (err) {
    console.error('Failed to log activity:', err);
  }
}

export async function logFileProcessing(log: FileProcessingLog): Promise<void> {
  try {
    const { error } = await supabase
      .from('file_processing_history')
      .insert({
        file_name: log.file_name,
        file_size: log.file_size,
        module: log.module,
        processing_type: log.processing_type,
        input_records: log.input_records,
        output_records: log.output_records,
        changes_made: log.changes_made,
        total_amount: log.total_amount,
        unique_invoices: log.unique_invoices,
        codes_not_found: log.codes_not_found,
        processing_time_ms: log.processing_time_ms,
        status: log.status,
        error_details: log.error_details
      });

    if (error) {
      console.error('Error logging file processing:', error);
    }
  } catch (err) {
    console.error('Failed to log file processing:', err);
  }
}

export async function logAdminOperation(log: AdminOperationLog): Promise<void> {
  try {
    const { error } = await supabase
      .from('admin_operations_history')
      .insert({
        operation_type: log.operation_type,
        target_table: log.target_table,
        records_affected: log.records_affected,
        operation_details: log.operation_details,
        success: log.success,
        error_message: log.error_message
      });

    if (error) {
      console.error('Error logging admin operation:', error);
    }
  } catch (err) {
    console.error('Failed to log admin operation:', err);
  }
}

export async function logExport(
  module: 'process' | 'enrichment',
  exportType: 'txt' | 'xlsx',
  fileName: string,
  recordCount: number
): Promise<void> {
  await logActivity({
    module,
    action_type: `export_${exportType}`,
    file_name: fileName,
    record_count: recordCount,
    status: 'success',
    details: { export_type: exportType }
  });
}

export interface HistoryFilters {
  startDate?: string;
  endDate?: string;
  module?: string;
  actionType?: string;
  status?: string;
  searchText?: string;
}

export async function getActivityHistory(filters: HistoryFilters = {}, limit = 100) {
  try {
    let query = supabase
      .from('activity_history')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (filters.startDate) {
      query = query.gte('created_at', filters.startDate);
    }
    if (filters.endDate) {
      query = query.lte('created_at', filters.endDate);
    }
    if (filters.module) {
      query = query.eq('module', filters.module);
    }
    if (filters.actionType) {
      query = query.eq('action_type', filters.actionType);
    }
    if (filters.status) {
      query = query.eq('status', filters.status);
    }
    if (filters.searchText) {
      query = query.or(`file_name.ilike.%${filters.searchText}%,error_message.ilike.%${filters.searchText}%`);
    }

    const { data, error } = await query;

    if (error) throw error;
    return data || [];
  } catch (err) {
    console.error('Error fetching activity history:', err);
    return [];
  }
}

export async function getFileProcessingHistory(filters: HistoryFilters = {}, limit = 100) {
  try {
    let query = supabase
      .from('file_processing_history')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (filters.startDate) {
      query = query.gte('created_at', filters.startDate);
    }
    if (filters.endDate) {
      query = query.lte('created_at', filters.endDate);
    }
    if (filters.module) {
      query = query.eq('module', filters.module);
    }
    if (filters.status) {
      query = query.eq('status', filters.status);
    }
    if (filters.searchText) {
      query = query.ilike('file_name', `%${filters.searchText}%`);
    }

    const { data, error } = await query;

    if (error) throw error;
    return data || [];
  } catch (err) {
    console.error('Error fetching file processing history:', err);
    return [];
  }
}

export async function getAdminOperationsHistory(filters: HistoryFilters = {}, limit = 100) {
  try {
    let query = supabase
      .from('admin_operations_history')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (filters.startDate) {
      query = query.gte('created_at', filters.startDate);
    }
    if (filters.endDate) {
      query = query.lte('created_at', filters.endDate);
    }

    const { data, error } = await query;

    if (error) throw error;
    return data || [];
  } catch (err) {
    console.error('Error fetching admin operations history:', err);
    return [];
  }
}

export async function getHistoryStats() {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayStr = today.toISOString();

    const [activityData, processingData, adminData] = await Promise.all([
      supabase.from('activity_history').select('status').gte('created_at', todayStr),
      supabase.from('file_processing_history').select('status, processing_time_ms').gte('created_at', todayStr),
      supabase.from('admin_operations_history').select('success').gte('created_at', todayStr)
    ]);

    const totalToday =
      (activityData.data?.length || 0) +
      (processingData.data?.length || 0) +
      (adminData.data?.length || 0);

    const successfulToday =
      (activityData.data?.filter(a => a.status === 'success').length || 0) +
      (processingData.data?.filter(p => p.status === 'success').length || 0) +
      (adminData.data?.filter(a => a.success).length || 0);

    const errorsToday = totalToday - successfulToday;

    const avgProcessingTime = processingData.data && processingData.data.length > 0
      ? Math.round(
          processingData.data.reduce((sum, p) => sum + (p.processing_time_ms || 0), 0) /
          processingData.data.length
        )
      : 0;

    return {
      totalToday,
      successfulToday,
      errorsToday,
      avgProcessingTime
    };
  } catch (err) {
    console.error('Error fetching history stats:', err);
    return {
      totalToday: 0,
      successfulToday: 0,
      errorsToday: 0,
      avgProcessingTime: 0
    };
  }
}
