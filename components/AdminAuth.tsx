
import React, { useState } from 'react';

interface AdminAuthProps {
  onAuthenticated: () => void;
  isDarkMode: boolean;
}

const AdminAuth: React.FC<AdminAuthProps> = ({ onAuthenticated, isDarkMode }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real environment, this would be validated against a server/environment secret
    if (password === 'campus-admin-2025') {
      onAuthenticated();
    } else {
      setError(true);
      setTimeout(() => setError(false), 2000);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4">
      <div className={`w-full max-w-md p-8 rounded-[2.5rem] shadow-2xl border transition-all duration-300 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'}`}>
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-emerald-600 rounded-3xl flex items-center justify-center text-white font-black text-3xl mx-auto mb-6 shadow-xl shadow-emerald-600/20 transform -rotate-3">CP</div>
          <h2 className={`text-3xl font-black tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Admin Portal</h2>
          <p className={`text-sm mt-3 font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Restricted Access Newsroom Systems</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative">
            <label className={`block text-[10px] font-black uppercase tracking-[0.25em] mb-3 ml-1 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
              System Access Key
            </label>
            <input 
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              autoFocus
              className={`w-full px-6 py-4 rounded-2xl border outline-none transition-all font-mono text-lg tracking-widest ${
                error 
                ? 'border-red-500 bg-red-50 dark:bg-red-900/10 text-red-600' 
                : isDarkMode ? 'bg-slate-900 border-slate-700 text-white focus:border-emerald-500' : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-emerald-600'
              }`}
            />
            {error && (
              <p className="text-red-500 text-[10px] font-black uppercase tracking-widest mt-3 text-center animate-bounce">
                Authentication Failed: Invalid Key
              </p>
            )}
          </div>

          <button 
            type="submit"
            className="w-full py-5 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-2xl shadow-xl shadow-emerald-600/20 transition-all uppercase tracking-[0.2em] text-xs transform active:scale-[0.98]"
          >
            Enter Control Room
          </button>
        </form>

        <div className="mt-12 text-center pt-8 border-t border-slate-100 dark:border-slate-700/50">
          <button 
            onClick={() => window.location.href = '/'}
            className="text-[10px] font-black text-slate-400 hover:text-emerald-500 transition-colors uppercase tracking-[0.25em] flex items-center justify-center mx-auto"
          >
            <svg className="w-3 h-3 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Public Feed
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminAuth;
