import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

export interface CodeInfo {
  code: string;
  description: string;
  type: 'P';
}

export interface EnrichmentResult {
  enrichedLines: string[];
  codigosNoEncontrados: Set<string>;
  totalProcesadas: number;
  totalPrestaciones: number;
  originalFileName: string;
}

/** Convierte a una sola línea, sin \r\n y sin tabs. Mantiene un solo espacio entre palabras internas. */
function toSingleLine(input: string): string {
  return input
    .replace(/[\r\n]+/g, ' ')
    .replace(/\t+/g, ' ')
    .replace(/\s\s+/g, ' ')
    .trim();
}

export async function loadCodesDictionary(): Promise<Map<string, CodeInfo>> {
  const { data, error } = await supabase
    .from('codes_dictionary')
    .select('code, description, type');

  if (error) {
    console.error('Error loading codes dictionary:', error);
    return new Map();
  }

  const dictionary = new Map<string, CodeInfo>();
  if (data) {
    data.forEach(item => {
      dictionary.set(item.code, {
        code: item.code,
        type: 'P',
        description: typeof item.description === 'string' ? item.description : ''
      });
    });
  }
  return dictionary;
}

/** Une columnas con EXACTAMENTE 3 espacios y agrega 1 espacio inicial. */
function joinWith3Spaces(cols: string[]): string {
  return ' ' + cols.join('   ');
}

export async function enrichFile(content: string, fileName: string): Promise<EnrichmentResult> {
  const dictionary = await loadCodesDictionary();

  const rawLines = content.split(/\r?\n/);
  const enrichedLines: string[] = [];
  const codigosNoEncontrados = new Set<string>();
  let totalPrestaciones = 0;

  for (const raw of rawLines) {
    if (raw === '') {
      // Línea vacía: respetamos formato (una línea vacía sin espacios)
      enrichedLines.push('');
      continue;
    }

    // Quitamos sólo fin de línea y trim para evitar que el primer token quede vacío
    const base = raw.replace(/\r?\n$/, '').trim();

    // Partimos por 2+ espacios (como vienen los TXT), para no romper números con un espacio interno
    const cols = base.split(/ {2,}/);

    if (cols.length < 3) {
      // Estructura rara: devolvemos con 1 espacio inicial y la línea tal cual
      enrichedLines.push(' ' + base);
      continue;
    }

    // Columna de código: tomamos los primeros 6 como venías haciendo
    const codigoCompleto = cols[2].trim();
    const codigo = codigoCompleto.substring(0, 6);

    const codeInfo = dictionary.get(codigo);

    if (codeInfo) {
      totalPrestaciones++;
      const typeOneLine = toSingleLine(codeInfo.type);
      const descOneLine = toSingleLine(codeInfo.description);

      // Rearmamos TODA la línea con EXACTAMENTE 3 espacios entre columnas
      const lineaBaseFormateada = joinWith3Spaces(cols);

      // Agregamos al final: 3 espacios + tipo + 3 espacios + descripción
      const lineaEnriquecida = `${lineaBaseFormateada}   ${typeOneLine}   ${descOneLine}`;
      enrichedLines.push(lineaEnriquecida);
    } else {
      // Aunque no encontremos descripción, NORMALIZAMOS separadores y 1 espacio inicial
      codigosNoEncontrados.add(codigo);
      enrichedLines.push(joinWith3Spaces(cols));
    }
  }

  return {
    enrichedLines,
    codigosNoEncontrados,
    totalProcesadas: rawLines.length,
    totalPrestaciones,
    originalFileName: fileName
  };
}
