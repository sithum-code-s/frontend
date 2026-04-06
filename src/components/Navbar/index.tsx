import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';

const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { user, isTraveller, isMerchant, loading, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close profile dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const location = useLocation();
  const path = location.pathname;

  const isActive = (route: string) => {
    if (route === 'discover') return path === '/' || path.startsWith('/packages');
    if (route === 'community') return path === '/community';
    if (route === 'my-deals') return path === '/my-deals';
    if (route === 'bookings') return path.startsWith('/bookings');
    return false;
  };

  const isProfilePage = path === '/profile';
  const useDarkText = scrolled && !isProfilePage;

  const getNavClass = (route: string) => {
    const active = isActive(route);
    const baseClass = "text-sm font-medium transition-all duration-300 cursor-pointer px-4 py-1.5 rounded-full";
    if (active) {
      return `${baseClass} ${useDarkText ? 'bg-[#2dd4af]/15 text-[#0e2a47] font-semibold' : 'bg-white/20 text-white font-semibold'}`;
    } else {
      return `${baseClass} ${useDarkText ? 'text-[#0e2a47] hover:bg-black/5 hover:text-[#2dd4af]' : 'text-white hover:bg-white/10 hover:text-[#82f7e0]'}`;
    }
  };

  const getMobileNavClass = (route: string) => {
    const active = isActive(route);
    return `text-left text-lg font-medium border-b border-slate-50 pb-2 transition-colors ${active ? 'text-[#2dd4af] font-bold' : 'text-[#0e2a47]'}`;
  };

  const handleNavigate = (path: string) => {
    navigate(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setIsMobileMenuOpen(false);
    setIsProfileOpen(false);
  };

  // Get user initials for avatar
  const getInitials = (name?: string) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const isLoggedIn = !!user;
  const showDealsAndBookingsTabs = isLoggedIn && !(isMerchant && !isTraveller);
  const forceScrolled = scrolled || isProfilePage;

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ease-in-out px-6 md:px-12 ${forceScrolled
          ? `${isProfilePage ? 'bg-[#0e2a47]' : 'bg-[#fdf6e9]/95 backdrop-blur-md'} py-1 shadow-sm border-b border-black/5`
          : 'bg-transparent py-1'
        }`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo Section */}
        <div className="flex items-center cursor-pointer group pt-1" onClick={() => handleNavigate('/')}>
          <div className="w-14 h-10 flex items-center justify-center overflow-visible">
            <img
              src="/logo1.png"
              alt="Beyond Isla Logo"
              className="w-10 h-10 object-contain"
            />
          </div>
          <div className="flex flex-col leading-none">
            <span className={`text-xl font-bold tracking-tight transition-colors duration-300 ${useDarkText ? 'text-[#0e2a47]' : 'text-white'}`}>
              Beyond
            </span>
            <span className={`text-[10px] uppercase tracking-[0.2em] font-medium transition-colors duration-300 ${useDarkText ? 'text-[#2dd4af]' : 'text-[#82f7e0]'}`}>
              Isla
            </span>
          </div>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center gap-2">
          <button onClick={() => handleNavigate('/')} className={getNavClass('discover')}>Discover</button>
          <button onClick={() => handleNavigate('/explore')} className={getNavClass('explore')}>Explore</button>
          <button onClick={() => handleNavigate('/community')} className={getNavClass('community')}>Community</button>
          {showDealsAndBookingsTabs && <button onClick={() => handleNavigate('/my-deals')} className={getNavClass('my-deals')}>My Deals</button>}
          {showDealsAndBookingsTabs && <button onClick={() => handleNavigate('/bookings')} className={getNavClass('bookings')}>Bookings</button>}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">

          {/* ─── Guest: Not Logged In ─── */}
          {!loading && !isLoggedIn && (
            <div className="hidden md:flex items-center gap-2">
              <button
                onClick={() => handleNavigate('/login')}
                className={`px-5 py-2 rounded-full text-sm font-semibold transition-all duration-300 border ${useDarkText
                  ? 'text-[#0e2a47] border-[#0e2a47]/10 hover:bg-black/5'
                  : 'text-white border-white/20 bg-black/10 hover:bg-black/20'
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => handleNavigate('/register')}
                className="px-5 py-2 rounded-full text-sm font-bold text-white bg-linear-to-r from-[#2dd4af] to-[#25b898] transition-all duration-300 shadow-lg shadow-[#2dd4af]/20 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#2dd4af]/30"
              >
                Register
              </button>
              <button
                onClick={() => handleNavigate('/register/merchant')}
                className="px-5 py-2 rounded-full text-sm font-bold text-white bg-linear-to-r from-indigo-500 to-violet-600 transition-all duration-300 shadow-lg shadow-indigo-500/20 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-500/30"
              >
                Become a Merchant
              </button>
            </div>
          )}

          {/* ─── Logged In: Traveller ─── */}
          {!loading && isLoggedIn && isTraveller && !isMerchant && (
            <div className="hidden md:flex items-center gap-3">
              <button
                onClick={() => handleNavigate('/register/merchant')}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 border ${useDarkText
                  ? 'text-indigo-700 border-indigo-200 bg-indigo-50 hover:bg-indigo-100'
                  : 'text-white border-indigo-300/30 bg-indigo-500/20 hover:bg-indigo-500/30'
                }`}
              >
                📋 Become a Merchant
              </button>

              {/* Profile dropdown */}
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-all duration-300 ${useDarkText
                    ? 'bg-white shadow-sm hover:shadow-md border border-slate-100'
                    : 'bg-white/10 hover:bg-white/15'
                  }`}
                >
                  <div className="w-7 h-7 rounded-full bg-linear-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white text-[10px] font-bold">
                    {getInitials(user.name)}
                  </div>
                  <span className={`text-sm font-medium max-w-32 truncate ${useDarkText ? 'text-[#0e2a47]' : 'text-white'}`}>
                    {user.name || user.email}
                  </span>
                  <svg viewBox="0 0 24 24" className={`w-3.5 h-3.5 transition-transform ${isProfileOpen ? 'rotate-180' : ''} ${useDarkText ? 'text-slate-400' : 'text-white/60'}`} fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </button>

                {/* Dropdown */}
                {isProfileOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="px-4 py-3 border-b border-slate-100">
                      <p className="text-sm font-semibold text-slate-900 truncate">{user.name}</p>
                      <p className="text-xs text-slate-500 truncate">{user.email}</p>
                      <span className="inline-flex items-center mt-1.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-semibold">
                        Traveller
                      </span>
                    </div>
                    <button onClick={() => handleNavigate('/profile')} className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                      My Profile
                    </button>
                    <button onClick={() => handleNavigate('/bookings')} className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                      My Bookings
                    </button>
                    <div className="border-t border-slate-100 mt-1 pt-1">
                      <button onClick={logout} className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors">
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ─── Logged In: Merchant (only or both) ─── */}
          {!loading && isLoggedIn && isMerchant && (
            <div className="hidden md:flex items-center gap-3">
              {!isTraveller && (
                <button
                  onClick={() => handleNavigate('/register')}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 border ${useDarkText
                    ? 'text-emerald-700 border-emerald-200 bg-emerald-50 hover:bg-emerald-100'
                    : 'text-white border-emerald-300/30 bg-emerald-500/20 hover:bg-emerald-500/30'
                  }`}
                >
                  🌍 Register as Traveller
                </button>
              )}

              <button
                onClick={() => handleNavigate('/merchant-dashboard')}
                className={`p-2 rounded-full transition-all duration-300 ${useDarkText ? 'bg-white shadow-sm text-indigo-600 hover:shadow-md' : 'bg-white/10 text-white hover:bg-white/15'}`}
                title="Merchant Dashboard"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m8 3-4 4 4 4" /><path d="M4 7h16" /><path d="m16 21 4-4-4-4" /><path d="M20 17H4" />
                </svg>
              </button>

              {/* Profile dropdown */}
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-all duration-300 ${useDarkText
                    ? 'bg-white shadow-sm hover:shadow-md border border-slate-100'
                    : 'bg-white/10 hover:bg-white/15'
                  }`}
                >
                  <div className="w-7 h-7 rounded-full bg-linear-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-white text-[10px] font-bold">
                    {getInitials(user.name)}
                  </div>
                  <span className={`text-sm font-medium max-w-32 truncate ${useDarkText ? 'text-[#0e2a47]' : 'text-white'}`}>
                    {user.name || user.email}
                  </span>
                  <svg viewBox="0 0 24 24" className={`w-3.5 h-3.5 transition-transform ${isProfileOpen ? 'rotate-180' : ''} ${useDarkText ? 'text-slate-400' : 'text-white/60'}`} fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </button>

                {/* Dropdown */}
                {isProfileOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="px-4 py-3 border-b border-slate-100">
                      <p className="text-sm font-semibold text-slate-900 truncate">{user.name}</p>
                      <p className="text-xs text-slate-500 truncate">{user.email}</p>
                      <div className="flex gap-1.5 mt-1.5">
                        {isTraveller && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-semibold">
                            Traveller
                          </span>
                        )}
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-semibold">
                          Merchant
                        </span>
                      </div>
                    </div>
                    <button onClick={() => handleNavigate('/merchant-dashboard')} className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                      Merchant Dashboard
                    </button>
                    {isTraveller && (
                      <button onClick={() => handleNavigate('/profile')} className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                        My Profile
                      </button>
                    )}
                    {isTraveller && (
                      <button onClick={() => handleNavigate('/bookings')} className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                        My Bookings
                      </button>
                    )}
                    <div className="border-t border-slate-100 mt-1 pt-1">
                      <button onClick={logout} className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors">
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Notification Bell (only when logged in) */}
          {!loading && isLoggedIn && (
            <div className="relative">
              <button className={`p-2 rounded-full transition-all duration-300 ${scrolled ? 'bg-white shadow-sm text-[#0e2a47]' : 'bg-white/10 text-white'}`}>
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
                <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-full"></span>
              </button>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            className={`lg:hidden p-2 transition-colors duration-300 ${scrolled ? 'text-[#0e2a47]' : 'text-white'}`}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? (
              <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            ) : (
              <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="lg:hidden absolute top-full left-0 right-0 bg-white border-t border-slate-100 shadow-xl py-6 px-6 animate-in slide-in-from-top duration-300">
          <div className="flex flex-col gap-5">
            <button onClick={() => handleNavigate('/')} className={getMobileNavClass('discover')}>Discover</button>
            <button onClick={() => handleNavigate('/community')} className={getMobileNavClass('community')}>Community</button>
            <button onClick={() => handleNavigate('/explore')} className={getMobileNavClass('explore')}>Explore</button>
            {showDealsAndBookingsTabs && <button onClick={() => handleNavigate('/my-deals')} className={getMobileNavClass('my-deals')}>My Deals</button>}
            {showDealsAndBookingsTabs && <button onClick={() => handleNavigate('/bookings')} className={getMobileNavClass('bookings')}>Bookings</button>}
            
            <div className="flex flex-col gap-3 mt-4">
              {/* Mobile: Guest */}
              {!loading && !isLoggedIn && (
                <>
                  <button onClick={() => handleNavigate('/login')} className="w-full py-3 rounded-xl font-bold text-[#0e2a47] bg-slate-50 hover:bg-slate-100 transition-colors">Sign In</button>
                  <button onClick={() => handleNavigate('/register')} className="w-full py-3 rounded-xl font-bold text-white bg-[#2dd4af] hover:bg-[#25b898] transition-colors shadow-lg shadow-[#2dd4af]/20">Register</button>
                  <button onClick={() => handleNavigate('/register/merchant')} className="w-full py-3 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-500/20">Become a Merchant</button>
                </>
              )}

              {/* Mobile: Logged in */}
              {!loading && isLoggedIn && (
                <>
                  <div className="flex items-center gap-3 bg-slate-50 rounded-xl p-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold ${isMerchant ? 'bg-linear-to-br from-indigo-400 to-violet-500' : 'bg-linear-to-br from-emerald-400 to-teal-500'}`}>
                      {getInitials(user.name)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{user.name}</p>
                      <p className="text-xs text-slate-500">{user.email}</p>
                    </div>
                  </div>

                  {isTraveller && !isMerchant && (
                    <button onClick={() => handleNavigate('/register/merchant')} className="w-full py-3 rounded-xl font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100 transition-colors">
                      📋 Become a Merchant
                    </button>
                  )}

                  {isMerchant && !isTraveller && (
                    <button onClick={() => handleNavigate('/register')} className="w-full py-3 rounded-xl font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 transition-colors">
                      🌍 Register as Traveller
                    </button>
                  )}

                  {isMerchant && (
                    <button onClick={() => handleNavigate('/merchant-dashboard')} className="w-full py-3 rounded-xl font-semibold text-slate-700 bg-slate-50 border border-slate-100 transition-colors">
                      Merchant Dashboard
                    </button>
                  )}

                  <button onClick={logout} className="w-full py-3 rounded-xl font-bold text-red-600 bg-red-50 hover:bg-red-100 transition-colors">
                    Sign Out
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
