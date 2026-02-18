
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase, storageService } from '../services/storage';
import { User, UserRole } from '../types';

interface LoginPageProps {
  onLogin: (user: User) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Explicitly handle the demo admin credentials
    if (email === 'admin@smartcity.gov' && password === 'admin123') {
      const demoAdmin: User = {
        id: 'demo-admin-id',
        name: 'Cmdr. Richards',
        email: 'admin@smartcity.gov',
        phone: '000-DEMO',
        address: 'Municipal Headquarters, Sector 1',
        role: UserRole.ADMIN,
        ecoPoints: 9999
      };
      storageService.setAuthUser(demoAdmin);
      onLogin(demoAdmin);
      navigate('/dashboard');
      return;
    }

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) throw authError;

      const userProfile = await storageService.getAuthUser();
      if (userProfile) {
        onLogin(userProfile);
        navigate('/dashboard');
      } else {
        throw new Error("Citizen profile not found. Please register first.");
      }
    } catch (err: any) {
      setError(err.message || 'Access denied. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const fillAdminCreds = () => {
    setEmail('admin@smartcity.gov');
    setPassword('admin123');
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-slate-50 dark:bg-slate-950 font-sans">
      <div className="max-w-md w-full">
        <div className="bg-white dark:bg-slate-900 p-10 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-2xl animate-fade-in relative overflow-hidden">
          {/* Subtle decoration */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-3xl rounded-full -mr-16 -mt-16"></div>
          
          <div className="text-center mb-10 relative">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-500 rounded-2xl text-white shadow-xl shadow-emerald-500/20 mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </div>
            <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">Sign In</h2>
            <p className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-widest mt-2 opacity-70">Resident & Staff Portal</p>
          </div>

          {error && (
            <div className="p-4 mb-8 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-[11px] font-black rounded-2xl border border-red-100 dark:border-red-900/30">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">Email Address</label>
              <input 
                type="email" 
                required
                className="w-full px-6 py-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all font-bold placeholder:font-normal"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">Password</label>
              <input 
                type="password" 
                required
                className="w-full px-6 py-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button 
              type="submit"
              disabled={isLoading}
              className="w-full py-5 bg-emerald-500 hover:bg-emerald-600 text-white font-black uppercase tracking-widest text-[11px] rounded-2xl shadow-xl transition-all disabled:opacity-50 active:scale-95"
            >
              {isLoading ? 'Verifying Identity...' : 'Sign In Now'}
            </button>
          </form>

          <div className="mt-10 pt-8 border-t border-slate-100 dark:border-slate-800 text-center space-y-4">
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest opacity-60">New User?</p>
            <Link 
              to="/register" 
              className="inline-block w-full py-4 border-2 border-emerald-500/20 text-emerald-500 font-black uppercase tracking-widest text-[10px] rounded-2xl hover:bg-emerald-500/5 transition-colors"
            >
              Create Resident Account
            </Link>
            
            <button 
              onClick={fillAdminCreds}
              className="text-[9px] font-black text-slate-400 hover:text-emerald-500 uppercase tracking-widest transition-colors mt-4"
            >
              Staff Member? Click here for Quick Access
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
