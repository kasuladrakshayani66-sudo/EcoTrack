
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase, storageService } from '../services/storage';
import { User, UserRole } from '../types';

interface RegisterPageProps {
  onLogin: (user: User) => void;
}

const RegisterPage: React.FC<RegisterPageProps> = ({ onLogin }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            name: formData.name,
            phone: formData.phone,
            address: formData.address,
            role: UserRole.RESIDENT
          }
        }
      });

      if (authError) {
        if (authError.message.toLowerCase().includes('already registered')) {
          setError("ALREADY_REGISTERED");
          return;
        }
        throw authError;
      }
      
      if (!authData.user) throw new Error("Registration failed to synchronize.");

      // Wait for profile trigger
      await new Promise(resolve => setTimeout(resolve, 2000));
      const userProfile = await storageService.getAuthUser();
      
      if (userProfile) {
        onLogin(userProfile);
        navigate('/dashboard');
      } else {
        // Fallback for slow database provisioning
        navigate('/login');
      }
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
      console.error("Registration Error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16 bg-slate-50 dark:bg-slate-950 font-sans">
      <div className="max-w-xl w-full animate-fade-in">
        <div className="bg-white dark:bg-slate-900 p-10 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-2xl relative">
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-2xl text-emerald-500 mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
            </div>
            <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">Sign Up</h2>
            <p className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-widest mt-2 opacity-70">Register Citizen Identity</p>
          </div>

          {error === "ALREADY_REGISTERED" ? (
            <div className="p-8 mb-8 bg-amber-50 dark:bg-amber-900/10 border-2 border-amber-200 dark:border-amber-900/30 rounded-3xl text-center">
              <h4 className="text-amber-700 dark:text-amber-400 font-black uppercase text-sm mb-3">Record Exists</h4>
              <p className="text-xs text-amber-600 dark:text-amber-500/80 mb-8 font-bold leading-relaxed uppercase tracking-tight">
                An account with <b>{formData.email}</b> is already active.
              </p>
              <Link 
                to="/login" 
                className="inline-block w-full py-5 bg-emerald-500 text-white font-black uppercase tracking-widest text-[11px] rounded-2xl shadow-xl hover:bg-emerald-600 transition-all"
              >
                Go to Sign In Now
              </Link>
            </div>
          ) : error ? (
            <div className="p-4 mb-8 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-[11px] font-black rounded-2xl border border-red-100 dark:border-red-900/30">
              {error}
            </div>
          ) : null}

          {error !== "ALREADY_REGISTERED" && (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Full Name</label>
                  <input 
                    name="name"
                    required
                    className="w-full px-5 py-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all font-bold"
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Phone</label>
                  <input 
                    name="phone"
                    required
                    className="w-full px-5 py-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all font-bold"
                    placeholder="10-digit number"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Email Address</label>
                <input 
                  name="email"
                  type="email" 
                  required
                  className="w-full px-5 py-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all font-bold"
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Home Address</label>
                <textarea 
                  name="address"
                  required
                  rows={2}
                  className="w-full px-5 py-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all font-bold"
                  placeholder="Complete residence details..."
                  value={formData.address}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Password</label>
                <input 
                  name="password"
                  type="password" 
                  required
                  minLength={6}
                  className="w-full px-5 py-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all"
                  placeholder="Minimum 6 characters"
                  value={formData.password}
                  onChange={handleChange}
                />
              </div>

              <button 
                type="submit"
                disabled={isLoading}
                className="w-full py-5 bg-emerald-500 hover:bg-emerald-600 text-white font-black uppercase tracking-widest text-[11px] rounded-2xl shadow-xl transition-all disabled:opacity-50 mt-4 active:scale-95"
              >
                {isLoading ? 'Creating Account...' : 'Sign Up Now'}
              </button>
            </form>
          )}

          <div className="mt-10 pt-8 border-t border-slate-100 dark:border-slate-800 text-center">
            <p className="text-xs text-slate-500 font-bold mb-4 uppercase tracking-widest opacity-60">Already Registered?</p>
            <Link 
              to="/login" 
              className="inline-block w-full py-4 border-2 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-black uppercase tracking-widest text-[10px] rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
