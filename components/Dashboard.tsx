import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../AppContext';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { transactions, traders, farms, userName } = useApp(); // Removed theme toggle from here as requested to return "as it was"

  // Dropdown State
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedFarm, setSelectedFarm] = useState(farms.length > 0 ? farms[0] : null);

  // Sync selected farm with farms list changes
  useEffect(() => {
    if (farms.length > 0) {
        // If no farm selected, or selected farm deleted, select first one
        if (!selectedFarm || !farms.find(f => f.id === selectedFarm.id)) {
            setSelectedFarm(farms[0]);
        }
    } else {
        setSelectedFarm(null);
    }
  }, [farms, selectedFarm]);

  // Calculate Stats
  const today = new Date().toISOString().split('T')[0];
  
  // -- SEPARATION LOGIC --
  // 1. Transactions filtered by selected Farm
  const farmTransactions = selectedFarm 
    ? transactions.filter(t => t.farmId === selectedFarm.id || t.type === 'payment') 
    : [];

  const strictFarmTransactions = selectedFarm
    ? transactions.filter(t => t.farmId === selectedFarm.id)
    : [];

  // Total Sales Today
  const todayTransactions = strictFarmTransactions.filter(t => t.date.startsWith(today) && t.type === 'sale');
  const salesToday = todayTransactions.reduce((acc, t) => acc + (t.totalPrice || 0), 0);

  // Recent Transactions
  const recentTransactions = selectedFarm 
    ? transactions.filter(t => t.farmId === selectedFarm.id || (t.type === 'payment' && t.farmId === selectedFarm.id)).slice(0, 5) 
    : []; 

  // -- GLOBAL LOGIC --
  // Total Debt (Specific to Farm if selected, otherwise global)
  const totalDebt = selectedFarm
    ? traders.reduce((acc, t) => acc + (t.farmDebts?.[selectedFarm.id] || 0), 0)
    : traders.reduce((acc, t) => acc + (t.debt || 0), 0);

  // Late traders count based on selected farm debt
  const lateTradersCount = traders.filter(t => {
      const debtToCheck = selectedFarm ? (t.farmDebts?.[selectedFarm.id] || 0) : t.debt;
      return debtToCheck > 0;
  }).length;


  return (
    <div className="flex flex-col h-full overflow-y-auto no-scrollbar pb-24 bg-background-light dark:bg-background-dark text-text-main-light dark:text-text-main-dark transition-colors duration-300">
      {/* Top App Bar */}
      <header className="sticky top-0 z-30 bg-surface-light/80 dark:bg-surface-dark/80 backdrop-blur-md border-b border-border-light dark:border-border-dark px-4 pt-4 pb-2">
        <div className="flex items-center justify-between h-14">
          {/* Restored Hamburger Menu */}
          <button className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <span className="material-symbols-outlined text-2xl text-gray-700 dark:text-gray-200">menu</span>
          </button>
          
          <div className="flex items-center justify-center flex-1 mx-2 relative z-50">
            <div className="relative">
              <button 
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-surface-dark rounded-full hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors border border-border-light dark:border-border-dark shadow-sm"
              >
                <span className="text-sm font-bold text-text-main-light dark:text-text-main-dark max-w-[150px] truncate">
                    {selectedFarm ? selectedFarm.name : 'إضافة مزرعة'}
                </span>
                <span className={`material-symbols-outlined text-sm text-text-secondary-light dark:text-text-secondary-dark transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`}>expand_more</span>
              </button>

              {/* Dropdown Menu */}
              {isDropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsDropdownOpen(false)}></div>
                    <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 w-56 bg-surface-light dark:bg-surface-dark rounded-xl shadow-xl border border-border-light dark:border-border-dark overflow-hidden z-50 py-1 animate-in fade-in zoom-in duration-200">
                        {farms.length > 0 ? (
                            <div className="max-h-48 overflow-y-auto no-scrollbar">
                                {farms.map(farm => (
                                    <button
                                        key={farm.id}
                                        onClick={() => {
                                            setSelectedFarm(farm);
                                            setIsDropdownOpen(false);
                                        }}
                                        className={`w-full text-start px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm flex items-center justify-between ${selectedFarm?.id === farm.id ? 'text-primary font-bold bg-primary/5' : 'text-text-main-light dark:text-text-main-dark'}`}
                                    >
                                        <span className="truncate">{farm.name}</span>
                                        {selectedFarm?.id === farm.id && <span className="material-symbols-outlined text-lg shrink-0 text-primary">check</span>}
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <div className="px-4 py-6 text-center text-sm text-text-secondary-light dark:text-text-secondary-dark flex flex-col items-center gap-2">
                                <span className="material-symbols-outlined text-3xl opacity-50">agriculture</span>
                                <span>لا توجد مزارع مسجلة</span>
                            </div>
                        )}
                        <div className="h-px bg-border-light dark:bg-border-dark my-1"></div>
                        <button 
                            onClick={() => {
                                navigate('/farms');
                                setIsDropdownOpen(false);
                            }}
                            className="w-full text-start px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm text-primary font-bold flex items-center gap-2"
                        >
                            <span className="material-symbols-outlined text-lg">add_circle</span>
                            <span>إدارة المزارع</span>
                        </button>
                    </div>
                  </>
              )}
            </div>
          </div>
          
          <button className="relative flex items-center justify-center w-10 h-10 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <span className="material-symbols-outlined text-2xl text-gray-700 dark:text-gray-200">notifications</span>
            {todayTransactions.length > 0 && <span className="absolute top-2 right-2 w-2 h-2 bg-danger rounded-full ring-2 ring-surface-light dark:ring-surface-dark"></span>}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-col gap-6 p-4">
        {/* Welcome Message */}
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-text-main-light dark:text-text-main-dark">أهلاً بك 👋</h1>
          <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
            {userName} - ملخص نشاط {selectedFarm ? selectedFarm.name : 'المزرعة'} اليوم
          </p>
        </div>

        {/* Stats Cards Grid - Compact Version */}
        <div className="grid grid-cols-2 gap-3">
          {/* Sales Card - Green */}
          <div className="bg-surface-light dark:bg-surface-dark p-3 rounded-xl shadow-sm border border-border-light dark:border-border-dark flex flex-col gap-2 relative overflow-hidden group">
            {/* Restored decorative gradient circle */}
            <div className="absolute top-0 right-0 w-16 h-16 bg-success/5 rounded-bl-full -mr-2 -mt-2 transition-transform group-hover:scale-110"></div>
            
            <div className="flex items-center gap-2 z-10">
              <div className="w-7 h-7 rounded-full bg-success/10 flex items-center justify-center text-success">
                <span className="material-symbols-outlined text-base">payments</span>
              </div>
              <span className="text-xs font-bold text-text-secondary-light dark:text-text-secondary-dark">مبيعات اليوم</span>
            </div>
            <div className="flex flex-col z-10 px-1">
              <span className="text-xl font-bold text-text-main-light dark:text-text-main-dark">{salesToday.toLocaleString()}</span>
              <span className="text-[10px] text-text-secondary-light dark:text-text-secondary-dark mt-0.5">ج.م (للمزرعة الحالية)</span>
            </div>
          </div>

          {/* Debt Card - Red */}
          <div className="bg-surface-light dark:bg-surface-dark p-3 rounded-xl shadow-sm border border-border-light dark:border-border-dark flex flex-col gap-2 relative overflow-hidden group">
            {/* Restored decorative gradient circle */}
            <div className="absolute top-0 right-0 w-16 h-16 bg-danger/5 rounded-bl-full -mr-2 -mt-2 transition-transform group-hover:scale-110"></div>
            
            <div className="flex items-center gap-2 z-10">
              <div className="w-7 h-7 rounded-full bg-danger/10 flex items-center justify-center text-danger">
                <span className="material-symbols-outlined text-base">account_balance_wallet</span>
              </div>
              <span className="text-xs font-bold text-text-secondary-light dark:text-text-secondary-dark">{selectedFarm ? 'ديون المزرعة' : 'إجمالي الديون'}</span>
            </div>
            <div className="flex flex-col z-10 px-1">
              <span className="text-xl font-bold text-text-main-light dark:text-text-main-dark">{totalDebt.toLocaleString()}</span>
              <span className="text-[10px] text-text-secondary-light dark:text-text-secondary-dark mt-0.5">ج.م ({selectedFarm ? selectedFarm.name : 'الكل'})</span>
            </div>
            <div className="flex items-center gap-1 mt-auto pt-1">
              <span className={`material-symbols-outlined text-[10px] ${lateTradersCount > 0 ? 'text-warning' : 'text-success'}`}>warning</span>
              <span className={`text-[9px] font-bold ${lateTradersCount > 0 ? 'text-warning' : 'text-success'}`}>
                {lateTradersCount > 0 ? `${lateTradersCount} تجار مدينون` : 'لا توجد ديون'}
              </span>
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-text-main-light dark:text-text-main-dark">أحدث المعاملات</h3>
            <button 
                onClick={() => navigate('/reports')}
                className="text-sm font-medium text-primary hover:text-primary-dark transition-colors"
            >
                عرض الكل
            </button>
          </div>
          <div className="flex flex-col gap-3">
            {recentTransactions.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-text-secondary-light dark:text-text-secondary-dark">
                    <span className="material-symbols-outlined text-4xl mb-2 opacity-30">receipt_long</span>
                    <p className="text-sm">لا توجد معاملات لهذه المزرعة</p>
                </div>
            ) : (
                recentTransactions.map(t => (
                    <div key={t.id} className="bg-surface-light dark:bg-surface-dark p-4 rounded-xl shadow-sm border border-border-light dark:border-border-dark flex items-center justify-between group active:scale-[0.98] transition-all cursor-pointer">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-primary font-bold text-lg">
                                {t.traderName.charAt(0)}
                            </div>
                            <div className="flex flex-col gap-0.5">
                                <h4 className="font-bold text-text-main-light dark:text-text-main-dark line-clamp-1">{t.traderName}</h4>
                                <div className="flex items-center gap-2 text-xs text-text-secondary-light dark:text-text-secondary-dark">
                                    {t.type === 'sale' && (
                                        <>
                                            <span>{t.quantity} طبق</span>
                                            <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600"></span>
                                        </>
                                    )}
                                    <span>{new Date(t.date).toLocaleDateString('ar-EG')}</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col items-end gap-0.5">
                            <span className="font-bold text-text-main-light dark:text-text-main-dark dir-ltr">
                                {t.type === 'sale' ? t.totalPrice?.toLocaleString() : t.amount.toLocaleString()} ج.م
                            </span>
                            {/* Tags */}
                            {t.type === 'sale' && (
                                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${t.amount > 0 ? 'text-danger bg-danger-light dark:bg-danger/20' : 'text-success bg-success-light dark:bg-success/20'}`}>
                                    {t.amount > 0 ? `متبقي ${t.amount}` : 'مدفوع'}
                                </span>
                            )}
                            {t.type === 'payment' && (
                                <span className="text-xs font-medium text-success bg-success-light dark:bg-success/20 px-2 py-0.5 rounded-full">
                                    سداد
                                </span>
                            )}
                        </div>
                    </div>
                ))
            )}
          </div>
        </div>
      </div>
      
      {/* Floating Action Button - Reverted to have slight shadow/presence */}
      <div className="fixed bottom-24 left-6 z-40">
        <button 
          onClick={() => navigate('/add-sale')}
          className="flex items-center justify-center w-14 h-14 bg-primary text-white rounded-full shadow-[0_4px_20px_rgba(37,99,235,0.4)] hover:shadow-[0_6px_25px_rgba(37,99,235,0.6)] hover:scale-105 active:scale-95 transition-all duration-300"
        >
          <span className="material-symbols-outlined text-3xl font-semibold">add</span>
        </button>
      </div>
    </div>
  );
};

export default Dashboard;