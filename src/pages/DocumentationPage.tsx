import { CheckCircle, FileText, Download, TrendingUp, Info } from 'lucide-react';

export default function DocumentationPage() {
  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-r from-[#61892F] to-[#86C232] rounded-xl shadow-xl p-8 text-white">
        <h2 className="text-3xl font-bold mb-4">Documentación del Sistema OSDE</h2>
        <p className="text-lg opacity-90">
          Guía completa sobre el funcionamiento de los procesos disponibles
        </p>
      </div>

      <div className="bg-blue-50 border-l-4 border-blue-500 rounded-xl shadow-lg p-6 mb-8">
        <div className="flex items-start space-x-3">
          <Info size={24} className="text-blue-600 flex-shrink-0 mt-1" />
          <div>
            <h3 className="text-lg font-bold text-blue-800 mb-2">Arquitectura de Códigos del Sistema</h3>
            <p className="text-blue-700 mb-3 leading-relaxed">
              El sistema utiliza <strong>dos tablas independientes</strong> de códigos en Supabase, cada una con un propósito específico:
            </p>
            <div className="space-y-3">
              <div className="bg-white rounded-lg p-4">
                <p className="font-bold text-blue-800 mb-1">📋 Tabla: date_shift_codes (15-16 códigos)</p>
                <p className="text-blue-700 text-sm">
                  <strong>Propósito:</strong> Controlar el corrimiento de fechas. Solo las líneas con estos códigos desencadenan la suma de días a la fecha de la línea siguiente.
                </p>
                <p className="text-blue-700 text-sm mt-1">
                  <strong>Gestión:</strong> Página Admin - Sección "Códigos de Corrimiento de Fechas"
                </p>
              </div>
              <div className="bg-white rounded-lg p-4">
                <p className="font-bold text-blue-800 mb-1">📚 Tabla: codes_dictionary (864+ códigos)</p>
                <p className="text-blue-700 text-sm">
                  <strong>Propósito:</strong> Enriquecer archivos agregando descripciones y tipo (P/M) a todas las líneas. NO afecta el corrimiento de fechas.
                </p>
                <p className="text-blue-700 text-sm mt-1">
                  <strong>Gestión:</strong> Página Admin - Sección "Diccionario General de Códigos"
                </p>
              </div>
            </div>
            <p className="text-blue-700 mt-3 text-sm italic">
              Esta separación permite administrar independientemente los códigos que controlan la lógica de negocio (corrimiento) de aquellos que solo agregan información descriptiva (enriquecimiento).
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-8 border-2 border-gray-200">
        <div className="mb-8">
          <h3 className="text-2xl font-bold text-[#86C232] mb-4 flex items-center space-x-3">
            <CheckCircle size={28} />
            <span>Objetivo del Corrimiento de Fechas</span>
          </h3>
          <p className="text-lg text-gray-700 leading-relaxed">
            Procesar un archivo TXT de OSDE, identificando líneas con códigos específicos de la tabla date_shift_codes y, según una lógica
            de corrimiento, modificar la fecha de la línea siguiente cuando corresponda. El resultado es un
            nuevo archivo con las fechas corregidas y un resumen legible de los cambios realizados.
          </p>
        </div>

        <div className="border-t-2 border-gray-200 pt-8 mb-8">
          <h3 className="text-2xl font-bold text-[#86C232] mb-6 flex items-center space-x-3">
            <FileText size={28} />
            <span>Lógica Implementada</span>
          </h3>

          <div className="space-y-6">
            <div className="bg-green-50 rounded-lg p-6 border-l-4 border-[#86C232]">
              <h4 className="text-xl font-semibold text-[#86C232] mb-3">
                1. Identificación de líneas relevantes
              </h4>
              <p className="text-gray-700 leading-relaxed mb-3">
                Se consideran "líneas de interés" aquellas cuyo campo de código (campo 2, primeros 6 dígitos)
                está en la tabla <strong>date_shift_codes</strong> de Supabase.
              </p>
              <div className="mt-4 bg-blue-100 border border-blue-300 rounded p-4">
                <p className="text-sm font-semibold text-blue-800 mb-2">
                  🔧 Configuración Dinámica
                </p>
                <p className="text-sm text-blue-700 leading-relaxed">
                  Los códigos se cargan dinámicamente desde la base de datos. Puedes agregar, editar o eliminar
                  códigos desde la página <strong>Admin</strong> en la sección "Códigos de Corrimiento de Fechas".
                  Por defecto, el sistema incluye 15 códigos específicos de internación y terapias.
                </p>
              </div>
              <div className="mt-4 bg-white rounded p-4">
                <p className="text-sm font-semibold text-[#86C232] mb-2">Códigos iniciales por defecto:</p>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-700">
                  <li><strong>400101:</strong> Terapia Intensiva Polivalente</li>
                  <li><strong>400103:</strong> Terapia Intermedia de Adultos</li>
                  <li><strong>400177:</strong> Terapia Intensiva Pediátrica</li>
                  <li><strong>431162:</strong> UTIP - Adicional con ARM/VNI (OSDE)</li>
                  <li><strong>405066:</strong> Terapia Intermedia Pediátrica (OSDE)</li>
                  <li><strong>435101:</strong> Internación Clínica Pediátrica</li>
                  <li><strong>400167:</strong> Cuidados Especiales Neonatológicos</li>
                  <li><strong>400170:</strong> Internación en UTI Neonatal sin ARM</li>
                  <li><strong>400172:</strong> Internación en UTI Neonatal con ARM</li>
                  <li><strong>410162:</strong> Unidad de Cuidados Especiales - Luminoterapia</li>
                  <li><strong>430161:</strong> Pensión en Habitación Individual</li>
                  <li><strong>430101:</strong> Pensión en Habitación Compartida</li>
                  <li><strong>430185:</strong> Sala de Recuperación</li>
                  <li><strong>430187:</strong> Sala de Recuperación hasta 2 horas</li>
                  <li><strong>400179:</strong> Terapia Intermedia de Adultos (OSDE)</li>
                </ul>
              </div>
            </div>

            <div className="bg-green-50 rounded-lg p-6 border-l-4 border-[#86C232]">
              <h4 className="text-xl font-semibold text-[#86C232] mb-3">
                2. Corrimiento de fechas
              </h4>
              <div className="space-y-3 text-gray-700 leading-relaxed">
                <p>Al recorrer el archivo línea por línea:</p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>
                    Si una línea tiene un <strong>código de interés</strong> y una <strong>cantidad válida</strong> (campo 4),
                    se toma la fecha de esa línea (campo 5) y la cantidad de días.
                  </li>
                  <li>
                    Si la línea siguiente tiene el <strong>mismo número de afiliado</strong> (campo 1), se modifica la
                    fecha de la línea siguiente, sumando la cantidad de días a la fecha de la línea actual.
                  </li>
                  <li>
                    El corrimiento <strong>solo afecta a la línea inmediatamente siguiente</strong> y solo si el afiliado
                    es el mismo.
                  </li>
                  <li>
                    El formato de la fecha es <strong>DDMMYY</strong> y la suma de días respeta el calendario real
                    (manejo de meses y años).
                  </li>
                </ul>
              </div>
            </div>

            <div className="bg-green-50 rounded-lg p-6 border-l-4 border-[#86C232]">
              <h4 className="text-xl font-semibold text-[#86C232] mb-3">
                3. Formato y preservación
              </h4>
              <div className="space-y-2 text-gray-700 leading-relaxed">
                <p>
                  El archivo de salida <strong>mantiene el mismo formato y espaciado</strong> de campos que el original.
                </p>
                <p>
                  Solo se modifica la fecha de las líneas que cumplen la condición, el resto permanece igual.
                </p>
              </div>
            </div>

            <div className="bg-green-50 rounded-lg p-6 border-l-4 border-[#86C232]">
              <h4 className="text-xl font-semibold text-[#86C232] mb-3">
                4. Cálculo de importes
              </h4>
              <div className="space-y-2 text-gray-700 leading-relaxed">
                <p>
                  El sistema suma automáticamente todos los <strong>importes del índice 17</strong> de cada línea.
                </p>
                <p>
                  Los importes están en formato de centavos (los últimos 2 dígitos son decimales), por lo que
                  se convierten automáticamente a formato decimal.
                </p>
                <p className="font-semibold text-[#86C232]">
                  El total se muestra de forma prominente para facilitar el análisis.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t-2 border-gray-200 pt-8 mb-8">
          <h3 className="text-2xl font-bold text-[#86C232] mb-6 flex items-center space-x-3">
            <Download size={28} />
            <span>Output Final</span>
          </h3>

          <div className="space-y-6">
            <div className="bg-blue-50 rounded-lg p-6 border-l-4 border-blue-500">
              <h4 className="text-xl font-semibold text-blue-700 mb-3">
                1. Archivo TXT Corregido
              </h4>
              <p className="text-gray-700 leading-relaxed mb-3">
                Se genera un archivo nuevo con el mismo nombre que el original pero con <strong>_CORREGIDO</strong>
                añadido antes de la extensión.
              </p>
              <div className="bg-white rounded p-3 font-mono text-sm text-gray-800">
                Ejemplo: <span className="text-[#86C232] font-semibold">TXT OSDE GRAVADO 08-2025_CORREGIDO.txt</span>
              </div>
            </div>

            <div className="bg-blue-50 rounded-lg p-6 border-l-4 border-blue-500">
              <h4 className="text-xl font-semibold text-blue-700 mb-3">
                2. Archivo XLSX de Resumen
              </h4>
              <p className="text-gray-700 leading-relaxed mb-3">
                Se genera un archivo Excel con el resumen de todas las modificaciones realizadas, incluyendo:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4 text-gray-700">
                <li>Número de línea modificada</li>
                <li>Número de línea origen del corrimiento</li>
                <li>Número de afiliado</li>
                <li>Código y descripción de origen</li>
                <li>Código y descripción de destino</li>
                <li>Fecha original y nueva fecha</li>
                <li>Cantidad de días sumados</li>
                <li className="font-semibold text-[#86C232]">TOTAL DE IMPORTES en la última fila</li>
              </ul>
              <div className="bg-white rounded p-3 font-mono text-sm text-gray-800 mt-3">
                Ejemplo: <span className="text-[#86C232] font-semibold">TXT OSDE GRAVADO 08-2025_RESUMEN.xlsx</span>
              </div>
            </div>

            <div className="bg-blue-50 rounded-lg p-6 border-l-4 border-blue-500">
              <h4 className="text-xl font-semibold text-blue-700 mb-3">
                3. Resumen Visual en Pantalla
              </h4>
              <p className="text-gray-700 leading-relaxed">
                Al finalizar el procesamiento, se muestra en pantalla:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4 text-gray-700 mt-3">
                <li><strong>Total de Importes:</strong> Suma total del índice 17, destacado en grande</li>
                <li><strong>Tabla de Modificaciones:</strong> Detalle de todos los cambios realizados</li>
                <li><strong>Total de líneas modificadas:</strong> Contador de cambios efectuados</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="border-t-2 border-gray-200 pt-8 mb-8">
          <h3 className="text-2xl font-bold text-[#86C232] mb-6 flex items-center space-x-3">
            <TrendingUp size={28} />
            <span>Ventajas de este Enfoque</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-green-50 rounded-lg p-5 border border-[#86C232]">
              <div className="flex items-start space-x-3">
                <CheckCircle className="text-[#86C232] mt-1 flex-shrink-0" size={24} />
                <div>
                  <h5 className="font-semibold text-[#86C232] mb-2">Auditoría Completa</h5>
                  <p className="text-sm text-gray-700">
                    El usuario puede auditar fácilmente qué líneas fueron modificadas y por qué.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-green-50 rounded-lg p-5 border border-[#86C232]">
              <div className="flex items-start space-x-3">
                <CheckCircle className="text-[#86C232] mt-1 flex-shrink-0" size={24} />
                <div>
                  <h5 className="font-semibold text-[#86C232] mb-2">Seguridad de Datos</h5>
                  <p className="text-sm text-gray-700">
                    El archivo original no se altera, solo se genera uno nuevo con las correcciones.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-green-50 rounded-lg p-5 border border-[#86C232]">
              <div className="flex items-start space-x-3">
                <CheckCircle className="text-[#86C232] mt-1 flex-shrink-0" size={24} />
                <div>
                  <h5 className="font-semibold text-[#86C232] mb-2">Claridad y Orden</h5>
                  <p className="text-sm text-gray-700">
                    El resumen es claro, ordenado y permite rastrear cada cambio fácilmente.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-green-50 rounded-lg p-5 border border-[#86C232]">
              <div className="flex items-start space-x-3">
                <CheckCircle className="text-[#86C232] mt-1 flex-shrink-0" size={24} />
                <div>
                  <h5 className="font-semibold text-[#86C232] mb-2">Exportación Flexible</h5>
                  <p className="text-sm text-gray-700">
                    Posibilidad de exportar tanto en formato TXT como Excel para diferentes usos.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-green-50 rounded-lg p-5 border border-[#86C232]">
              <div className="flex items-start space-x-3">
                <CheckCircle className="text-[#86C232] mt-1 flex-shrink-0" size={24} />
                <div>
                  <h5 className="font-semibold text-[#86C232] mb-2">Análisis Financiero</h5>
                  <p className="text-sm text-gray-700">
                    La sumatoria de importes visible facilita el análisis económico inmediato.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-green-50 rounded-lg p-5 border border-[#86C232]">
              <div className="flex items-start space-x-3">
                <CheckCircle className="text-[#86C232] mt-1 flex-shrink-0" size={24} />
                <div>
                  <h5 className="font-semibold text-[#86C232] mb-2">Interfaz Intuitiva</h5>
                  <p className="text-sm text-gray-700">
                    Proceso simple de carga, procesamiento y exportación en pocos clics.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t-2 border-gray-200 pt-8 mb-8">
          <h3 className="text-2xl font-bold text-[#86C232] mb-6">
            ¿Cómo Usar el Corrimiento de Fechas?
          </h3>

          <div className="space-y-4">
            <div className="flex items-start space-x-4 bg-gray-50 p-4 rounded-lg">
              <div className="bg-[#86C232] text-white rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0">
                1
              </div>
              <div>
                <h5 className="font-semibold text-gray-800 mb-1">Carga el Archivo</h5>
                <p className="text-gray-700">
                  Haz clic en "Cargar Archivo TXT" y selecciona tu archivo de OSDE desde tu computadora.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4 bg-gray-50 p-4 rounded-lg">
              <div className="bg-[#86C232] text-white rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0">
                2
              </div>
              <div>
                <h5 className="font-semibold text-gray-800 mb-1">Procesamiento Automático</h5>
                <p className="text-gray-700">
                  El sistema procesará el archivo automáticamente y mostrará los resultados en pantalla.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4 bg-gray-50 p-4 rounded-lg">
              <div className="bg-[#86C232] text-white rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0">
                3
              </div>
              <div>
                <h5 className="font-semibold text-gray-800 mb-1">Revisa los Resultados</h5>
                <p className="text-gray-700">
                  Verás el total de importes destacado y una tabla con todas las modificaciones realizadas.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4 bg-gray-50 p-4 rounded-lg">
              <div className="bg-[#86C232] text-white rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0">
                4
              </div>
              <div>
                <h5 className="font-semibold text-gray-800 mb-1">Exporta los Archivos</h5>
                <p className="text-gray-700">
                  Descarga el archivo TXT corregido y/o el resumen en Excel según tus necesidades.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-8 border-2 border-gray-200">
        <div className="mb-8">
          <h3 className="text-2xl font-bold text-orange-600 mb-4 flex items-center space-x-3">
            <CheckCircle size={28} />
            <span>Proceso de Enriquecimiento de Datos</span>
          </h3>
          <p className="text-lg text-gray-700 leading-relaxed">
            El proceso de enriquecimiento agrega información adicional a cada línea del archivo TXT,
            consultando un diccionario de códigos para añadir el tipo (P/M) y la descripción correspondiente.
          </p>
        </div>

        <div className="border-t-2 border-gray-200 pt-8 mb-8">
          <h3 className="text-2xl font-bold text-orange-600 mb-6">
            ¿Cómo funciona?
          </h3>

          <div className="space-y-6">
            <div className="bg-orange-50 rounded-lg p-6 border-l-4 border-orange-500">
              <h4 className="text-xl font-semibold text-orange-700 mb-3">
                1. Lectura del Código
              </h4>
              <p className="text-gray-700 leading-relaxed">
                Se lee el código de cada línea desde la columna 3 del archivo (primeros 6 dígitos).
              </p>
            </div>

            <div className="bg-orange-50 rounded-lg p-6 border-l-4 border-orange-500">
              <h4 className="text-xl font-semibold text-orange-700 mb-3">
                2. Consulta al Diccionario
              </h4>
              <p className="text-gray-700 leading-relaxed mb-3">
                El código se busca en la tabla <strong>codes_dictionary</strong> de Supabase. Esta tabla contiene 864+ códigos y es independiente de los códigos de corrimiento de fechas.
              </p>
              <div className="bg-blue-100 border border-blue-300 rounded p-4 mb-3">
                <p className="text-sm font-semibold text-blue-800 mb-1">
                  ℹ️ Nota Importante
                </p>
                <p className="text-sm text-blue-700">
                  El diccionario general (codes_dictionary) se usa SOLO para enriquecimiento.
                  NO afecta la lógica de corrimiento de fechas.
                </p>
              </div>
              <p className="text-gray-700 leading-relaxed mb-2">El diccionario contiene:</p>
              <ul className="list-disc list-inside space-y-2 ml-4 text-gray-700">
                <li><strong>Código:</strong> El código de 6 dígitos</li>
                <li><strong>Descripción:</strong> Descripción detallada del código</li>
                <li><strong>Tipo:</strong> "P" para Prestación</li>
              </ul>
            </div>

            <div className="bg-orange-50 rounded-lg p-6 border-l-4 border-orange-500">
              <h4 className="text-xl font-semibold text-orange-700 mb-3">
                3. Enriquecimiento
              </h4>
              <p className="text-gray-700 leading-relaxed mb-3">
                Si el código existe en el diccionario, se agregan 2 columnas al final de la línea:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4 text-gray-700">
                <li><strong>Tipo:</strong> "P" (Prestación)</li>
                <li><strong>Descripción:</strong> Descripción completa del código</li>
              </ul>
            </div>

            <div className="bg-orange-50 rounded-lg p-6 border-l-4 border-orange-500">
              <h4 className="text-xl font-semibold text-orange-700 mb-3">
                4. Detección de Códigos No Encontrados
              </h4>
              <p className="text-gray-700 leading-relaxed">
                Si un código no existe en el diccionario, se registra y se muestra al final del proceso
                como una alerta. Estas líneas NO se enriquecen pero permanecen en el archivo de salida.
              </p>
            </div>
          </div>
        </div>

        <div className="border-t-2 border-gray-200 pt-8 mb-8">
          <h3 className="text-2xl font-bold text-orange-600 mb-6">
            ¿Cómo usar el Enriquecimiento?
          </h3>

          <div className="space-y-4">
            <div className="flex items-start space-x-4 bg-gray-50 p-4 rounded-lg">
              <div className="bg-orange-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0">
                1
              </div>
              <div>
                <h5 className="font-semibold text-gray-800 mb-1">Asegúrate de tener el diccionario cargado</h5>
                <p className="text-gray-700">
                  Ve a la sección "Admin" y verifica que haya códigos en la base de datos.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4 bg-gray-50 p-4 rounded-lg">
              <div className="bg-orange-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0">
                2
              </div>
              <div>
                <h5 className="font-semibold text-gray-800 mb-1">Sube tu archivo TXT</h5>
                <p className="text-gray-700">
                  En la página de "Enriquecimiento", carga el archivo TXT que deseas procesar.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4 bg-gray-50 p-4 rounded-lg">
              <div className="bg-orange-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0">
                3
              </div>
              <div>
                <h5 className="font-semibold text-gray-800 mb-1">Revisa las estadísticas</h5>
                <p className="text-gray-700">
                  Verás cuántas prestaciones (P) y códigos no encontrados hay.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4 bg-gray-50 p-4 rounded-lg">
              <div className="bg-orange-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0">
                4
              </div>
              <div>
                <h5 className="font-semibold text-gray-800 mb-1">Descarga el archivo enriquecido</h5>
                <p className="text-gray-700">
                  Haz clic en "Descargar TXT Enriquecido" para obtener el archivo con las columnas adicionales.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t-2 border-gray-200 pt-8">
          <h3 className="text-2xl font-bold text-orange-600 mb-6">
            Administración del Diccionario
          </h3>

          <div className="bg-blue-50 rounded-lg p-6 border-l-4 border-blue-500">
            <h4 className="text-xl font-semibold text-blue-700 mb-3">
              Importación Masiva de Códigos
            </h4>
            <p className="text-gray-700 leading-relaxed mb-3">
              Para cargar los 862 códigos al diccionario, usa la página de "Admin":
            </p>
            <ol className="list-decimal list-inside space-y-2 ml-4 text-gray-700">
              <li>Prepara un archivo Excel (.xls o .xlsx) con 2 columnas:
                <ul className="list-disc list-inside ml-6 mt-1">
                  <li>Columna A: Código (6 dígitos, ej: 400101)</li>
                  <li>Columna B: Descripción (texto)</li>
                </ul>
              </li>
              <li>La primera fila debe contener los encabezados (se ignorarán)</li>
              <li>Sube el archivo en la sección "Admin"</li>
              <li>El sistema parseará automáticamente los códigos</li>
              <li>Haz clic en "Importar Códigos" para cargarlos a la base de datos</li>
            </ol>
            <p className="text-gray-700 mt-4 font-semibold">
              El tipo se asigna automáticamente: "P" para todos los códigos.
            </p>
            <p className="text-gray-700 mt-2 text-sm italic">
              Puedes descargar una plantilla CSV de ejemplo desde la página de Admin.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
