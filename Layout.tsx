
import React from 'react';
import { IEEELogo } from '../constants';

interface LayoutProps {
  children: React.ReactNode;
  title?: string;
  onLogout?: () => void;
  showNav?: boolean;
}

export const Layout: React.FC<LayoutProps> = ({ children, title, onLogout, showNav = true }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-[#00629B] text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="bg-white p-1 rounded">
              <IEEELogo />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">ZERONE 7.0</h1>
              <p className="text-xs text-[#FCCE0D] font-medium uppercase tracking-widest">Scavenger Hunt</p>
            </div>
          </div>
          {showNav && onLogout && (
            <button 
              onClick={onLogout}
              className="text-sm bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition-colors"
            >
              Logout
            </button>
          )}
        </div>
      </header>

      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {title && <h2 className="text-2xl font-bold text-slate-800 mb-6">{title}</h2>}
        {children}
      </main>

      <footer className="bg-slate-900 text-slate-400 py-6 text-center text-sm">
        <p>&copy; 2024 IEEE CE KGR SB. Organized by Team ZERONE.</p>
      </footer>
    </div>
  );
};
