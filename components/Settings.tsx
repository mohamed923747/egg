import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../AppContext';

// Reusable Toggle Component for consistent look
const ToggleSwitch: React.FC<{ checked: boolean; onChange: () => void }> = ({ checked, onChange }) => {
    return (
        <button 
            onClick={onChange}
            className={`relative w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none ${checked ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-600'}`}
        >
            <span 
                className={`block w-5 h-5 bg-white rounded-full shadow transform transition-transform duration-200 mt-0.5 ${checked ? '-translate-x-5' : '-translate-x-0.5'} rtl:rotate-180`} 
                style={{ marginLeft: checked ? '1px' : '1px', marginRight: checked ? '0' : '1px' }} 
            />
        </button>
    );
};

const Settings: React.FC = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme, userName, updateUserName, language, setLanguage, exportData, backupToDrive, signOut } = useApp();
  
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(userName);

  // Local state for notifications toggle (dummy for now)
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const handleSaveName = () => {
    if (tempName.trim()) {
        updateUserName(tempName);
        setIsEditingName(false);
    }
  };

  const texts = {
      en: {
          settings: 'Settings',
          profile: 'Profile',
          admin: 'System Admin',
          edit: 'Edit',
          data: 'Data Management',
          farms: 'Manage Farms',
          traders: 'Manage Traders',
          reports: 'Sales Reports',
          backup: 'Download Backup',
          backupDrive: 'Backup to Google Drive',
          app: 'Application',
          notifications: 'Notifications',
          darkMode: 'Dark Mode',
          language: 'Language',
          about: 'About App',
          logout: 'Logout',
          version: 'Version 1.1.0'
      },
      ar: {
          settings: 'الإعدادات',
          profile: 'الملف الشخصي',
          admin: 'مدير النظام',
          edit: 'تعديل',
          data: 'البيانات',
          farms: 'إدارة المزارع',
          traders: 'إدارة التجار',
          reports: 'تقارير المبيعات',
          backup: 'تنزيل نسخة احتياطية',
          backupDrive: 'نسخ احتياطي إلى Google Drive',
          app: 'التطبيق',
          notifications: 'الإشعارات',
          darkMode: 'الوضع الليلي',
          language: 'اللغة',
          about: 'حول التطبيق',
          logout: 'تسجيل الخروج',
          version: 'إصدار 1.1.0'
      }
  };

  const t = texts[language];

  return (
    <div className="flex flex-col h-full overflow-y-auto no-scrollbar pb-24 bg-background-light dark:bg-background-dark text-text-main-light dark:text-text-main-dark">
      {/* Header */}
      <header className="sticky top-0 z-10 flex items-center justify-between px-4 py-4 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-md border-b border-transparent dark:border-border-dark">
        <button 
            onClick={() => navigate(-1)}
            className="flex h-10 w-10 items-center justify-center rounded-full text-text-main-light dark:text-text-main-dark hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          <span className="material-symbols-outlined text-[28px] rtl:rotate-180">arrow_back</span>
        </button>
        <h1 className="text-xl font-bold">{t.settings}</h1>
        <div className="w-10"></div>
      </header>

      <main className="flex-1 px-4 pb-8 pt-2">
        {/* User Profile Card */}
        <div className="mb-8 mt-2 flex items-center gap-4 rounded-xl bg-surface-light dark:bg-surface-dark p-4 shadow-sm border border-border-light dark:border-border-dark">
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full bg-primary/20 flex items-center justify-center">
             <span className="material-symbols-outlined text-3xl text-primary">person</span>
          </div>
          <div className="flex flex-col flex-1">
            {isEditingName ? (
                <div className="flex gap-2">
                    <input 
                        type="text" 
                        value={tempName} 
                        onChange={(e) => setTempName(e.target.value)}
                        className="w-full rounded-lg border-border-light dark:border-border-dark bg-gray-50 dark:bg-background-dark text-sm px-2 py-1 focus:ring-primary focus:border-primary text-text-main-light dark:text-text-main-dark"
                        autoFocus
                    />
                    <button onClick={handleSaveName} className="text-success hover:bg-success/10 p-1 rounded">
                        <span className="material-symbols-outlined">check</span>
                    </button>
                </div>
            ) : (
                <>
                    <h2 className="text-lg font-bold">{userName}</h2>
                    <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">{t.admin}</p>
                </>
            )}
          </div>
          {!isEditingName && (
              <button 
                onClick={() => { setTempName(userName); setIsEditingName(true); }}
                className="mr-auto rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/20"
              >
                {t.edit}
              </button>
          )}
        </div>

        {/* Section: Data Management */}
        <div className="mb-6">
          <h3 className="mb-3 px-1 text-sm font-bold uppercase tracking-wider text-text-secondary-light dark:text-text-secondary-dark">{t.data}</h3>
          <div className="overflow-hidden rounded-xl bg-surface-light dark:bg-surface-dark shadow-sm border border-border-light dark:border-border-dark">
            {/* Farm Management */}
            <button onClick={() => navigate('/farms')} className="group flex w-full items-center justify-between p-4 transition-colors hover:bg-gray-50 dark:hover:bg-white/5 active:bg-gray-100">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <span className="material-symbols-outlined">agriculture</span>
                </div>
                <span className="text-base font-medium">{t.farms}</span>
              </div>
              <span className="material-symbols-outlined text-text-secondary-light dark:text-text-secondary-dark rtl:rotate-180">chevron_right</span>
            </button>
            <div className="h-px w-full bg-border-light dark:bg-border-dark px-4 ml-14"></div>
            {/* Traders Management */}
            <button onClick={() => navigate('/traders')} className="group flex w-full items-center justify-between p-4 transition-colors hover:bg-gray-50 dark:hover:bg-white/5 active:bg-gray-100">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <span className="material-symbols-outlined">storefront</span>
                </div>
                <span className="text-base font-medium">{t.traders}</span>
              </div>
              <span className="material-symbols-outlined text-text-secondary-light dark:text-text-secondary-dark rtl:rotate-180">chevron_right</span>
            </button>
            <div className="h-px w-full bg-border-light dark:bg-border-dark px-4 ml-14"></div>
            {/* Sales Reports */}
            <button onClick={() => navigate('/reports')} className="group flex w-full items-center justify-between p-4 transition-colors hover:bg-gray-50 dark:hover:bg-white/5 active:bg-gray-100">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <span className="material-symbols-outlined">bar_chart</span>
                </div>
                <span className="text-base font-medium">{t.reports}</span>
              </div>
              <span className="material-symbols-outlined text-text-secondary-light dark:text-text-secondary-dark rtl:rotate-180">chevron_right</span>
            </button>
            <div className="h-px w-full bg-border-light dark:bg-border-dark px-4 ml-14"></div>
            
            {/* Backup to Drive */}
             <button onClick={backupToDrive} className="group flex w-full items-center justify-between p-4 transition-colors hover:bg-gray-50 dark:hover:bg-white/5 active:bg-gray-100">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600">
                  <span className="material-symbols-outlined">add_to_drive</span>
                </div>
                <span className="text-base font-medium">{t.backupDrive}</span>
              </div>
              <span className="material-symbols-outlined text-text-secondary-light dark:text-text-secondary-dark rtl:rotate-180">chevron_right</span>
            </button>

            <div className="h-px w-full bg-border-light dark:bg-border-dark px-4 ml-14"></div>
            
            {/* Export Data (Download) */}
             <button onClick={exportData} className="group flex w-full items-center justify-between p-4 transition-colors hover:bg-gray-50 dark:hover:bg-white/5 active:bg-gray-100">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30 text-green-600">
                  <span className="material-symbols-outlined">download</span>
                </div>
                <span className="text-base font-medium">{t.backup}</span>
              </div>
              <span className="material-symbols-outlined text-text-secondary-light dark:text-text-secondary-dark rtl:rotate-180">chevron_right</span>
            </button>
          </div>
        </div>

        {/* Section: Application */}
        <div className="mb-6">
          <h3 className="mb-3 px-1 text-sm font-bold uppercase tracking-wider text-text-secondary-light dark:text-text-secondary-dark">{t.app}</h3>
          <div className="overflow-hidden rounded-xl bg-surface-light dark:bg-surface-dark shadow-sm border border-border-light dark:border-border-dark">
             {/* Notification */}
            <div className="flex w-full items-center justify-between p-4">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                  <span className="material-symbols-outlined">notifications</span>
                </div>
                <span className="text-base font-medium">{t.notifications}</span>
              </div>
              <ToggleSwitch checked={notificationsEnabled} onChange={() => setNotificationsEnabled(!notificationsEnabled)} />
            </div>
            <div className="h-px w-full bg-border-light dark:bg-border-dark px-4 ml-14"></div>
            {/* Dark Mode */}
            <div className="flex w-full items-center justify-between p-4">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                  <span className="material-symbols-outlined">dark_mode</span>
                </div>
                <span className="text-base font-medium">{t.darkMode}</span>
              </div>
              <ToggleSwitch checked={theme === 'dark'} onChange={toggleTheme} />
            </div>
            <div className="h-px w-full bg-border-light dark:bg-border-dark px-4 ml-14"></div>
            {/* Language */}
            <button onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')} className="group flex w-full items-center justify-between p-4 transition-colors hover:bg-gray-50 dark:hover:bg-white/5 active:bg-gray-100">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                  <span className="material-symbols-outlined">language</span>
                </div>
                <span className="text-base font-medium">{t.language}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-text-secondary-light dark:text-text-secondary-dark font-bold">{language === 'ar' ? 'العربية' : 'English'}</span>
                <span className="material-symbols-outlined text-text-secondary-light dark:text-text-secondary-dark">sync_alt</span>
              </div>
            </button>
            <div className="h-px w-full bg-border-light dark:bg-border-dark px-4 ml-14"></div>
            {/* About */}
            <button className="group flex w-full items-center justify-between p-4 transition-colors hover:bg-gray-50 dark:hover:bg-white/5 active:bg-gray-100">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                  <span className="material-symbols-outlined">info</span>
                </div>
                <span className="text-base font-medium">{t.about}</span>
              </div>
              <span className="material-symbols-outlined text-text-secondary-light dark:text-text-secondary-dark rtl:rotate-180">chevron_right</span>
            </button>
          </div>
        </div>

        <button 
            onClick={signOut}
            className="mb-8 w-full rounded-xl bg-red-50 p-4 text-center font-bold text-red-600 transition-colors hover:bg-red-100 dark:bg-red-900/10 dark:text-red-400 dark:hover:bg-red-900/20 border border-transparent dark:border-red-900/30"
        >
            {t.logout}
        </button>

        <div className="flex flex-col items-center justify-center pb-8 text-center">
            <p className="text-xs font-medium text-text-secondary-light dark:text-text-secondary-dark">{t.version}</p>
            <p className="mt-1 text-[10px] text-gray-300 dark:text-gray-600">© 2023 Wadi Farms</p>
        </div>
      </main>
    </div>
  );
};

export default Settings;