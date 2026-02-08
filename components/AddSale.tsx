import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../AppContext';

const AddSale: React.FC = () => {
  const navigate = useNavigate();
  const { farms, traders, addTransaction } = useApp(); // Use Context
  
  // Form State
  const [farmId, setFarmId] = useState('');
  const [traderId, setTraderId] = useState('');
  const [quantity, setQuantity] = useState<string>('');
  const [price, setPrice] = useState<string>('');
  const [paid, setPaid] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Calculations
  const quantityNum = parseFloat(quantity) || 0;
  const priceNum = parseFloat(price) || 0;
  const paidNum = parseFloat(paid) || 0;
  
  const totalAmount = quantityNum * priceNum;
  const remaining = totalAmount - paidNum;

  const handleSave = async () => {
    if (!farmId || !traderId || !quantity || !price) return;

    const selectedFarm = farms.find(f => f.id === farmId);

    setIsSubmitting(true);
    // Use Context Action
    const success = await addTransaction({
        traderId,
        farmId,
        farmName: selectedFarm?.name,
        type: 'sale',
        amount: remaining, // This is the Debt impact
        totalPrice: totalAmount, // Full value of the sale
        paidAmount: paidNum, // Amount paid now
        quantity: quantityNum,
        unit: 'tray',
        status: remaining > 0 ? 'credit' : 'completed'
    });
    setIsSubmitting(false);
    
    if (success) {
        navigate(-1);
    }
  };

  return (
    <div className="flex flex-col h-full bg-background-light dark:bg-background-dark font-body antialiased">
      {/* Top App Bar */}
      <header className="sticky top-0 z-50 bg-surface-light/80 dark:bg-surface-dark/80 backdrop-blur-md border-b border-border-light dark:border-border-dark transition-colors duration-300">
        <div className="max-w-md mx-auto px-4 h-14 flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="text-text-secondary-light dark:text-text-secondary-dark hover:text-text-main-light dark:hover:text-text-main-dark transition-colors text-sm font-medium" type="button">
            إلغاء
          </button>
          <h1 className="text-text-main-light dark:text-text-main-dark text-lg font-bold leading-tight tracking-[-0.015em]">إضافة عملية بيع</h1>
          <div className="w-8"></div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-md mx-auto p-4 flex flex-col gap-6 pb-24 overflow-y-auto no-scrollbar">
        {/* Header Image */}
        <div className="w-full h-32 rounded-2xl overflow-hidden relative shadow-sm shrink-0 bg-gray-100 dark:bg-gray-800">
          <img alt="Egg Illustration" className="w-full h-full object-cover opacity-80 mix-blend-multiply dark:mix-blend-normal dark:opacity-60" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBKVc2mRLColI1fJ5qYx5WGyeNCbkIDdPvGMgjgY1LFsMvQNydhqIDeS5hkeMYqvnFRcwp5_h8bnuLGFEQ8ru5mKMaD_nYYbHhwXl9o2HVQ56vDCkgR9cV7aXLewZy8cMosFNaoHTxRk-bpTIxn8qWSsOFmUYaNaQTvt9Z7_DXSliskWt5WMdtcepuhfW8kb1JE7tGbC8lL7IrbpS4hJclMAVSQHOUsb-134IFJ3VzbxZdGH0nggES-rBEd86Q09losoTZ4wkvshMU" />
          <div className="absolute bottom-3 right-4">
            <p className="text-xs text-primary font-bold bg-white/90 dark:bg-surface-dark/90 px-2 py-1 rounded-full backdrop-blur-sm text-text-main-light dark:text-text-main-dark">تسجيل مبيعات جديدة</p>
          </div>
        </div>

        {/* Section 1: Data Selection */}
        <section className="space-y-4">
          <h2 className="text-text-main-light dark:text-text-main-dark text-xl font-bold px-1">بيانات المزرعة والتاجر</h2>
          <div className="bg-surface-light dark:bg-surface-dark rounded-2xl p-4 shadow-sm border border-border-light dark:border-border-dark space-y-4">
            {/* Farm Select */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark">المزرعة</label>
              <div className="relative">
                <select 
                    value={farmId}
                    onChange={(e) => setFarmId(e.target.value)}
                    className="w-full h-12 pr-4 pl-10 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl text-text-main-light dark:text-text-main-dark focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all cursor-pointer appearance-none"
                >
                  <option value="" disabled>اختر المزرعة</option>
                  {farms.map(farm => (
                      <option key={farm.id} value={farm.id}>{farm.name}</option>
                  ))}
                </select>
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary-light pointer-events-none">expand_more</span>
              </div>
            </div>
            {/* Trader Select */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark">التاجر</label>
              <div className="relative">
                <select 
                    value={traderId}
                    onChange={(e) => setTraderId(e.target.value)}
                    className="w-full h-12 pr-4 pl-10 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl text-text-main-light dark:text-text-main-dark focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all cursor-pointer appearance-none"
                >
                  <option value="" disabled>اختر التاجر</option>
                  {traders.map(trader => (
                      <option key={trader.id} value={trader.id}>{trader.name}</option>
                  ))}
                </select>
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary-light pointer-events-none">expand_more</span>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Sale Details */}
        <section className="space-y-4">
          <h2 className="text-text-main-light dark:text-text-main-dark text-xl font-bold px-1">تفاصيل البيع</h2>
          <div className="bg-surface-light dark:bg-surface-dark rounded-2xl p-4 shadow-sm border border-border-light dark:border-border-dark space-y-5">
            {/* Quantity */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark">الكمية</label>
                <span className="text-xs font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-md">طبق</span>
              </div>
              <div className="relative">
                <input 
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full h-12 pr-4 pl-10 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl text-text-main-light dark:text-text-main-dark font-semibold text-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all placeholder:font-normal placeholder:text-gray-400 text-right" 
                    placeholder="0" 
                    type="number" 
                    inputMode="numeric"
                />
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary-light pointer-events-none">egg_alt</span>
              </div>
            </div>
            {/* Price Per Unit */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark">السعر (للطبق)</label>
              <div className="relative">
                <input 
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full h-12 pr-4 pl-10 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl text-text-main-light dark:text-text-main-dark font-semibold text-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all placeholder:font-normal placeholder:text-gray-400 text-right" 
                    placeholder="0.00" 
                    type="number" 
                    inputMode="decimal"
                />
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary-light pointer-events-none">attach_money</span>
              </div>
            </div>
            {/* Amount Paid */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark">المبلغ المدفوع</label>
              <div className="relative">
                <input 
                    value={paid}
                    onChange={(e) => setPaid(e.target.value)}
                    className="w-full h-12 pr-4 pl-10 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl text-text-main-light dark:text-text-main-dark font-semibold text-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all placeholder:font-normal placeholder:text-gray-400 text-right" 
                    placeholder="0.00" 
                    type="number" 
                    inputMode="decimal"
                />
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary-light pointer-events-none">payments</span>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Calculation Summary - Removed Glow */}
        <section className="mt-2">
          <div className="bg-gradient-to-br from-surface-light to-background-light dark:from-surface-dark dark:to-background-dark rounded-2xl p-5 shadow-sm border border-border-light dark:border-border-dark relative overflow-hidden group">
            <div className="flex flex-col gap-4 relative z-10">
              <div className="flex justify-between items-center border-b border-border-light dark:border-border-dark/30 pb-3">
                <span className="text-text-secondary-light dark:text-text-secondary-dark font-medium">إجمالي المبلغ</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-text-main-light dark:text-text-main-dark">{totalAmount.toLocaleString()}</span>
                  <span className="text-xs text-text-secondary-light dark:text-text-secondary-dark font-medium">ج.م</span>
                </div>
              </div>
              <div className="flex justify-between items-center pt-1">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${remaining > 0 ? 'bg-red-500' : 'bg-green-500'}`}></span>
                  <span className="text-text-secondary-light dark:text-text-secondary-dark font-medium">المتبقي (دين)</span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className={`text-xl font-bold ${remaining > 0 ? 'text-red-500' : 'text-green-500'}`}>{remaining.toLocaleString()}</span>
                  <span className="text-xs text-text-secondary-light dark:text-text-secondary-dark font-medium">ج.م</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-surface-light dark:bg-surface-dark border-t border-border-light dark:border-border-dark z-40 pb-safe">
        <div className="max-w-md mx-auto">
          <button 
            onClick={handleSave}
            disabled={!farmId || !traderId || !quantity || !price || isSubmitting}
            className={`w-full h-14 rounded-xl flex items-center justify-center gap-2 shadow-lg transition-all text-white ${
                !farmId || !traderId || !quantity || !price || isSubmitting
                ? 'bg-gray-300 dark:bg-gray-700 cursor-not-allowed text-gray-500 dark:text-gray-500 shadow-none' 
                : 'bg-primary hover:bg-primary-dark active:scale-[0.98] shadow-primary/20'
            }`}
          >
             {isSubmitting ? (
                <span className="material-symbols-outlined animate-spin font-bold">progress_activity</span>
             ) : (
                <>
                    <span className="material-symbols-outlined font-bold">save</span>
                    <span className="font-bold text-lg">حفظ العملية</span>
                </>
             )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddSale;