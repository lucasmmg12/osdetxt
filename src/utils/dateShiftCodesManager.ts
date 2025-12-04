import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

export interface DateShiftCode {
  id?: string;
  code: string;
  description: string;
  created_at?: string;
  updated_at?: string;
}

export interface DateShiftCodeResult {
  success: boolean;
  error?: string;
}

export async function getAllDateShiftCodes(): Promise<DateShiftCode[]> {
  const { data, error } = await supabase
    .from('date_shift_codes')
    .select('*')
    .order('code', { ascending: true });

  if (error) {
    console.error('Error loading date shift codes:', error);
    return [];
  }

  return data || [];
}

export async function getDateShiftCodesCount(): Promise<number> {
  const { count } = await supabase
    .from('date_shift_codes')
    .select('*', { count: 'exact', head: true });

  return count || 0;
}

export async function addDateShiftCode(code: string, description: string): Promise<DateShiftCodeResult> {
  if (!/^\d{6}$/.test(code)) {
    return { success: false, error: 'El código debe tener exactamente 6 dígitos' };
  }

  if (!description.trim()) {
    return { success: false, error: 'La descripción no puede estar vacía' };
  }

  const { error } = await supabase
    .from('date_shift_codes')
    .insert({ code, description });

  if (error) {
    if (error.code === '23505') {
      return { success: false, error: 'El código ya existe' };
    }
    return { success: false, error: error.message };
  }

  return { success: true };
}

export async function updateDateShiftCode(id: string, code: string, description: string): Promise<DateShiftCodeResult> {
  if (!/^\d{6}$/.test(code)) {
    return { success: false, error: 'El código debe tener exactamente 6 dígitos' };
  }

  if (!description.trim()) {
    return { success: false, error: 'La descripción no puede estar vacía' };
  }

  const { error } = await supabase
    .from('date_shift_codes')
    .update({ code, description, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    if (error.code === '23505') {
      return { success: false, error: 'El código ya existe' };
    }
    return { success: false, error: error.message };
  }

  return { success: true };
}

export async function deleteDateShiftCode(id: string): Promise<DateShiftCodeResult> {
  const { error } = await supabase
    .from('date_shift_codes')
    .delete()
    .eq('id', id);

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}
