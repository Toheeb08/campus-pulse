
import React from 'react';
import { adminAuthService } from '../../services/adminAuthService';

interface AdminLayoutProps {
  children: React.ReactNode;
  currentRoute: string;
  onNavigate: () => void;
  userEmail: string;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children, currentRoute, onNavigate, userEmail }) => {
  const handleLogout = async () => {
    await adminAuthService.logout();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col fixed h-full z-10">
        <div className="p-8">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={onNavigate}>
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-sm transform -rotate-2">CP</div>
            <span className="font-black text-slate-900 uppercase tracking-tighter text-lg">Control</span>
          </div>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-2">
          <button 
            onClick={onNavigate}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all font-bold text-sm ${currentRoute === 'posts' ? 'bg-emerald-50 text-emerald-700 shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" /></svg>
            <span>Posts Library</span>
          </button>
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="bg-slate-50 rounded-2xl p-4 flex flex-col">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Operator</span>
            <span className="text-xs font-bold text-slate-700 truncate mb-4">{userEmail}</span>
            <button 
              onClick={handleLogout}
              className="w-full py-2.5 bg-white border border-slate-200 text-slate-500 hover:text-red-500 hover:border-red-100 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-sm"
            >
              System Exit
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-8">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
