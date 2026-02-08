import React from 'react';
import { HashRouter as Router, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { AppProvider, useApp } from './AppContext'; // Import Provider
import Dashboard from './components/Dashboard';
import TradersList from './components/TradersList';
import TraderDetails from './components/TraderDetails';
import AddSale from './components/AddSale';
import Settings from './components/Settings';
import Reports from './components/Reports';
import FarmsList from './components/FarmsList';
import Login from './components/Login';

// Navigation Component
const BottomNavigation = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => location.pathname === path;
  
  // Hide bottom nav on specific pages
  const hiddenPaths = ['/add-sale', '/trader/'];
  const shouldHide = hiddenPaths.some(path => location.pathname.includes(path));

  if (shouldHide) return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-surface-light dark:bg-surface-dark border-t border-gray-100 dark:border-[#2a402a] z-50 pb-safe shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
      <div className="flex items-center justify-around h-16 max-w-md mx-auto">
        <button 
          onClick={() => navigate('/')}
          className={`flex flex-col items-center gap-1 w-full h-full justify-center transition-colors ${isActive('/') ? 'text-primary' : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'}`}
        >
          <span className={`material-symbols-outlined text-2xl ${isActive('/') ? 'filled' : ''}`} style={isActive('/') ? { fontVariationSettings: "'FILL' 1" } : {}}>grid_view</span>
          <span className="text-[10px] font-bold">الرئيسية</span>
        </button>

        <button 
          onClick={() => navigate('/traders')}
          className={`flex flex-col items-center gap-1 w-full h-full justify-center transition-colors ${isActive('/traders') ? 'text-primary' : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'}`}
        >
          <span className={`material-symbols-outlined text-2xl ${isActive('/traders') ? 'filled' : ''}`} style={isActive('/traders') ? { fontVariationSettings: "'FILL' 1" } : {}}>groups</span>
          <span className="text-[10px] font-medium">التجار</span>
        </button>

        {/* Center Add Button */}
        <div className="relative -top-5">
           <button 
             onClick={() => navigate('/add-sale')}
             className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-black shadow-lg shadow-primary/40 transition-transform active:scale-95 border-4 border-surface-light dark:border-background-dark"
           >
             <span className="material-symbols-outlined text-3xl font-bold">add</span>
           </button>
        </div>

        <button 
          onClick={() => navigate('/reports')}
          className={`flex flex-col items-center gap-1 w-full h-full justify-center transition-colors ${isActive('/reports') ? 'text-primary' : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'}`}
        >
          <span className={`material-symbols-outlined text-2xl ${isActive('/reports') ? 'filled' : ''}`} style={isActive('/reports') ? { fontVariationSettings: "'FILL' 1" } : {}}>bar_chart</span>
          <span className="text-[10px] font-medium">التقارير</span>
        </button>

        <button 
          onClick={() => navigate('/settings')}
          className={`flex flex-col items-center gap-1 w-full h-full justify-center transition-colors ${isActive('/settings') ? 'text-primary' : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'}`}
        >
          <span className={`material-symbols-outlined text-2xl ${isActive('/settings') ? 'filled' : ''}`} style={isActive('/settings') ? { fontVariationSettings: "'FILL' 1" } : {}}>settings</span>
          <span className="text-[10px] font-medium">الإعدادات</span>
        </button>
      </div>
    </nav>
  );
};

const AuthGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { session, loading } = useApp();

    if (loading) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-background-light dark:bg-background-dark">
                <span className="material-symbols-outlined text-4xl text-primary animate-spin">progress_activity</span>
            </div>
        );
    }

    if (!session) {
        return <Login />;
    }

    return <>{children}</>;
};

const AppContent: React.FC = () => {
    const { session } = useApp();
    return (
        <Router>
        <div className="flex justify-center min-h-screen bg-gray-100 dark:bg-gray-900 font-display">
          <div className="w-full max-w-md bg-background-light dark:bg-background-dark min-h-screen relative shadow-2xl overflow-hidden flex flex-col">
            <main className="flex-1 flex flex-col overflow-hidden">
                <AuthGuard>
                    <Routes>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/traders" element={<TradersList />} />
                        <Route path="/trader/:id" element={<TraderDetails />} />
                        <Route path="/add-sale" element={<AddSale />} />
                        <Route path="/reports" element={<Reports />} />
                        <Route path="/farms" element={<FarmsList />} />
                        <Route path="/settings" element={<Settings />} />
                    </Routes>
                </AuthGuard>
            </main>
            {session && <BottomNavigation />}
          </div>
        </div>
      </Router>
    );
}

const App: React.FC = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;