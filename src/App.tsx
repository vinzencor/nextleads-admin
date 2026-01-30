import { useState, useEffect } from 'react';
import { Login } from './pages/Login';
import { Companies } from './pages/Companies';
import { CompanyDashboard } from './pages/CompanyDashboard';
import { ActivityLog } from './pages/ActivityLog';
import { Coupons } from './pages/Coupons';
import { Building2, Activity, LogOut, Moon, Sun, Tag } from 'lucide-react';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentPage, setCurrentPage] = useState<'companies' | 'activity' | 'coupons'>('companies');
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(true);

  useEffect(() => {
    // Check if already authenticated
    const auth = localStorage.getItem('admin_authenticated');
    if (auth === 'true') {
      setIsAuthenticated(true);
    }

    // Apply dark mode
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleLogin = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_authenticated');
    setIsAuthenticated(false);
    setSelectedCompanyId(null);
    setCurrentPage('companies');
  };

  const handleSelectCompany = (companyId: string) => {
    setSelectedCompanyId(companyId);
  };

  const handleBackToCompanies = () => {
    setSelectedCompanyId(null);
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <Building2 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">ECRM Admin</h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">Super Administrator</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Navigation */}
              {!selectedCompanyId && (
                <nav className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage('companies')}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      currentPage === 'companies'
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <Building2 className="w-4 h-4 inline mr-2" />
                    Companies
                  </button>
                  <button
                    onClick={() => setCurrentPage('coupons')}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      currentPage === 'coupons'
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <Tag className="w-4 h-4 inline mr-2" />
                    Coupons
                  </button>
                  <button
                    onClick={() => setCurrentPage('activity')}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      currentPage === 'activity'
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <Activity className="w-4 h-4 inline mr-2" />
                    Activity Log
                  </button>
                </nav>
              )}

              {/* Dark Mode Toggle */}
              <button
                onClick={toggleDarkMode}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                {darkMode ? (
                  <Sun className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                ) : (
                  <Moon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                )}
              </button>

              {/* Logout */}
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {selectedCompanyId ? (
          <CompanyDashboard companyId={selectedCompanyId} onBack={handleBackToCompanies} />
        ) : currentPage === 'companies' ? (
          <Companies onSelectCompany={handleSelectCompany} />
        ) : currentPage === 'coupons' ? (
          <Coupons />
        ) : (
          <ActivityLog />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-gray-600 dark:text-gray-400">
            © 2025 ECRM Admin Dashboard. All rights reserved. | Logged in as:{' '}
            <span className="font-semibold">{import.meta.env.VITE_ADMIN_EMAIL}</span>
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;

