import * as XLSX from 'xlsx';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

export interface CodeToImport {
  code: string;
  description: string;
  type: 'P';
}

export interface ImportResult {
  success: boolean;
  totalProcessed: number;
  totalInserted: number;
  totalUpdated: number;
  errors: string[];
  duplicates: number;
}

export async function parseExcelFile(file: File): Promise<CodeToImport[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json<any[]>(firstSheet, { header: 1 });

        const codes: CodeToImport[] = [];
        const seenCodes = new Set<string>();

        for (let i = 1; i < rows.length; i++) {
          const row = rows[i];
          if (!row || row.length < 2) continue;

          const codeRaw = String(row[0] || '').trim();
          const description = String(row[1] || '').trim();

          if (!codeRaw || !description) continue;

          const code = codeRaw.padStart(6, '0');

          if (!/^\d{6}$/.test(code)) {
            console.warn(`Código inválido en fila ${i + 1}: ${codeRaw}`);
            continue;
          }

          if (seenCodes.has(code)) {
            console.warn(`Código duplicado en Excel: ${code}`);
            continue;
          }

          seenCodes.add(code);

          const type: 'P' = 'P';

          codes.push({ code, description, type });
        }

        resolve(codes);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => reject(new Error('Error al leer el archivo'));
    reader.readAsBinaryString(file);
  });
}

export async function importCodesToSupabase(codes: CodeToImport[]): Promise<ImportResult> {
  const result: ImportResult = {
    success: false,
    totalProcessed: codes.length,
    totalInserted: 0,
    totalUpdated: 0,
    errors: [],
    duplicates: 0
  };

  const { data: existingCodes } = await supabase
    .from('codes_dictionary')
    .select('code');

  const existingCodesSet = new Set(
    existingCodes?.map(c => c.code) || []
  );

  const codesToInsert: CodeToImport[] = [];
  const codesToUpdate: CodeToImport[] = [];

  for (const code of codes) {
    if (existingCodesSet.has(code.code)) {
      codesToUpdate.push(code);
      result.duplicates++;
    } else {
      codesToInsert.push(code);
    }
  }

  if (codesToInsert.length > 0) {
    const batchSize = 100;
    for (let i = 0; i < codesToInsert.length; i += batchSize) {
      const batch = codesToInsert.slice(i, i + batchSize);
      const { error } = await supabase
        .from('codes_dictionary')
        .insert(batch);

      if (error) {
        result.errors.push(`Error insertando batch ${i / batchSize + 1}: ${error.message}`);
      } else {
        result.totalInserted += batch.length;
      }
    }
  }

  if (codesToUpdate.length > 0) {
    for (const code of codesToUpdate) {
      const { error } = await supabase
        .from('codes_dictionary')
        .update({ description: code.description, type: code.type })
        .eq('code', code.code);

      if (error) {
        result.errors.push(`Error actualizando ${code.code}: ${error.message}`);
      } else {
        result.totalUpdated++;
      }
    }
  }

  result.success = result.errors.length === 0;

  return result;
}

export async function clearAllCodes(): Promise<{ success: boolean; error?: string }> {
  const { error } = await supabase
    .from('codes_dictionary')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000');

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}

export async function getCodesCount(): Promise<number> {
  const { count } = await supabase
    .from('codes_dictionary')
    .select('*', { count: 'exact', head: true });

  return count || 0;
}
