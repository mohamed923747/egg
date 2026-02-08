import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../AppContext';

const TradersList: React.FC = () => {
  const navigate = useNavigate();
  const { traders, addTrader, deleteTrader } = useApp();
  
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newType, setNewType] = useState('جملة');

  const handleAddTrader = async () => {
    if (newName && newPhone) {
        setIsSubmitting(true);
        const success = await addTrader(newName, newPhone, newType);
        setIsSubmitting(false);
        if (success) {
            setNewName('');
            setNewPhone('');
            setShowModal(false);
        }
    }
  };

  return (
    <div className="flex flex-col h-full bg-background-light dark:bg-background-dark relative">
      {/* Header */}
      <header className="flex items-center justify-between p-4 pb-2 bg-surface-light dark:bg-surface-dark sticky top-0 z-10 shadow-sm transition-colors duration-200 border-b border-transparent dark:border-border-dark">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center justify-center p-2 rounded-full hover:bg-background-light dark:hover:bg-background-dark transition-colors text-text-main-light dark:text-text-main-dark"
          >
            <span className="material-symbols-outlined !text-[24px]">arrow_forward</span>
          </button>
          <h1 className="text-xl font-bold tracking-tight text-text-main-light dark:text-text-main-dark">قائمة التجار</h1>
        </div>
        <button 
            onClick={() => setShowModal(true)}
            className="flex items-center justify-center bg-primary hover:bg-primary-dark text-white size-10 rounded-full transition-colors shadow-lg shadow-primary/30"
        >
          <span className="material-symbols-outlined !text-[24px]">add</span>
        </button>
      </header>

      {/* Search Area */}
      <div className="px-4 py-3 bg-surface-light dark:bg-surface-dark pb-6 rounded-b-xl shadow-sm mb-4 transition-colors duration-200 border-b border-border-light dark:border-border-dark">
        <div className="relative w-full group">
          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-text-secondary-light dark:text-text-secondary-dark group-focus-within:text-primary transition-colors">
            <span className="material-symbols-outlined !text-[24px]">search</span>
          </div>
          <input 
            className="block w-full h-12 pr-10 pl-4 bg-background-light dark:bg-background-dark border-transparent rounded-xl text-text-main-light dark:text-text-main-dark placeholder-text-secondary-light dark:placeholder-text-secondary-dark focus:border-primary focus:bg-white dark:focus:bg-surface-dark focus:ring-0 transition-all duration-200" 
            placeholder="بحث عن تاجر..." 
            type="text" 
          />
        </div>
      </div>

      {/* Traders List */}
      <main className="flex-1 px-4 space-y-3 pb-24 overflow-y-auto no-scrollbar">
        {traders.length === 0 ? (
             <div className="flex flex-col items-center justify-center h-64 text-text-secondary-light dark:text-text-secondary-dark">
                <span className="material-symbols-outlined text-6xl mb-2 opacity-50">groups</span>
                <p>لا يوجد تجار</p>
            </div>
        ) : (
            traders.map((trader) => (
                <div key={trader.id} onClick={() => navigate(`/trader/${trader.id}`)} className="bg-surface-light dark:bg-surface-dark p-4 rounded-xl shadow-sm border border-border-light dark:border-border-dark hover:border-primary/50 transition-all duration-200 group cursor-pointer active:scale-[0.98]">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="relative shrink-0">
                        <div className="size-12 rounded-full bg-primary/10 text-primary dark:text-primary-dark flex items-center justify-center font-bold text-lg border border-primary/20">
                            {trader.name.charAt(0)}
                        </div>
                      </div>
                      <div className="flex flex-col">
                        <h3 className="text-base font-bold text-text-main-light dark:text-text-main-dark leading-tight group-hover:text-primary transition-colors">{trader.name}</h3>
                        <div className="flex items-center gap-1 mt-1 text-text-secondary-light dark:text-text-secondary-dark">
                          <span className="material-symbols-outlined !text-[16px]">call</span>
                          <span className="text-xs font-medium font-sans dir-ltr text-text-secondary-light dark:text-text-secondary-dark">{trader.phone}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className={`text-base font-bold font-sans ${trader.debt > 0 ? 'text-danger' : 'text-success'}`}>
                          {trader.debt.toLocaleString()} <span className="text-xs font-display text-text-secondary-light dark:text-text-secondary-dark">ج.م</span>
                      </span>
                      <div className="flex gap-2">
                        <button 
                            onClick={(e) => { e.stopPropagation(); deleteTrader(trader.id); }} 
                            className="size-8 rounded-full bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 flex items-center justify-center text-red-500 dark:text-red-400 transition-colors"
                        >
                            <span className="material-symbols-outlined !text-[18px]">delete</span>
                        </button>
                        <button onClick={(e) => e.stopPropagation()} className="size-8 rounded-full bg-background-light dark:bg-background-dark hover:bg-primary hover:text-white flex items-center justify-center text-text-secondary-light dark:text-text-secondary-dark transition-colors">
                            <span className="material-symbols-outlined !text-[18px]">phone_enabled</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
            ))
        )}
      </main>

      {/* Add Trader Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-surface-dark w-full max-w-sm rounded-2xl p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
                <h2 className="text-xl font-bold mb-4 text-center text-text-main-light dark:text-text-main-dark">إضافة تاجر جديد</h2>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark mb-1">اسم التاجر</label>
                        <input 
                            type="text" 
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                            className="w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-background-dark dark:text-white focus:border-primary focus:ring-primary"
                            placeholder="الاسم الثلاثي"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark mb-1">رقم الهاتف</label>
                        <input 
                            type="tel" 
                            value={newPhone}
                            onChange={(e) => setNewPhone(e.target.value)}
                            className="w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-background-dark dark:text-white focus:border-primary focus:ring-primary text-right"
                            placeholder="01xxxxxxxxx"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark mb-1">نوع التعامل</label>
                        <select
                            value={newType}
                            onChange={(e) => setNewType(e.target.value)}
                            className="w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-background-dark dark:text-white focus:border-primary focus:ring-primary"
                        >
                            <option value="جملة">جملة</option>
                            <option value="تجزئة">تجزئة</option>
                            <option value="آجل">آجل</option>
                        </select>
                    </div>
                    <div className="flex gap-3 pt-2">
                        <button 
                            onClick={handleAddTrader}
                            disabled={isSubmitting}
                            className="flex-1 bg-primary text-white font-bold py-3 rounded-xl hover:bg-primary-dark transition-colors flex items-center justify-center"
                        >
                            {isSubmitting ? <span className="material-symbols-outlined animate-spin text-sm">progress_activity</span> : 'إضافة'}
                        </button>
                        <button 
                            onClick={() => setShowModal(false)}
                            className="flex-1 bg-gray-100 dark:bg-gray-700 text-text-main-light dark:text-text-main-dark font-bold py-3 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                        >
                            إلغاء
                        </button>
                    </div>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default TradersList;