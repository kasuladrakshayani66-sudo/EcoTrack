
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { User, UserRole, WasteRequest } from '../types';
import { storageService } from '../services/storage';

interface SidebarProps {
  user: User;
  onLogout: () => void;
  activeRequest?: WasteRequest | null;
  onTrackClick: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ user, onLogout, onTrackClick }) => {
  const location = useLocation();
  const [unreadCount, setUnreadCount] = useState(0);

  // Fix: Await asynchronous getChats call
  // Property 'filter' does not exist on type 'Promise<ChatMessage[]>'.
  useEffect(() => {
    const fetchUnread = async () => {
      if (user.role !== UserRole.ADMIN) return;
      const chats = await storageService.getChats();
      const count = chats.filter(c => c.needsHuman && !c.isRead).length;
      setUnreadCount(count);
    };
    fetchUnread();
  }, [user.role, location.pathname]);

  const menuItems = [
    {
      label: 'New Pickup',
      path: '/new-request',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      ),
      roles: [UserRole.RESIDENT]
    },
    {
      label: user.role === UserRole.ADMIN ? 'Command Center' : 'My Terminal',
      path: '/dashboard',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
      ),
      roles: [UserRole.ADMIN, UserRole.RESIDENT]
    }
  ];

  return (
    <div className="w-64 min-h-screen bg-[#0a0f1c] flex flex-col border-r border-slate-800/50 sticky top-0 z-50">
      <div className="p-8">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 bg-emerald-500 rounded-2xl flex items-center justify-center text-white shadow-2xl shadow-emerald-500/40">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-black text-white tracking-tighter leading-none">SmartCity</h1>
            <p className="text-[9px] font-black text-emerald-500 uppercase tracking-[0.2em] mt-1">Ecosystem</p>
          </div>
        </div>

        <nav className="space-y-2">
          {menuItems
            .filter(item => item.roles.includes(user.role))
            .map((item, idx) => (
              <Link
                key={idx}
                to={item.path}
                className={`flex items-center justify-between px-5 py-4 rounded-2xl transition-all group ${
                  location.pathname === item.path
                    ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 shadow-lg shadow-emerald-500/5'
                    : 'text-slate-500 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center gap-4">
                  <span className={`${location.pathname === item.path ? 'text-emerald-500' : 'text-slate-600 group-hover:text-white'}`}>
                    {item.icon}
                  </span>
                  <span className="text-xs font-black uppercase tracking-widest">{item.label}</span>
                </div>
                {item.label === 'Command Center' && unreadCount > 0 && (
                  <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.5)]"></span>
                )}
              </Link>
            ))}
        </nav>

        {user.role === UserRole.RESIDENT && (
          <button
            onClick={onTrackClick}
            className="w-full mt-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl transition-all shadow-2xl shadow-emerald-600/20 flex items-center justify-center gap-3 group active:scale-95"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">Live Tracking</span>
          </button>
        )}
      </div>

      <div className="mt-auto p-6 border-t border-slate-800/30 bg-black/20">
        <div className="flex items-center gap-4 mb-6 px-2">
          <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-sm font-black text-emerald-500 border border-slate-700">
            {user.name.charAt(0)}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-black text-white truncate uppercase tracking-tight">{user.name}</p>
            <p className="text-[9px] text-emerald-500/70 font-black uppercase tracking-widest">{user.role}</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-3 py-3 text-[10px] font-black text-slate-500 hover:text-red-400 border border-slate-800 rounded-xl transition-all hover:bg-red-500/5 hover:border-red-500/20"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          TERMINATE SESSION
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
