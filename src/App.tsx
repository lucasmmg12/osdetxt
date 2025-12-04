import { useState } from 'react';
import ProcessPage from './pages/ProcessPage';
import EnrichmentPage from './pages/EnrichmentPage';
import AdminPage from './pages/AdminPage';
import DocumentationPage from './pages/DocumentationPage';
import HistoryPage from './pages/HistoryPage';
import UpdatesPage from './pages/UpdatesPage';
import { FileText, BookOpen, Package, Settings, Instagram, Linkedin, MessageCircle, Globe, History, Zap } from 'lucide-react';

function App() {
  const [currentPage, setCurrentPage] = useState<'process' | 'enrichment' | 'admin' | 'documentation' | 'history' | 'updates'>('process');

  return (
    <div className="min-h-screen bg-gray-50 relative">
      {/* Background Image */}
      <div
        className="fixed inset-0 z-0 opacity-100"
        style={{
          backgroundImage: "url('/fondogrow.png')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      />

      {/* Content */}
      <div className="relative z-10">
        <nav className="bg-white shadow-md border-b-4 border-[#86C232]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-3">
              <div className="flex items-center space-x-4">
                <img
                  src="/logogrow.png"
                  alt="Grow Labs Logo"
                  className="h-16 w-16 object-contain"
                />
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Grow Labs</h1>
                  <p className="text-sm text-[#86C232] italic font-medium">Donde tus ideas crecen</p>
                </div>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setCurrentPage('process')}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
                    currentPage === 'process'
                      ? 'bg-[#86C232] text-white font-semibold shadow-lg'
                      : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  <FileText size={20} />
                  <span>Corrimiento de Fechas</span>
                </button>
                <button
                  onClick={() => setCurrentPage('enrichment')}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
                    currentPage === 'enrichment'
                      ? 'bg-[#86C232] text-white font-semibold shadow-lg'
                      : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  <Package size={20} />
                  <span>Enriquecimiento</span>
                </button>
                <button
                  onClick={() => setCurrentPage('admin')}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
                    currentPage === 'admin'
                      ? 'bg-[#86C232] text-white font-semibold shadow-lg'
                      : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  <Settings size={20} />
                  <span>Admin</span>
                </button>
                <button
                  onClick={() => setCurrentPage('history')}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
                    currentPage === 'history'
                      ? 'bg-[#86C232] text-white font-semibold shadow-lg'
                      : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  <History size={20} />
                  <span>Historial</span>
                </button>
                <button
                  onClick={() => setCurrentPage('updates')}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
                    currentPage === 'updates'
                      ? 'bg-[#86C232] text-white font-semibold shadow-lg'
                      : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  <Zap size={20} />
                  <span>Actualizaciones</span>
                </button>
                <button
                  onClick={() => setCurrentPage('documentation')}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
                    currentPage === 'documentation'
                      ? 'bg-[#86C232] text-white font-semibold shadow-lg'
                      : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  <BookOpen size={20} />
                  <span>Documentación</span>
                </button>
              </div>
            </div>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {currentPage === 'process' && <ProcessPage />}
          {currentPage === 'enrichment' && <EnrichmentPage />}
          {currentPage === 'admin' && <AdminPage />}
          {currentPage === 'history' && <HistoryPage />}
          {currentPage === 'updates' && <UpdatesPage />}
          {currentPage === 'documentation' && <DocumentationPage />}
        </main>

        {/* Footer */}
        <footer className="bg-white border-t-4 border-[#86C232] mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Client Info */}
              <div className="bg-gradient-to-r from-gray-50 to-white p-6 rounded-lg border-l-4 border-[#86C232]">
                <h3 className="text-lg font-bold text-gray-900 mb-2">Plataforma Exclusiva</h3>
                <p className="text-gray-700">
                  Esta plataforma ha sido desarrollada única y exclusivamente para
                  <span className="font-bold text-[#86C232]"> Sanatorio Argentino</span> y los servicios contratados.
                </p>
                <p className="text-sm text-gray-600 mt-2 italic">
                  Automatización inteligente de procesos.
                </p>
              </div>

              {/* Contact Info */}
              <div className="flex flex-col justify-center">
                <div className="flex items-center space-x-3 mb-4">
                  <img
                    src="/logogrow.png"
                    alt="Grow Labs"
                    className="h-12 w-12 object-contain"
                  />
                  <div>
                    <h3 className="font-bold text-gray-900">Grow Labs</h3>
                    <p className="text-sm text-gray-600">Startup Tecnológica</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <a
                    href="https://www.instagram.com/growsanjuan/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:shadow-lg transition-all"
                  >
                    <Instagram size={18} />
                    <span className="text-sm font-medium">Instagram</span>
                  </a>

                  <a
                    href="https://www.linkedin.com/in/lucas-marinero-182521308/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:shadow-lg transition-all"
                  >
                    <Linkedin size={18} />
                    <span className="text-sm font-medium">LinkedIn</span>
                  </a>

                  <a
                    href="https://api.whatsapp.com/send/?phone=5492643229503&text&type=phone_number&app_absent=0"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center space-x-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:shadow-lg transition-all"
                  >
                    <MessageCircle size={18} />
                    <span className="text-sm font-medium">WhatsApp</span>
                  </a>

                  <a
                    href="https://www.growsanjuan.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center space-x-2 px-4 py-2 bg-[#86C232] text-white rounded-lg hover:shadow-lg transition-all"
                  >
                    <Globe size={18} />
                    <span className="text-sm font-medium">Sitio Web</span>
                  </a>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-200 text-center">
              <p className="text-sm text-gray-600">
                © 2025 Grow Labs - Tecnología, IA & Automatización
              </p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;
