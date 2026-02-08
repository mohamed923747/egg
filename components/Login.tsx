import React, { useState } from 'react';
import { supabase } from '../supabaseClient';

export default function Login() {
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false); // Toggle between Login and Sign Up
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState<{ text: string, type: 'error' | 'success' } | null>(null);

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin
        }
      });
      if (error) throw error;
    } catch (error) {
      setMessage({ text: 'حدث خطأ أثناء تسجيل الدخول: ' + (error as Error).message, type: 'error' });
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
        setMessage({ text: 'يرجى إدخال البريد الإلكتروني وكلمة المرور', type: 'error' });
        return;
    }

    setLoading(true);
    setMessage(null);

    try {
        if (isSignUp) {
            // Sign Up Logic
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
            });
            if (error) throw error;
            
            if (data.user && !data.session) {
                setMessage({ text: 'تم إنشاء الحساب بنجاح! يرجى مراجعة بريدك الإلكتروني لتفعيل الحساب.', type: 'success' });
            } else {
                // Auto login happened (if email confirm is off)
            }
        } else {
            // Login Logic
            const { error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });
            if (error) throw error;
        }
    } catch (error) {
        let msg = (error as Error).message;
        if (msg.includes('Invalid login credentials')) msg = 'البريد الإلكتروني أو كلمة المرور غير صحيحة';
        if (msg.includes('User already registered')) msg = 'هذا البريد مسجل مسبقاً';
        setMessage({ text: msg, type: 'error' });
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background-light dark:bg-background-dark p-6 text-center overflow-y-auto">
      <div className="w-full max-w-sm flex flex-col items-center gap-6 my-auto">
        
        {/* Logo / Illustration */}
        <div className="relative mb-2">
            <div className="absolute inset-0 bg-primary blur-3xl opacity-20 rounded-full"></div>
            <div className="relative w-24 h-24 bg-gradient-to-tr from-primary to-primary-dark rounded-3xl rotate-3 shadow-xl flex items-center justify-center">
                <span className="material-symbols-outlined text-white text-5xl">agriculture</span>
            </div>
        </div>

        <div className="space-y-1 mb-2">
            <h1 className="text-2xl font-bold text-text-main-light dark:text-text-main-dark">مزارع الوادي</h1>
            <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                {isSignUp ? 'إنشاء حساب جديد' : 'تسجيل الدخول للمتابعة'}
            </p>
        </div>

        {/* Auth Form */}
        <form onSubmit={handleEmailAuth} className="w-full space-y-4">
            {message && (
                <div className={`p-3 rounded-lg text-sm font-bold ${message.type === 'error' ? 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400' : 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400'}`}>
                    {message.text}
                </div>
            )}

            <div className="space-y-3">
                <div className="relative">
                    <input 
                        type="email" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full h-12 pr-10 pl-4 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-surface-dark text-text-main-light dark:text-text-main-dark focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                        placeholder="البريد الإلكتروني"
                    />
                    <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">mail</span>
                </div>
                <div className="relative">
                    <input 
                        type="password" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full h-12 pr-10 pl-4 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-surface-dark text-text-main-light dark:text-text-main-dark focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                        placeholder="كلمة المرور"
                    />
                    <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">lock</span>
                </div>
            </div>

            <button
                type="submit"
                disabled={loading}
                className="w-full h-12 bg-primary hover:bg-primary-dark text-white font-bold rounded-xl shadow-lg shadow-primary/30 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
            >
                {loading && !message?.text.includes('Google') ? (
                    <span className="material-symbols-outlined animate-spin text-xl">progress_activity</span>
                ) : (
                    <span>{isSignUp ? 'إنشاء حساب' : 'تسجيل الدخول'}</span>
                )}
            </button>
        </form>

        <div className="flex items-center gap-4 w-full">
            <div className="h-px bg-gray-200 dark:bg-gray-700 flex-1"></div>
            <span className="text-xs text-gray-400 font-medium">أو</span>
            <div className="h-px bg-gray-200 dark:bg-gray-700 flex-1"></div>
        </div>

        <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full h-12 flex items-center justify-center gap-3 bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-all active:scale-[0.98]"
        >
            {loading && message?.text.includes('Google') ? (
                <span className="material-symbols-outlined animate-spin text-primary">progress_activity</span>
            ) : (
                <img 
                    src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" 
                    alt="Google" 
                    className="w-5 h-5"
                />
            )}
            <span className="font-bold text-gray-700 dark:text-gray-200 text-sm">
                المتابعة باستخدام Google
            </span>
        </button>

        <div className="mt-2">
            <button 
                onClick={() => {
                    setIsSignUp(!isSignUp);
                    setMessage(null);
                    setEmail('');
                    setPassword('');
                }}
                className="text-sm font-bold text-primary hover:text-primary-dark transition-colors"
            >
                {isSignUp ? 'لديك حساب بالفعل؟ تسجيل الدخول' : 'ليس لديك حساب؟ إنشاء حساب جديد'}
            </button>
        </div>
        
        <p className="text-[10px] text-text-secondary-light dark:text-text-secondary-dark mt-4 max-w-xs">
            باستخدامك للتطبيق، فإنك توافق على سياسة الخصوصية وشروط الاستخدام.
        </p>
      </div>
    </div>
  );
}