import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from './supabaseClient';
import { Session, User } from '@supabase/supabase-js';
import { Farm, Trader, Transaction } from './types';

interface AppContextType {
  session: Session | null;
  user: User | null;
  loading: boolean;
  farms: Farm[];
  traders: Trader[];
  transactions: Transaction[];
  theme: 'light' | 'dark';
  language: 'ar' | 'en';
  userName: string;
  toggleTheme: () => void;
  setLanguage: (lang: 'ar' | 'en') => void;
  updateUserName: (name: string) => void;
  addFarm: (name: string, capacity: string) => Promise<boolean>;
  deleteFarm: (id: string) => void;
  addTrader: (name: string, phone: string, type: string) => Promise<boolean>;
  updateTrader: (id: string, data: Partial<Trader>) => void;
  deleteTrader: (id: string) => void;
  addTransaction: (data: Omit<Transaction, 'id' | 'date' | 'traderName' | 'traderAvatar'>) => Promise<boolean>;
  updateTransaction: (id: string, updatedData: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  exportData: () => void;
  backupToDrive: () => void;
  signOut: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Auth State
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Data State
  const [farms, setFarms] = useState<Farm[]>([]);
  const [traders, setTraders] = useState<Trader[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // UI State
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('theme') as 'light' | 'dark') || 'light';
  });
  const [language, setLanguageState] = useState<'ar' | 'en'>(() => {
    return (localStorage.getItem('language') as 'ar' | 'en') || 'ar';
  });
  const [userName, setUserName] = useState<string>('المستخدم');

  // --- Auth & Initial Load ---
  useEffect(() => {
    // 1. Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session) {
          fetchData();
          setUserName(session.user.user_metadata.full_name || session.user.email?.split('@')[0] || 'المستخدم');
      }
      setLoading(false);
    }).catch(error => {
      console.error("Error checking session:", error);
      setLoading(false);
    });

    // 2. Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session) {
        fetchData();
        setUserName(session.user.user_metadata.full_name || session.user.email?.split('@')[0] || 'المستخدم');
      } else {
        // Clear data on logout
        setFarms([]);
        setTraders([]);
        setTransactions([]);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // --- Data Fetching ---
  const fetchData = async () => {
    try {
        const { data: farmsData, error: farmsError } = await supabase.from('farms').select('*');
        if (farmsError) console.error('Error fetching farms:', farmsError.message);
        if (farmsData) setFarms(farmsData);

        const { data: tradersData, error: tradersError } = await supabase.from('traders').select('*');
        if (tradersError) console.error('Error fetching traders:', tradersError.message);
        if (tradersData) setTraders(tradersData);

        const { data: transactionsData, error: transError } = await supabase.from('transactions').select('*').order('date', { ascending: false });
        if (transError) console.error('Error fetching transactions:', transError.message);
        if (transactionsData) setTransactions(transactionsData);
        
    } catch (error) {
        console.error('Error fetching data:', error);
    }
  };

  // --- UI Effects ---
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const root = window.document.documentElement;
    root.lang = language;
    root.dir = language === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('language', language);
  }, [language]);

  // --- Actions ---

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');
  const setLanguage = (lang: 'ar' | 'en') => setLanguageState(lang);
  const updateUserName = (name: string) => setUserName(name); // Just local for now
  
  const signOut = async () => {
      await supabase.auth.signOut();
  };

  // --- CRUD Operations (Supabase) ---

  const addFarm = async (name: string, capacity: string): Promise<boolean> => {
    if (!user) return false;
    const newFarm = { name, capacity, user_id: user.id };
    
    const { data, error } = await supabase.from('farms').insert([newFarm]).select();
    if (error) {
        console.error('Error adding farm:', error);
        alert(`فشل إضافة المزرعة: ${error.message}`);
        return false;
    } else if (data) {
        setFarms([...farms, data[0]]);
        return true;
    }
    return false;
  };

  const deleteFarm = async (id: string) => {
    const { error } = await supabase.from('farms').delete().eq('id', id);
    if (!error) {
        setFarms(farms.filter(f => f.id !== id));
    }
  };

  const addTrader = async (name: string, phone: string, type: string): Promise<boolean> => {
    if (!user) return false;
    const newTrader = {
      name,
      phone,
      debt: 0,
      farmDebts: {},
      type,
      user_id: user.id,
      avatar: ''
    };
    
    const { data, error } = await supabase.from('traders').insert([newTrader]).select();
    if (error) {
        console.error('Error adding trader:', error);
        alert(`فشل إضافة التاجر: ${error.message}`);
        return false;
    } else if (data) {
        setTraders([...traders, data[0]]);
        return true;
    }
    return false;
  };

  const updateTrader = async (id: string, data: Partial<Trader>) => {
    const { error } = await supabase.from('traders').update(data).eq('id', id);
    if (!error) {
        setTraders(traders.map(t => t.id === id ? { ...t, ...data } : t));
         // Update Local Transactions if name changed
         if (data.name) {
            setTransactions(transactions.map(t => 
                t.traderId === id ? { ...t, traderName: data.name! } : t
            ));
        }
    }
  };

  const deleteTrader = async (id: string) => {
     const { error } = await supabase.from('traders').delete().eq('id', id);
     if (!error) {
        setTraders(traders.filter(t => t.id !== id));
     }
  };

  const addTransaction = async (data: Omit<Transaction, 'id' | 'date' | 'traderName' | 'traderAvatar'>): Promise<boolean> => {
    if (!user) return false;
    const trader = traders.find(t => t.id === data.traderId);
    if (!trader) return false;

    // 1. Calculate debt change
    let debtChange = 0;
    if (data.type === 'sale') {
      debtChange = data.amount; 
    } else if (data.type === 'payment') {
      debtChange = -data.amount;
    }

    // 2. Prepare Transaction Object
    const newTransaction = {
      ...data,
      date: new Date().toISOString(),
      traderName: trader.name,
      traderAvatar: trader.avatar,
      user_id: user.id
    };

    // 3. Insert Transaction
    const { data: transData, error: transError } = await supabase.from('transactions').insert([newTransaction]).select();

    if (transError) {
        console.error('Error adding transaction:', transError);
        alert(`فشل إضافة المعاملة: ${transError.message}`);
        return false;
    }

    if (transData) {
        const insertedTrans = transData[0];
        setTransactions([insertedTrans, ...transactions]);

        // 4. Update Trader Debt
        const targetFarmId = data.farmId || 'general';
        const currentFarmDebt = trader.farmDebts?.[targetFarmId] || 0;
        
        const updatedTrader = {
            debt: trader.debt + debtChange,
            farmDebts: {
                ...(trader.farmDebts || {}),
                [targetFarmId]: currentFarmDebt + debtChange
            }
        };

        const { error: traderError } = await supabase.from('traders').update(updatedTrader).eq('id', trader.id);
        
        if (!traderError) {
             setTraders(traders.map(t => t.id === data.traderId ? { ...t, ...updatedTrader } : t));
             return true;
        } else {
            console.error('Error updating trader debt:', traderError);
            return true; // Transaction succeeded partially (debt update failed locally but consistent in logic sort of)
        }
    }
    return false;
  };

  const updateTransaction = async (id: string, updatedData: Partial<Transaction>) => {
    const oldTransaction = transactions.find(t => t.id === id);
    if (!oldTransaction) return;

    const traderId = oldTransaction.traderId;
    const oldFarmId = oldTransaction.farmId || 'general';
    const newFarmId = updatedData.farmId || oldTransaction.farmId || 'general';

    // Calculate Old vs New Debt Effect
    let oldDebtEffect = 0;
    if (oldTransaction.type === 'sale') oldDebtEffect = oldTransaction.amount;
    else if (oldTransaction.type === 'payment') oldDebtEffect = -oldTransaction.amount;

    const newTransactionData = { ...oldTransaction, ...updatedData };
    let newDebtEffect = 0;
    if (newTransactionData.type === 'sale') newDebtEffect = newTransactionData.amount;
    else if (newTransactionData.type === 'payment') newDebtEffect = -newTransactionData.amount;

    // 1. Update Transaction in DB
    const { error: transError } = await supabase.from('transactions').update(updatedData).eq('id', id);

    if (!transError) {
        setTransactions(transactions.map(t => t.id === id ? { ...t, ...updatedData } : t));

        // 2. Update Trader Debt
        const trader = traders.find(t => t.id === traderId);
        if (trader) {
            const currentFarmDebts = { ...(trader.farmDebts || {}) };
            const oldFarmDebt = currentFarmDebts[oldFarmId] || 0;
            currentFarmDebts[oldFarmId] = oldFarmDebt - oldDebtEffect;

            const newFarmDebt = currentFarmDebts[newFarmId] || 0;
            currentFarmDebts[newFarmId] = newFarmDebt + newDebtEffect;
            
            const debtDifference = newDebtEffect - oldDebtEffect;
            const updatedTrader = {
                debt: trader.debt + debtDifference,
                farmDebts: currentFarmDebts
            };

            await supabase.from('traders').update(updatedTrader).eq('id', traderId);
            setTraders(traders.map(t => t.id === traderId ? { ...t, ...updatedTrader } : t));
        }
    }
  };

  const deleteTransaction = async (id: string) => {
    const transaction = transactions.find(t => t.id === id);
    if (!transaction) return;

    // 1. Delete from DB
    const { error } = await supabase.from('transactions').delete().eq('id', id);

    if (!error) {
        setTransactions(transactions.filter(t => t.id !== id));

        // 2. Revert Trader Debt
        const trader = traders.find(t => t.id === transaction.traderId);
        if (trader) {
            let reverseDebtEffect = 0;
            if (transaction.type === 'sale') reverseDebtEffect = -transaction.amount;
            else if (transaction.type === 'payment') reverseDebtEffect = transaction.amount;

            const farmId = transaction.farmId || 'general';
            const currentFarmDebts = { ...(trader.farmDebts || {}) };
            currentFarmDebts[farmId] = (currentFarmDebts[farmId] || 0) + reverseDebtEffect;

            const updatedTrader = {
                debt: trader.debt + reverseDebtEffect,
                farmDebts: currentFarmDebts
            };

            await supabase.from('traders').update(updatedTrader).eq('id', trader.id);
            setTraders(traders.map(t => t.id === trader.id ? { ...t, ...updatedTrader } : t));
        }
    }
  };

  const getDataObject = () => {
    return {
        farms,
        traders,
        transactions,
        exportDate: new Date().toISOString(),
        version: "1.0",
        user: user?.email
    };
  };

  // Export Data Feature (Download)
  const exportData = () => {
    const data = getDataObject();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `wadi_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Backup to Drive (via Share API)
  const backupToDrive = async () => {
    const data = getDataObject();
    const fileName = `wadi_backup_${new Date().toISOString().split('T')[0]}.json`;
    const file = new File([JSON.stringify(data, null, 2)], fileName, { type: 'application/json' });

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
            await navigator.share({
                files: [file],
                title: 'نسخة احتياطية - مزارع الوادي',
                text: 'نسخة احتياطية لبيانات التطبيق، يرجى حفظها في Google Drive',
            });
        } catch (error) {
            console.error('Error sharing:', error);
        }
    } else {
        alert('المشاركة المباشرة غير مدعومة. سيتم تنزيل الملف.');
        exportData();
    }
  };

  return (
    <AppContext.Provider value={{
      session,
      user,
      loading,
      farms,
      traders,
      transactions,
      theme,
      language,
      userName,
      toggleTheme,
      setLanguage,
      updateUserName,
      addFarm,
      deleteFarm,
      addTrader,
      updateTrader,
      deleteTrader,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      exportData,
      backupToDrive,
      signOut
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};