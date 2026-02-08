import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../AppContext';

const FarmsList: React.FC = () => {
  const navigate = useNavigate();
  const { farms, addFarm, deleteFarm } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newFarmName, setNewFarmName] = useState('');
  const [newFarmCapacity, setNewFarmCapacity] = useState('');

  const handleAddFarm = async () => {
    if (newFarmName && newFarmCapacity) {
        setIsSubmitting(true);
        const success = await addFarm(newFarmName, newFarmCapacity);
        setIsSubmitting(false);
        if (success) {
            setNewFarmName('');
            setNewFarmCapacity('');
            setShowModal(false);
        }
    }
  };

  return (
    <div className="flex flex-col h-full bg-background-light dark:bg-background-dark pb-24 font-display relative">
      {/* Header */}
      <header className="sticky top-0 z-10 flex items-center justify-between px-4 py-4 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-md">
        <div className="flex items-center gap-3">
            <button 
                onClick={() => navigate(-1)}
                className="flex h-10 w-10 items-center justify-center rounded-full text-text-light dark:text-text-dark hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
            <span className="material-symbols-outlined text-[28px]">arrow_forward</span>
            </button>
            <h1 className="text-xl font-bold text-text-light dark:text-text-dark">إدارة المزارع</h1>
        </div>
        <button 
            onClick={() => setShowModal(true)}
            className="flex items-center justify-center bg-primary hover:bg-primary-dark text-black size-10 rounded-full transition-colors shadow-lg shadow-primary/30"
        >
          <span className="material-symbols-outlined !text-[24px]">add</span>
        </button>
      </header>

      <main className="flex-1 px-4 space-y-4 overflow-y-auto no-scrollbar">
        {farms.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                <span className="material-symbols-outlined text-6xl mb-2 opacity-50">agriculture</span>
                <p>لا توجد مزارع مسجلة</p>
            </div>
        ) : (
            farms.map((farm) => (
                <div key={farm.id} className="bg-surface-light dark:bg-surface-dark p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 group transition-all">
                    <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-green-100 dark:bg-green-900/30 text-green-600 flex items-center justify-center">
                                <span className="material-symbols-outlined text-2xl">agriculture</span>
                            </div>
                            <div>
                                <h3 className="font-bold text-lg text-gray-900 dark:text-white">{farm.name}</h3>
                                <p className="text-xs text-gray-500 dark:text-gray-400">سعة: {farm.capacity || 'غير محدد'} دجاجة</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                             <div className="px-2 py-1 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 text-xs font-bold rounded-lg">
                                نشط
                            </div>
                            <button 
                                onClick={() => deleteFarm(farm.id)}
                                className="w-8 h-8 flex items-center justify-center rounded-full bg-red-50 hover:bg-red-100 text-red-500"
                            >
                                <span className="material-symbols-outlined text-lg">delete</span>
                            </button>
                        </div>
                       
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div className="bg-gray-50 dark:bg-gray-800/50 p-2 rounded-lg text-center">
                            <p className="text-xs text-gray-500 mb-1">الإنتاج اليومي</p>
                            <p className="font-bold text-gray-900 dark:text-white">-- <span className="text-[10px] font-normal">طبق</span></p>
                        </div>
                        <div className="bg-gray-50 dark:bg-gray-800/50 p-2 rounded-lg text-center">
                            <p className="text-xs text-gray-500 mb-1">المخزون</p>
                            <p className="font-bold text-gray-900 dark:text-white">-- <span className="text-[10px] font-normal">طبق</span></p>
                        </div>
                    </div>
                </div>
            ))
        )}
      </main>

      {/* Add Farm Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-[#1a2e1a] w-full max-w-sm rounded-2xl p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
                <h2 className="text-xl font-bold mb-4 text-center dark:text-white">إضافة مزرعة جديدة</h2>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">اسم المزرعة</label>
                        <input 
                            type="text" 
                            value={newFarmName}
                            onChange={(e) => setNewFarmName(e.target.value)}
                            className="w-full rounded-xl border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white focus:border-primary focus:ring-primary"
                            placeholder="مثال: مزرعة الخير"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">السعة التقريبية</label>
                        <input 
                            type="text" 
                            value={newFarmCapacity}
                            onChange={(e) => setNewFarmCapacity(e.target.value)}
                            className="w-full rounded-xl border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white focus:border-primary focus:ring-primary"
                            placeholder="عدد الدجاج"
                        />
                    </div>
                    <div className="flex gap-3 pt-2">
                        <button 
                            onClick={handleAddFarm}
                            disabled={isSubmitting}
                            className="flex-1 bg-primary text-black font-bold py-3 rounded-xl hover:bg-green-400 transition-colors flex items-center justify-center"
                        >
                            {isSubmitting ? <span className="material-symbols-outlined animate-spin text-sm">progress_activity</span> : 'إضافة'}
                        </button>
                        <button 
                            onClick={() => setShowModal(false)}
                            className="flex-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-bold py-3 rounded-xl hover:bg-gray-200 transition-colors"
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

export default FarmsList;