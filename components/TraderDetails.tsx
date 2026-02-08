import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../AppContext';
import { Transaction } from '../types';

const TraderDetails: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { traders, transactions, farms, addTransaction, updateTransaction, deleteTransaction, updateTrader } = useApp();

  // Modal State
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [selectedFarmId, setSelectedFarmId] = useState<string>(''); // For Payment

  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [editQuantity, setEditQuantity] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editPaid, setEditPaid] = useState('');
  const [editPaymentAmount, setEditPaymentAmount] = useState('');

  // Trader Edit State
  const [showTraderEditModal, setShowTraderEditModal] = useState(false);
  const [editTraderName, setEditTraderName] = useState('');
  const [editTraderPhone, setEditTraderPhone] = useState('');
  const [editTraderType, setEditTraderType] = useState('جملة');

  // Find Trader
  const trader = traders.find(t => t.id === id);

  // Initialize selectedFarmId when modal opens with first available farm or one with debt
  useEffect(() => {
    if (showPaymentModal && farms.length > 0 && !selectedFarmId) {
        // Try to find a farm where the trader has debt
        const indebtedFarm = farms.find(f => (trader?.farmDebts?.[f.id] || 0) > 0);
        setSelectedFarmId(indebtedFarm ? indebtedFarm.id : farms[0].id);
    }
  }, [showPaymentModal, farms, trader, selectedFarmId]);

  // Get Trader's Transactions
  const traderTransactions = useMemo(() => {
    return transactions
      .filter(t => t.traderId === id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, id]);

  const handleAddPayment = () => {
    if (!paymentAmount || !id || !selectedFarmId) return;
    const selectedFarm = farms.find(f => f.id === selectedFarmId);
    
    addTransaction({
        traderId: id,
        farmId: selectedFarmId,
        farmName: selectedFarm?.name,
        type: 'payment',
        amount: parseFloat(paymentAmount),
        status: 'completed'
    });
    setPaymentAmount('');
    setShowPaymentModal(false);
  };

  const openEditModal = (t: Transaction) => {
    setEditingTransaction(t);
    if (t.type === 'sale') {
        setEditQuantity(t.quantity?.toString() || '0');
        const unitPrice = t.quantity && t.totalPrice ? (t.totalPrice / t.quantity) : 0;
        setEditPrice(unitPrice.toString());
        setEditPaid(t.paidAmount?.toString() || '0');
    } else {
        setEditPaymentAmount(t.amount.toString());
    }
  };

  const handleUpdateTransaction = () => {
    if (!editingTransaction) return;
    if (editingTransaction.type === 'sale') {
        const qty = parseFloat(editQuantity) || 0;
        const price = parseFloat(editPrice) || 0;
        const paid = parseFloat(editPaid) || 0;
        const total = qty * price;
        const remaining = total - paid;
        updateTransaction(editingTransaction.id, {
            quantity: qty,
            totalPrice: total,
            paidAmount: paid,
            amount: remaining,
            status: remaining > 0 ? 'credit' : 'completed'
        });
    } else {
        const amount = parseFloat(editPaymentAmount) || 0;
        updateTransaction(editingTransaction.id, { amount: amount });
    }
    setEditingTransaction(null);
  };

  const handleDeleteTransaction = (tId: string) => {
      if (window.confirm('هل أنت متأكد من حذف هذا السجل؟ سيتم عكس التأثير المالي على الدين.')) {
          deleteTransaction(tId);
      }
  };

  const openTraderEditModal = () => {
      if (trader) {
          setEditTraderName(trader.name);
          setEditTraderPhone(trader.phone);
          setEditTraderType(trader.type || 'جملة');
          setShowTraderEditModal(true);
      }
  };

  const handleUpdateTrader = () => {
      if (trader && editTraderName && editTraderPhone) {
          updateTrader(trader.id, {
              name: editTraderName,
              phone: editTraderPhone,
              type: editTraderType
          });
          setShowTraderEditModal(false);
      }
  };

  if (!trader) {
    return (
        <div className="flex flex-col h-full items-center justify-center bg-background-light dark:bg-background-dark text-text-main-light dark:text-text-main-dark">
            <p>التاجر غير موجود</p>
            <button onClick={() => navigate(-1)} className="mt-4 text-primary">عودة</button>
        </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-background-light dark:bg-background-dark text-text-main-light dark:text-text-main-dark">
      {/* Top App Bar */}
      <div className="sticky top-0 z-50 bg-white/90 dark:bg-background-dark/90 backdrop-blur-md border-b border-border-light dark:border-border-dark">
        <div className="flex items-center p-4 justify-between h-16">
          <button onClick={() => navigate(-1)} className="flex items-center justify-center p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-text-main-light dark:text-text-main-dark">
            <span className="material-symbols-outlined text-[24px]">arrow_forward</span>
          </button>
          <h2 className="text-text-main-light dark:text-text-main-dark text-lg font-bold flex-1 text-center">تفاصيل التاجر</h2>
          <button 
            onClick={openTraderEditModal}
            className="flex items-center justify-center p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-text-main-light dark:text-text-main-dark"
          >
            <span className="material-symbols-outlined text-[24px]">edit</span>
          </button>
        </div>
      </div>

      {/* Main Content Scroll Area */}
      <div className="flex-1 overflow-y-auto pb-24 no-scrollbar">
        {/* Trader Profile Header */}
        <div className="flex flex-col items-center pt-6 pb-2 px-4 gap-4">
          <div className="relative group">
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-gray-200 to-gray-100 dark:from-gray-700 dark:to-gray-600 p-1 shadow-sm flex items-center justify-center">
               {trader.avatar ? (
                   <img src={trader.avatar} alt={trader.name} className="w-full h-full rounded-full object-cover" />
               ) : (
                   <span className="text-4xl font-bold text-gray-500 dark:text-gray-300">{trader.name.charAt(0)}</span>
               )}
            </div>
            {trader.isVerified && (
                <div className="absolute bottom-0 right-0 bg-primary text-white rounded-full p-1.5 border-[3px] border-white dark:border-background-dark flex items-center justify-center shadow-sm">
                <span className="material-symbols-outlined text-[14px]">verified</span>
                </div>
            )}
          </div>
          <div className="flex flex-col items-center text-center gap-1">
            <h1 className="text-2xl font-bold text-text-main-light dark:text-text-main-dark">{trader.name}</h1>
            <p className="text-text-secondary-light dark:text-text-secondary-dark text-sm font-medium dir-ltr">{trader.phone}</p>
            <span className="px-3 py-1 mt-1 bg-success/10 text-success text-xs rounded-full font-bold">{trader.type || 'تاجر'}</span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 w-full max-w-xs mt-2">
            <a href={`tel:${trader.phone}`} className="flex-1 flex items-center justify-center gap-2 h-11 px-4 rounded-xl bg-gray-100 dark:bg-gray-800 text-text-main-light dark:text-text-main-dark hover:bg-gray-200 dark:hover:bg-gray-700 transition-all active:scale-95">
              <span className="material-symbols-outlined text-[20px]">call</span>
              <span className="text-sm font-bold">اتصال</span>
            </a>
            <button className="flex-1 flex items-center justify-center gap-2 h-11 px-4 rounded-xl bg-green-50 text-green-600 hover:bg-green-100 transition-all active:scale-95 border border-green-200 dark:bg-green-900/10 dark:text-green-400 dark:border-green-900/30">
              <span className="text-sm font-bold">واتساب</span>
            </button>
          </div>
        </div>

        {/* Debt Summary Card - Dark themed */}
        <div className="px-4 py-2">
          <div className="relative overflow-hidden rounded-2xl bg-[#0f172a] p-6 shadow-lg shadow-blue-900/10">
            <div className="absolute inset-0 opacity-20" style={{backgroundImage: "radial-gradient(#3b82f6 1px, transparent 1px)", backgroundSize: "20px 20px"}}></div>
            <div className="relative z-10 flex flex-col gap-1 items-start w-full">
              <div className="flex items-center gap-2 mb-1">
                <span className="material-symbols-outlined text-gray-400 text-[20px]">account_balance_wallet</span>
                <p className="text-gray-300 text-sm font-medium">إجمالي الدين المستحق</p>
              </div>
              <div className="flex items-baseline gap-2 mb-4">
                <p className="text-white text-4xl font-bold tracking-tight">{trader.debt.toLocaleString()}</p>
                <span className="text-primary text-xl font-bold">ج.م</span>
              </div>
              
              {/* Farm Breakdown */}
              <div className="w-full bg-white/5 rounded-xl p-3 backdrop-blur-sm border border-white/10">
                <p className="text-xs text-gray-400 mb-2 font-bold">تفاصيل حسب المزرعة</p>
                <div className="space-y-2">
                    {farms.filter(f => (trader.farmDebts?.[f.id] || 0) !== 0).length === 0 ? (
                        <p className="text-xs text-gray-500">لا توجد ديون مسجلة</p>
                    ) : (
                        farms.filter(f => (trader.farmDebts?.[f.id] || 0) !== 0).map(farm => (
                            <div key={farm.id} className="flex justify-between items-center text-sm border-b border-white/5 last:border-0 pb-1 last:pb-0">
                                <span className="text-gray-300">{farm.name}</span>
                                <span className={`font-bold dir-ltr ${(trader.farmDebts?.[farm.id] || 0) > 0 ? 'text-red-400' : 'text-green-400'}`}>
                                    {(trader.farmDebts?.[farm.id] || 0).toLocaleString()}
                                </span>
                            </div>
                        ))
                    )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Transaction History */}
        <div className="mt-6">
          <div className="flex items-center justify-between px-6 mb-4">
            <h3 className="text-text-main-light dark:text-text-main-dark text-lg font-bold">سجل المعاملات</h3>
            <button className="text-primary text-sm font-bold hover:text-primary-dark transition-colors">عرض الكل</button>
          </div>
          <div className="flex flex-col gap-0">
            {traderTransactions.length === 0 ? (
                <div className="p-8 text-center text-text-secondary-light dark:text-text-secondary-dark">لا توجد معاملات سابقة</div>
            ) : (
                traderTransactions.map((t) => (
                    <div key={t.id} className="relative pl-4 pr-6 py-4 border-b border-border-light dark:border-border-dark hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group">
                        {/* Status Indicator Line: Red for Debt, Green for Paid/Payment */}
                        <div className={`absolute right-0 top-0 bottom-0 w-1 rounded-l-full ${
                            t.type === 'sale' 
                                ? (t.amount > 0 ? 'bg-danger' : 'bg-success') 
                                : 'bg-success'
                        }`}></div>
                        
                        <div className="flex items-start gap-4">
                            <div className={`flex-shrink-0 mt-1 w-10 h-10 rounded-full flex items-center justify-center ${
                                t.type === 'sale' 
                                    ? 'bg-danger-light dark:bg-danger/20 text-danger' 
                                    : 'bg-success-light dark:bg-success/20 text-success'
                            }`}>
                                <span className="material-symbols-outlined text-[20px]">
                                    {t.type === 'sale' ? 'shopping_cart' : 'payments'}
                                </span>
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-start mb-1">
                                    <p className="text-text-main-light dark:text-text-main-dark font-bold text-base truncate">
                                        {t.type === 'sale' ? `بيع بيض - ${t.quantity} طبق` : 'دفعة نقدية'}
                                    </p>
                                    <p className={`font-bold text-base whitespace-nowrap dir-ltr ${
                                        t.type === 'sale' ? 'text-danger' : 'text-success'
                                    }`}>
                                        {t.type === 'sale' 
                                            ? `+${t.amount.toLocaleString()}` 
                                            : `-${t.amount.toLocaleString()}`
                                        } ج.م
                                    </p>
                                </div>
                                <div className="flex justify-between items-center text-xs text-text-secondary-light dark:text-text-secondary-dark">
                                    <div className="flex items-center gap-1">
                                        <span className="material-symbols-outlined text-[14px]">calendar_today</span>
                                        <span>{new Date(t.date).toLocaleDateString('ar-EG')}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {t.farmName && (
                                            <span className="text-[10px] bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-gray-500 truncate max-w-[80px]">
                                                {t.farmName}
                                            </span>
                                        )}
                                        <span className={`px-2 py-0.5 rounded text-[10px] ${
                                            t.type === 'sale' && t.amount > 0
                                                ? 'bg-gray-100 dark:bg-gray-700' 
                                                : 'bg-success-light dark:bg-success/20 text-success'
                                        }`}>
                                            {t.type === 'sale' 
                                                ? (t.amount > 0 ? 'آجل' : 'مكتمل') 
                                                : 'سداد'
                                            }
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                                <button 
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        openEditModal(t);
                                    }}
                                    className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700 text-gray-500 hover:text-primary hover:bg-primary/10 transition-colors"
                                >
                                    <span className="material-symbols-outlined text-[18px]">edit</span>
                                </button>
                                <button 
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeleteTransaction(t.id);
                                    }}
                                    className="w-8 h-8 flex items-center justify-center rounded-full bg-red-50 dark:bg-red-900/20 text-red-500 hover:bg-red-100 transition-colors"
                                >
                                    <span className="material-symbols-outlined text-[18px]">delete</span>
                                </button>
                            </div>
                        </div>
                    </div>
                ))
            )}
          </div>
        </div>
      </div>

      {/* Bottom Fixed Action Button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/90 dark:bg-background-dark/90 backdrop-blur-md border-t border-border-light dark:border-border-dark z-40 pb-safe">
        <div className="max-w-md mx-auto">
          <button 
            onClick={() => setShowPaymentModal(true)}
            className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark active:scale-[0.98] text-white font-bold text-lg h-14 rounded-xl shadow-lg shadow-primary/20 transition-all"
          >
            <span className="material-symbols-outlined text-[24px]">add_circle</span>
            <span>تسجيل دفعة جديدة</span>
          </button>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-surface-dark w-full max-w-sm rounded-2xl p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
                <h2 className="text-xl font-bold mb-4 text-center text-text-main-light dark:text-text-main-dark">تسجيل دفعة نقدية</h2>
                <div className="space-y-4">
                    {/* Farm Select */}
                    <div>
                        <label className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark mb-1">المزرعة المستلمة</label>
                        <div className="relative">
                            <select 
                                value={selectedFarmId}
                                onChange={(e) => setSelectedFarmId(e.target.value)}
                                className="w-full rounded-xl border-border-light dark:border-border-dark dark:bg-background-dark dark:text-white focus:border-primary focus:ring-primary h-12 pr-4 pl-10 appearance-none"
                            >
                                {farms.map(farm => (
                                    <option key={farm.id} value={farm.id}>{farm.name} (دين: {(trader?.farmDebts?.[farm.id] || 0)})</option>
                                ))}
                            </select>
                            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary-light pointer-events-none">expand_more</span>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark mb-1">المبلغ المدفوع</label>
                        <div className="relative">
                            <input 
                                type="number" 
                                value={paymentAmount}
                                onChange={(e) => setPaymentAmount(e.target.value)}
                                className="w-full rounded-xl border-border-light dark:border-border-dark dark:bg-background-dark dark:text-white focus:border-primary focus:ring-primary text-center text-lg font-bold"
                                placeholder="0.00"
                            />
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">ج.م</span>
                        </div>
                    </div>
                    <div className="flex gap-3 pt-2">
                        <button onClick={handleAddPayment} className="flex-1 bg-primary text-white font-bold py-3 rounded-xl hover:bg-primary-dark transition-colors">تأكيد الدفع</button>
                        <button onClick={() => setShowPaymentModal(false)} className="flex-1 bg-gray-100 dark:bg-gray-700 text-text-main-light dark:text-text-main-dark font-bold py-3 rounded-xl hover:bg-gray-200 transition-colors">إلغاء</button>
                    </div>
                </div>
            </div>
        </div>
      )}

      {/* Edit Transaction Modal */}
       {editingTransaction && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-surface-dark w-full max-w-sm rounded-2xl p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
                <h2 className="text-xl font-bold mb-4 text-center text-text-main-light dark:text-text-main-dark">تعديل المعاملة</h2>
                <div className="space-y-4">
                    {editingTransaction.type === 'sale' ? (
                        <>
                            <div>
                                <label className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark mb-1">الكمية</label>
                                <input type="number" value={editQuantity} onChange={(e) => setEditQuantity(e.target.value)} className="w-full rounded-xl border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white focus:border-primary focus:ring-primary text-center font-bold" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark mb-1">السعر</label>
                                <input type="number" value={editPrice} onChange={(e) => setEditPrice(e.target.value)} className="w-full rounded-xl border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white focus:border-primary focus:ring-primary text-center font-bold" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark mb-1">المدفوع</label>
                                <input type="number" value={editPaid} onChange={(e) => setEditPaid(e.target.value)} className="w-full rounded-xl border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white focus:border-primary focus:ring-primary text-center font-bold" />
                            </div>
                        </>
                    ) : (
                        <div>
                            <label className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark mb-1">المبلغ</label>
                            <input type="number" value={editPaymentAmount} onChange={(e) => setEditPaymentAmount(e.target.value)} className="w-full rounded-xl border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white focus:border-primary focus:ring-primary text-center font-bold text-lg" />
                        </div>
                    )}
                    <div className="flex gap-3 pt-2">
                        <button onClick={handleUpdateTransaction} className="flex-1 bg-primary text-white font-bold py-3 rounded-xl hover:bg-primary-dark transition-colors">حفظ</button>
                        <button onClick={() => setEditingTransaction(null)} className="flex-1 bg-gray-100 dark:bg-gray-700 text-text-main-light dark:text-text-main-dark font-bold py-3 rounded-xl hover:bg-gray-200 transition-colors">إلغاء</button>
                    </div>
                </div>
            </div>
          </div>
      )}

      {/* Edit Trader Details Modal */}
      {showTraderEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-surface-dark w-full max-w-sm rounded-2xl p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
                <h2 className="text-xl font-bold mb-4 text-center text-text-main-light dark:text-text-main-dark">تعديل بيانات التاجر</h2>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark mb-1">اسم التاجر</label>
                        <input 
                            type="text" 
                            value={editTraderName}
                            onChange={(e) => setEditTraderName(e.target.value)}
                            className="w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-background-dark dark:text-white focus:border-primary focus:ring-primary"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark mb-1">رقم الهاتف</label>
                        <input 
                            type="tel" 
                            value={editTraderPhone}
                            onChange={(e) => setEditTraderPhone(e.target.value)}
                            className="w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-background-dark dark:text-white focus:border-primary focus:ring-primary text-right"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark mb-1">نوع التعامل</label>
                        <select
                            value={editTraderType}
                            onChange={(e) => setEditTraderType(e.target.value)}
                            className="w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-background-dark dark:text-white focus:border-primary focus:ring-primary"
                        >
                            <option value="جملة">جملة</option>
                            <option value="تجزئة">تجزئة</option>
                            <option value="آجل">آجل</option>
                        </select>
                    </div>
                    <div className="flex gap-3 pt-2">
                        <button 
                            onClick={handleUpdateTrader}
                            className="flex-1 bg-primary text-white font-bold py-3 rounded-xl hover:bg-primary-dark transition-colors"
                        >
                            حفظ
                        </button>
                        <button 
                            onClick={() => setShowTraderEditModal(false)}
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

export default TraderDetails;