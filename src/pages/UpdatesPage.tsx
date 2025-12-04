import { Calendar, CheckCircle, AlertCircle, Sparkles, Bug, Wrench } from 'lucide-react';

interface Update {
  id: string;
  date: string;
  version: string;
  type: 'fix' | 'feature' | 'improvement';
  title: string;
  description: string;
  details?: string[];
}

const updates: Update[] = [
  {
    id: '2',
    date: '14 de Noviembre, 2024',
    version: '1.0.1',
    type: 'fix',
    title: 'Corrección de regla de corrimiento de fechas',
    description: 'Se restauró la regla completa del corrimiento de fechas que requiere que ambas líneas tengan códigos de interés.',
    details: [
      'Línea actual debe tener código de interés',
      'Línea siguiente TAMBIÉN debe tener código de interés',
      'Ambas líneas deben tener el mismo afiliado',
      'Cantidad debe ser un número válido'
    ]
  },
  {
    id: '1',
    date: '6 de Octubre, 2024',
    version: '1.0.0',
    type: 'feature',
    title: 'Lanzamiento inicial de la plataforma',
    description: 'Primera versión de la plataforma de procesamiento de archivos para Sanatorio Argentino.',
    details: [
      'Módulo de corrimiento de fechas',
      'Módulo de enriquecimiento de datos',
      'Panel de administración de códigos',
      'Historial de actividades',
      'Documentación completa'
    ]
  }
];

const getTypeConfig = (type: Update['type']) => {
  switch (type) {
    case 'fix':
      return {
        icon: Bug,
        color: 'text-red-600',
        bgColor: 'bg-red-50',
        borderColor: 'border-red-200',
        badge: 'bg-red-100 text-red-700'
      };
    case 'feature':
      return {
        icon: Sparkles,
        color: 'text-blue-600',
        bgColor: 'bg-blue-50',
        borderColor: 'border-blue-200',
        badge: 'bg-blue-100 text-blue-700'
      };
    case 'improvement':
      return {
        icon: Wrench,
        color: 'text-green-600',
        bgColor: 'bg-green-50',
        borderColor: 'border-green-200',
        badge: 'bg-green-100 text-green-700'
      };
  }
};

const getTypeLabel = (type: Update['type']) => {
  switch (type) {
    case 'fix':
      return 'Corrección';
    case 'feature':
      return 'Nueva Función';
    case 'improvement':
      return 'Mejora';
  }
};

export default function UpdatesPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-lg p-8 border-l-4 border-[#86C232]">
        <div className="flex items-center space-x-4 mb-4">
          <div className="bg-[#86C232] p-3 rounded-lg">
            <Calendar className="text-white" size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Actualizaciones</h1>
            <p className="text-gray-600 mt-1">
              Historial de cambios y mejoras en la plataforma
            </p>
          </div>
        </div>
        
        <div className="mt-6 flex items-center space-x-4 bg-gradient-to-r from-green-50 to-blue-50 p-4 rounded-lg border border-green-200">
          <CheckCircle className="text-[#86C232]" size={24} />
          <div>
            <p className="text-sm font-semibold text-gray-900">
              Versión actual: {updates[0].version}
            </p>
            <p className="text-xs text-gray-600">
              Última actualización: {updates[0].date}
            </p>
          </div>
        </div>
      </div>

      {/* Updates Timeline */}
      <div className="space-y-6">
        {updates.map((update, index) => {
          const config = getTypeConfig(update.type);
          const Icon = config.icon;
          
          return (
            <div key={update.id} className="relative">
              {/* Timeline Line */}
              {index < updates.length - 1 && (
                <div className="absolute left-6 top-16 bottom-0 w-0.5 bg-gradient-to-b from-[#86C232] to-gray-300" />
              )}
              
              {/* Update Card */}
              <div className="bg-white rounded-xl shadow-lg overflow-hidden border-l-4 border-[#86C232] hover:shadow-xl transition-shadow">
                <div className="p-6">
                  <div className="flex items-start space-x-4">
                    {/* Icon */}
                    <div className={`${config.bgColor} p-3 rounded-lg relative z-10`}>
                      <Icon className={config.color} size={24} />
                    </div>
                    
                    {/* Content */}
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${config.badge}`}>
                          {getTypeLabel(update.type)}
                        </span>
                        <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold">
                          v{update.version}
                        </span>
                        <span className="text-xs text-gray-500 flex items-center">
                          <Calendar size={14} className="mr-1" />
                          {update.date}
                        </span>
                      </div>
                      
                      <h3 className="text-xl font-bold text-gray-900 mb-2">
                        {update.title}
                      </h3>
                      
                      <p className="text-gray-700 leading-relaxed mb-4">
                        {update.description}
                      </p>
                      
                      {/* Details */}
                      {update.details && update.details.length > 0 && (
                        <div className={`${config.bgColor} ${config.borderColor} border rounded-lg p-4`}>
                          <h4 className={`text-sm font-semibold ${config.color} mb-2`}>
                            Detalles:
                          </h4>
                          <ul className="space-y-2">
                            {update.details.map((detail, idx) => (
                              <li key={idx} className="flex items-start space-x-2 text-sm text-gray-700">
                                <CheckCircle size={16} className={`${config.color} mt-0.5 flex-shrink-0`} />
                                <span>{detail}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Info Card */}
      <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-xl p-6 border border-blue-200">
        <div className="flex items-start space-x-3">
          <AlertCircle className="text-blue-600 flex-shrink-0" size={24} />
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">
              ¿Necesitas soporte o tienes sugerencias?
            </h3>
            <p className="text-sm text-gray-700 leading-relaxed">
              Contáctanos a través de nuestros canales de comunicación en el pie de página.
              Estamos constantemente mejorando la plataforma para brindarte la mejor experiencia.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

