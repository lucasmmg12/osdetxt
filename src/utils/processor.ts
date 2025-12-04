import { ProcessingChange, ProcessingResult } from '../types';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

let CODIGOS_DESCRIPCIONES: Record<string, string> = {};
let CODIGOS_INTERES = new Set<string>();
let codesLoaded = false;

async function loadCodesFromDatabase(): Promise<void> {
  if (codesLoaded) return;

  try {
    const { data: codes, error } = await supabase
      .from('date_shift_codes')
      .select('code, description');

    if (error) throw error;

    if (codes && codes.length > 0) {
      CODIGOS_DESCRIPCIONES = {};
      codes.forEach(codeItem => {
        CODIGOS_DESCRIPCIONES[codeItem.code] = codeItem.description;
      });
      CODIGOS_INTERES = new Set(Object.keys(CODIGOS_DESCRIPCIONES));
      codesLoaded = true;
    }
  } catch (error) {
    console.error('Error loading codes from database:', error);
  }
}

function sumarDias(fechaStr: string, dias: number): string {
  try {
    const dia = parseInt(fechaStr.substring(0, 2), 10);
    const mes = parseInt(fechaStr.substring(2, 4), 10) - 1;
    const anio = parseInt(fechaStr.substring(4, 6), 10) + 2000;

    const fecha = new Date(anio, mes, dia);
    fecha.setDate(fecha.getDate() + dias);

    const nuevoDia = String(fecha.getDate()).padStart(2, '0');
    const nuevoMes = String(fecha.getMonth() + 1).padStart(2, '0');
    const nuevoAnio = String(fecha.getFullYear()).substring(2, 4);

    return `${nuevoDia}${nuevoMes}${nuevoAnio}`;
  } catch {
    return fechaStr;
  }
}

function reconstruirLinea(campos: string[], separadores: string[]): string {
  let nueva = "";
  for (let i = 0; i < campos.length; i++) {
    nueva += campos[i];
    if (i < separadores.length) {
      nueva += separadores[i];
    }
  }
  return nueva;
}

function convertirImporte(importeStr: string): number {
  try {
    const importeInt = parseInt(importeStr, 10);
    return importeInt / 100.0;
  } catch {
    return 0.0;
  }
}

export async function processFile(content: string, fileName: string): Promise<ProcessingResult> {
  await loadCodesFromDatabase();
  const lineas = content.split('\n');
  const nuevas = [...lineas];
  const cambios: ProcessingChange[] = [];
  let totalImportes = 0.0;
  const facturasSet = new Set<string>();
  const fechasCalculadas = new Map<string, string>();

  for (let i = 0; i < lineas.length - 1; i++) {
    const actual = lineas[i].replace(/\r?\n$/, '');
    const campos = actual.split(/ {2,}/);

    if (campos.length < 18) {
      continue;
    }

    const afiliado = campos[1].trim();
    const codigoOrigen = campos[2].trim().substring(0, 6);
    const cantidadStr = campos[4].trim();
    const fechaOrigen = campos[5].trim();

    const importeActual = convertirImporte(campos[17].trim());
    totalImportes += importeActual;

    const numeroFactura = campos[campos.length - 1].trim();
    if (numeroFactura) {
      facturasSet.add(numeroFactura);
    }

    const siguiente = lineas[i + 1].replace(/\r?\n$/, '');
    const separadoresNext = siguiente.match(/ {2,}/g) || [];
    const camposNext = siguiente.split(/ {2,}/);

    if (camposNext.length < 6) {
      continue;
    }

    const afiliadoNext = camposNext[1].trim();
    const codigoDest = camposNext[2].trim().substring(0, 6);
    const fechaNextOriginal = camposNext[5].trim();

    if (
      CODIGOS_INTERES.has(codigoOrigen) &&
      CODIGOS_INTERES.has(codigoDest) &&
      afiliado === afiliadoNext &&
      /^\d+$/.test(cantidadStr)
    ) {
      const dias = parseInt(cantidadStr, 10);

      const keyAfiliado = `${afiliado}_${i}`;
      const fechaCalculadaPrevia = fechasCalculadas.get(keyAfiliado);
      const fechaParaCalculo = fechaCalculadaPrevia || fechaOrigen;
      const usaFechaCalculada = !!fechaCalculadaPrevia;

      const nuevaFecha = sumarDias(fechaParaCalculo, dias);

      const keyAfiliadoNext = `${afiliadoNext}_${i + 1}`;
      fechasCalculadas.set(keyAfiliadoNext, nuevaFecha);

      if (nuevaFecha !== fechaNextOriginal) {
        camposNext[5] = nuevaFecha;
        nuevas[i + 1] = reconstruirLinea(camposNext, separadoresNext);

        cambios.push({
          linea_modificada: i + 2,
          linea_origen: i + 1,
          afiliado: afiliado,
          codigo_origen: codigoOrigen,
          codigo_destino: codigoDest,
          desc_origen: CODIGOS_DESCRIPCIONES[codigoOrigen] || "",
          desc_destino: CODIGOS_DESCRIPCIONES[codigoDest] || "",
          fecha_original: fechaNextOriginal,
          fecha_origen_calculo: fechaParaCalculo,
          nueva_fecha: nuevaFecha,
          dias_sumados: dias,
          usa_fecha_calculada: usaFechaCalculada
        });
      }
    }
  }

  if (lineas.length > 0) {
    const ultimaLinea = lineas[lineas.length - 1].replace(/\r?\n$/, '');
    const camposUltima = ultimaLinea.split(/ {2,}/);
    if (camposUltima.length >= 18) {
      const importeUltima = convertirImporte(camposUltima[17].trim());
      totalImportes += importeUltima;

      const numeroFacturaUltima = camposUltima[camposUltima.length - 1].trim();
      if (numeroFacturaUltima) {
        facturasSet.add(numeroFacturaUltima);
      }
    }
  }

  return {
    modifiedLines: nuevas,
    changes: cambios,
    totalImportes: totalImportes,
    uniqueInvoices: facturasSet.size,
    originalFileName: fileName
  };
}
