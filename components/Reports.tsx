import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../AppContext';

const Reports: React.FC = () => {
  const navigate = useNavigate();
  const { transactions, traders, farms } = useApp();
  
  // Date State
  const today = new Date().toISOString().split('T')[0];
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [selectedFarmId, setSelectedFarmId] = useState<string>('all');
  
  // Quick Filter Helper
  const applyQuickFilter = (period: 'today' | 'week' | 'month' | 'year') => {
    const end = new Date();
    const start = new Date();
    
    if (period === 'today') {
        // start and end are already today
    } else if (period === 'week') {
        start.setDate(start.getDate() - 7);
    } else if (period === 'month') {
        start.setMonth(start.getMonth() - 1);
    } else if (period === 'year') {
        start.setFullYear(start.getFullYear() - 1);
    }
    
    setStartDate(start.toISOString().split('T')[0]);
    setEndDate(end.toISOString().split('T')[0]);
  };

  const handlePrint = () => {
    window.print();
  };

  // Filter Data
  const filteredData = useMemo(() => {
    return transactions.filter(t => {
        const tDate = t.date.split('T')[0];
        const isDateInRange = tDate >= startDate && tDate <= endDate;
        
        let isFarmMatch = true;
        if (selectedFarmId !== 'all') {
            if (t.farmId && t.farmId !== selectedFarmId) isFarmMatch = false;
            if (!t.farmId && t.type === 'sale') isFarmMatch = false; 
        }

        return isDateInRange && isFarmMatch;
    }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [transactions, startDate, endDate, selectedFarmId]);

  // Calculations
  const summary = useMemo(() => {
    let sales = 0;
    let cashIn = 0;
    let countSales = 0;

    filteredData.forEach(t => {
        if (t.type === 'sale') {
            sales += (t.totalPrice || 0);
            cashIn += (t.paidAmount || 0);
            countSales++;
        } else if (t.type === 'payment') {
            cashIn += t.amount;
        }
    });
    
    // New Logic: Net Debt Created = Total Sales - Total Cash In (Payments + Paid Sales)
    // This represents the net change in debt for the selected period.
    const debtCreated = sales - cashIn;

    return { sales, cashIn, debtCreated, countSales };
  }, [filteredData]);

  return (
    <div className="flex flex-col h-full bg-background-light dark:bg-background-dark font-display print:bg-white print:text-black text-text-main-light dark:text-text-main-dark">
      
      {/* Header */}
      <header className="sticky top-0 z-10 flex flex-col bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-md print:hidden border-b border-border-light dark:border-border-dark">
        <div className="flex items-center justify-between px-4 py-3">
            <button onClick={() => navigate(-1)} className="flex h-10 w-10 items-center justify-center rounded-full text-text-main-light dark:text-text-main-dark hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <span className="material-symbols-outlined text-[24px]">arrow_forward</span>
            </button>
            <h1 className="text-lg font-bold text-text-main-light dark:text-text-main-dark">إنشاء تقرير</h1>
            <button onClick={handlePrint} className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-colors" title="طباعة">
                <span className="material-symbols-outlined text-[24px]">print</span>
            </button>
        </div>
        
        <div className="px-4 pb-3 overflow-x-auto no-scrollbar flex gap-2">
            <button onClick={() => setSelectedFarmId('all')} className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-bold transition-colors ${selectedFarmId === 'all' ? 'bg-text-main-light text-white dark:bg-white dark:text-black' : 'bg-surface-light dark:bg-surface-dark text-text-secondary-light dark:text-text-secondary-dark border border-gray-200 dark:border-gray-700'}`}>
                كل المزارع
            </button>
            {farms.map(farm => (
                <button key={farm.id} onClick={() => setSelectedFarmId(farm.id)} className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-bold transition-colors ${selectedFarmId === farm.id ? 'bg-primary text-white' : 'bg-surface-light dark:bg-surface-dark text-text-secondary-light dark:text-text-secondary-dark border border-gray-200 dark:border-gray-700'}`}>
                    {farm.name}
                </button>
            ))}
        </div>
      </header>

      <main className="flex-1 overflow-y-auto no-scrollbar p-4 print:p-0 print:overflow-visible">
        
        {/* Print Header */}
        <div className="hidden print:flex flex-col items-center justify-center mb-6 pb-4 border-b border-gray-300">
            <h1 className="text-3xl font-bold text-black mb-1">تقرير مبيعات ومعاملات</h1>
            <h2 className="text-xl text-gray-600 mb-2">{selectedFarmId === 'all' ? 'جميع المزارع' : farms.find(f => f.id === selectedFarmId)?.name}</h2>
            <div className="flex gap-4 text-sm text-gray-500">
                <p>من: {startDate}</p>
                <p>إلى: {endDate}</p>
            </div>
        </div>

        {/* Controls */}
        <div className="print:hidden space-y-4 mb-6">
            <div className="bg-surface-light dark:bg-surface-dark p-4 rounded-xl border border-border-light dark:border-border-dark shadow-sm">
                <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                        <label className="block text-xs font-bold text-text-secondary-light dark:text-text-secondary-dark mb-1">من تاريخ</label>
                        <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full h-10 rounded-lg border-gray-300 dark:border-gray-700 bg-white dark:bg-background-dark text-text-main-light dark:text-text-main-dark text-sm focus:ring-primary focus:border-primary" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-text-secondary-light dark:text-text-secondary-dark mb-1">إلى تاريخ</label>
                        <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full h-10 rounded-lg border-gray-300 dark:border-gray-700 bg-white dark:bg-background-dark text-text-main-light dark:text-text-main-dark text-sm focus:ring-primary focus:border-primary" />
                    </div>
                </div>
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                    <button onClick={() => applyQuickFilter('today')} className="px-3 py-1.5 bg-gray-100 dark:bg-gray-800 rounded-lg text-xs font-bold text-text-secondary-light dark:text-text-secondary-dark whitespace-nowrap hover:bg-gray-200 dark:hover:bg-gray-700">اليوم</button>
                    <button onClick={() => applyQuickFilter('week')} className="px-3 py-1.5 bg-gray-100 dark:bg-gray-800 rounded-lg text-xs font-bold text-text-secondary-light dark:text-text-secondary-dark whitespace-nowrap hover:bg-gray-200 dark:hover:bg-gray-700">هذا الأسبوع</button>
                    <button onClick={() => applyQuickFilter('month')} className="px-3 py-1.5 bg-gray-100 dark:bg-gray-800 rounded-lg text-xs font-bold text-text-secondary-light dark:text-text-secondary-dark whitespace-nowrap hover:bg-gray-200 dark:hover:bg-gray-700">هذا الشهر</button>
                </div>
            </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-3 mb-6 print:grid-cols-3 print:gap-4">
            <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-900/30 print:border-gray-300 print:bg-white print:border">
                <p className="text-xs text-blue-600 dark:text-blue-400 font-bold mb-1 print:text-black">إجمالي المبيعات</p>
                <p className="text-xl font-bold text-text-main-light dark:text-text-main-dark print:text-black dir-ltr">{summary.sales.toLocaleString()} <span className="text-xs">ج.م</span></p>
            </div>
            <div className="p-4 rounded-2xl bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-900/30 print:border-gray-300 print:bg-white print:border">
                <p className="text-xs text-green-600 dark:text-green-400 font-bold mb-1 print:text-black">التحصيل النقدي</p>
                <p className="text-xl font-bold text-text-main-light dark:text-text-main-dark print:text-black dir-ltr">{summary.cashIn.toLocaleString()} <span className="text-xs">ج.م</span></p>
            </div>
            <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 col-span-2 print:col-span-1 print:border-gray-300 print:bg-white print:border">
                <div className="flex items-center gap-2 mb-1">
                     <p className="text-xs text-red-600 dark:text-red-400 font-bold print:text-black">الآجل (صافي الفرق)</p>
                     <span className="text-[10px] bg-red-200 dark:bg-red-900/40 px-1 rounded text-red-800 dark:text-red-200 print:hidden">المبيعات - التحصيل</span>
                </div>
                <p className={`text-xl font-bold dir-ltr ${summary.debtCreated > 0 ? 'text-text-main-light dark:text-text-main-dark' : 'text-green-600 dark:text-green-400'} print:text-black`}>
                    {summary.debtCreated.toLocaleString()} <span className="text-xs">ج.م</span>
                </p>
            </div>
        </div>

        {/* Table */}
        <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark overflow-hidden shadow-sm print:shadow-none print:border-gray-300">
            <div className="p-4 border-b border-border-light dark:border-border-dark print:border-gray-300 bg-gray-50/50 dark:bg-gray-800/50 print:bg-gray-100">
                <h3 className="font-bold text-text-main-light dark:text-text-main-dark print:text-black">سجل المعاملات التفصيلي</h3>
                <p className="text-xs text-text-secondary-light print:hidden">عدد العمليات: {filteredData.length}</p>
            </div>
            
            <div className="overflow-x-auto">
                <table className="w-full text-right">
                    <thead className="bg-gray-50 dark:bg-gray-800 print:bg-gray-100 text-xs text-text-secondary-light dark:text-text-secondary-dark font-bold">
                        <tr>
                            <th className="px-4 py-3 print:text-black">التاريخ</th>
                            <th className="px-4 py-3 print:text-black">التاجر</th>
                            <th className="px-4 py-3 print:text-black">النوع</th>
                            <th className="px-4 py-3 print:text-black">المبلغ الكلي</th>
                            <th className="px-4 py-3 print:text-black">المدفوع</th>
                            <th className="px-4 py-3 print:text-black">المتبقي</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800 print:divide-gray-300 text-sm">
                        {filteredData.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-4 py-8 text-center text-text-secondary-light">لا توجد بيانات في هذه الفترة</td>
                            </tr>
                        ) : (
                            filteredData.map(t => (
                                <tr key={t.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 print:hover:bg-white">
                                    <td className="px-4 py-3 text-text-secondary-light dark:text-text-secondary-dark whitespace-nowrap print:text-black">
                                        {new Date(t.date).toLocaleDateString('ar-EG')}
                                    </td>
                                    <td className="px-4 py-3 font-bold text-text-main-light dark:text-text-main-dark print:text-black">
                                        {t.traderName}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold print:border print:border-gray-300 print:text-black print:bg-white ${
                                            t.type === 'sale' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                        }`}>
                                            {t.type === 'sale' ? 'بيع' : 'دفعة'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-text-main-light dark:text-text-main-dark font-medium print:text-black">
                                        {t.type === 'sale' ? t.totalPrice?.toLocaleString() : '-'}
                                    </td>
                                    <td className="px-4 py-3 text-success font-medium print:text-black">
                                        {t.type === 'sale' ? t.paidAmount?.toLocaleString() : t.amount.toLocaleString()}
                                    </td>
                                    <td className="px-4 py-3 font-bold print:text-black">
                                        {t.type === 'sale' && t.amount > 0 ? (
                                            <span className="text-danger print:text-black">{t.amount.toLocaleString()}</span>
                                        ) : '-'}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                    {filteredData.length > 0 && (
                        <tfoot className="bg-gray-50 dark:bg-gray-800 print:bg-gray-100 font-bold border-t border-gray-200 dark:border-gray-700 print:border-gray-400">
                            <tr>
                                <td colSpan={3} className="px-4 py-3 text-left print:text-black">المجموع</td>
                                <td className="px-4 py-3 text-text-main-light dark:text-text-main-dark print:text-black">{summary.sales.toLocaleString()}</td>
                                <td className="px-4 py-3 text-success print:text-black">{summary.cashIn.toLocaleString()}</td>
                                <td className="px-4 py-3 text-danger print:text-black dir-ltr">{summary.debtCreated.toLocaleString()}</td>
                            </tr>
                        </tfoot>
                    )}
                </table>
            </div>
        </div>

        <div className="hidden print:block mt-8 text-center text-sm text-gray-500 pt-4 border-t border-gray-300">
            <p>تم استخراج هذا التقرير بتاريخ {new Date().toLocaleDateString('ar-EG')} - {new Date().toLocaleTimeString('ar-EG')}</p>
            <p>نظام إدارة مزارع الوادي</p>
        </div>

      </main>
    </div>
  );
};

export default Reports;