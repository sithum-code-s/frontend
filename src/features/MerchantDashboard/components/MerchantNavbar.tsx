import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMerchantProfile } from '../../../features/MerchantDashboard/hooks/useMerchantProfile';
import { useLogout } from '../../../features/(auth)/hooks/auth.hooks';
import { useAuth } from '../../../context/useAuth';

interface MerchantNavbarProps {
  activePage?: string;
  onNavigate?: (page: string) => void;
  onSwitchMode?: () => void;
}

const MerchantNavbar: React.FC<MerchantNavbarProps> = ({ activePage = 'dashboard', onNavigate, onSwitchMode }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { profile } = useMerchantProfile();
  const { logout } = useLogout();
  const { isMerchant, isTraveller } = useAuth();

  const verificationStatus = profile?.verificationStatus || 'pending';
  const isVerified = verificationStatus === 'verified';

  const verificationBadgeClass = isVerified
    ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/25'
    : 'bg-amber-500/15 text-amber-200 border-amber-400/25';

  const verificationDotClass = isVerified ? 'bg-emerald-300' : 'bg-amber-300';

  const navItems = [
    { key: 'dashboard', label: 'Dashboard', icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    )},
    { key: 'deals', label: 'Deals', icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" /><line x1="7" y1="7" x2="7.01" y2="7" />
      </svg>
    )},
    { key: 'analytics', label: 'Analytics', icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" />
      </svg>
    )},
    { key: 'settings', label: 'Settings', icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    )},
  ];

  return (
    <>
      {/* ─── Desktop Sidebar ─── */}
      <aside className="hidden lg:flex fixed left-0 top-0 bottom-0 w-65 z-100 flex-col bg-[#0e2a47]">
        {/* Brand */}
        <div className="flex items-center gap-3 px-6 py-6 border-b border-white/8">
          <button type="button" onClick={() => navigate('/')} className="shrink-0 cursor-pointer transition-opacity hover:opacity-90">
            <img src="/logo1.png" alt="Beyond Isla" className="w-15 h-15 object-contain" />
          </button>
          <div className="flex flex-col leading-none">
            <span className="text-[15px] font-bold text-white tracking-tight">Beyond Isla</span>
            <span className="text-[10px] font-semibold text-[#2dd4af] uppercase tracking-[0.15em] mt-0.5">Merchant Portal</span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto">
          <div className="mb-3 px-3">
            <span className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em]">Menu</span>
          </div>
          {navItems.map((item) => (
            <button
              key={item.key}
              onClick={() => onNavigate?.(item.key)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-1 text-[13px] font-semibold transition-all duration-200 cursor-pointer border-none ${
                activePage === item.key
                  ? 'bg-white/10 text-white shadow-lg shadow-black/10'
                  : 'text-white/50 hover:text-white/80 hover:bg-white/5'
              }`}
            >
              <span className={`transition-colors duration-200 ${activePage === item.key ? 'text-[#2dd4af]' : ''}`}>
                {item.icon}
              </span>
              {item.label}
              {activePage === item.key && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#2dd4af]" />
              )}
            </button>
          ))}
        </nav>

        {/* Bottom Profile */}
        <div className="px-4 py-4 border-t border-white/8 space-y-3">
          {isMerchant && isTraveller && (
            <button onClick={onSwitchMode} className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-[#2dd4af] transition-colors border border-[#2dd4af]/20 hover:border-[#2dd4af]/40 cursor-pointer shadow-sm">
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m8 3-4 4 4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/></svg>
              Switch to User Mode
            </button>
          )}

          {isMerchant && !isTraveller && (
            <button onClick={() => navigate('/register')} className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-emerald-300 transition-colors border border-emerald-300/20 hover:border-emerald-300/40 cursor-pointer shadow-sm">
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>
              Become a Traveller
            </button>
          )}

          <div className="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-white/5 transition-colors group relative">
            <div className="w-9 h-9 rounded-full bg-linear-to-br from-[#f97316] to-[#fb923c] flex items-center justify-center text-white text-sm font-bold shadow-md">
              {profile?.businessName?.charAt(0) || 'M'}
            </div>
            <div className="flex flex-col leading-tight min-w-0 flex-1">
              <span className="text-[13px] font-semibold text-white truncate">{profile?.businessName || 'Loading...'}</span>
              <span className="text-[10px] text-white/40 truncate">{profile?.user?.name || 'Merchant'}</span>
              <span className={`mt-1 inline-flex w-fit items-center gap-1.5 rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.16em] ${verificationBadgeClass}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${verificationDotClass}`} />
                {isVerified ? 'Verified' : 'Pending'}
              </span>
            </div>
            <button 
              onClick={logout}
              className="ml-auto p-1.5 rounded-lg text-white/30 hover:text-white hover:bg-white/10 transition-colors border-none cursor-pointer"
              title="Logout"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            </button>
          </div>
        </div>
      </aside>

      {/* ─── Mobile Top Bar ─── */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-100 bg-[#0e2a47] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-linear-to-br from-[#2dd4af] to-[#25b898] flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-sm font-bold text-white">Beyond Isla</span>
            <span className="text-[9px] font-semibold text-[#2dd4af] uppercase tracking-wider">Merchant</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Notification Bell */}
          <button className="relative p-2 rounded-lg bg-white/8 text-white/70 hover:bg-white/15 transition-colors border-none cursor-pointer">
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#ef4444] rounded-full border border-[#0e2a47]" />
          </button>

          <div className={`hidden sm:inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] ${verificationBadgeClass}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${verificationDotClass}`} />
            {isVerified ? 'Verified Merchant' : 'Pending Verification'}
          </div>

          {/* Menu Toggle */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 rounded-lg bg-white/8 text-white/70 hover:bg-white/15 transition-colors border-none cursor-pointer"
          >
            {isMobileMenuOpen ? (
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            )}
          </button>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-99 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => setIsMobileMenuOpen(false)}>
          <div
            className="absolute top-14 left-0 right-0 bg-[#0e2a47] border-t border-white/10 shadow-2xl animate-in slide-in-from-top duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <nav className="p-3">
              {navItems.map((item) => (
                <button
                  key={item.key}
                  onClick={() => { onNavigate?.(item.key); setIsMobileMenuOpen(false); }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-1 text-sm font-semibold transition-all duration-200 cursor-pointer border-none ${
                    activePage === item.key
                      ? 'bg-white/10 text-white'
                      : 'text-white/50 hover:text-white/80 hover:bg-white/5'
                  }`}
                >
                  <span className={activePage === item.key ? 'text-[#2dd4af]' : ''}>{item.icon}</span>
                  {item.label}
                </button>
              ))}
            </nav>
          </div>
        </div>
      )}
    </>
  );
};

export default MerchantNavbar;
