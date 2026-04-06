import React from 'react';
import { Link } from 'react-router-dom';

const Footer: React.FC = () => {
  return (
    <footer className="bg-[#0e2a47] text-white py-5 px-6 md:px-10 lg:px-16">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between gap-8">
        {/* Brand Section */}
        <div className="flex-1 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-14 h-10 flex items-center justify-center overflow-visible">
              <img
                src="/logo1.png"
                alt="Beyond Isla Logo"
                className="w-10 h-10 object-contain"
              />
            </div>
            <span className="text-[10px] font-bold tracking-[0.2em] text-[#2dd4af] uppercase">
              Curated Island Escapes
            </span>
          </div>

          <div>
            <h2 className="text-lg font-semibold mb-2 text-slate-100">
              Beyond Isla
            </h2>
            <p className="text-slate-400 max-w-sm text-sm leading-relaxed">
              Exclusive subscriber deals for stays, dives, tours, and excursions.
            </p>
          </div>
        </div>

        {/* Links Sections */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 flex-[1.5] text-sm">
          {/* Explore */}
          <div>
            <h3 className="text-[10px] font-bold tracking-[0.2em] text-[#2dd4af] uppercase mb-4">
              Explore
            </h3>
            <ul className="space-y-2">
              <li><a href="#" className="text-slate-300 hover:text-white transition-colors">Places to Stay</a></li>
              <li><a href="#" className="text-slate-300 hover:text-white transition-colors">Diving Packages</a></li>
              <li><a href="#" className="text-slate-300 hover:text-white transition-colors">Island Tours</a></li>
              <li><a href="#" className="text-slate-300 hover:text-white transition-colors">Excursions</a></li>
            </ul>
          </div>

          {/* Platform */}
          <div>
            <h3 className="text-[10px] font-bold tracking-[0.2em] text-[#2dd4af] uppercase mb-4">
              Platform
            </h3>
            <ul className="space-y-2">
              <li>
                <a href="#" className="text-slate-300 hover:text-white transition-colors">
                  Recommendations
                </a>
              </li>

              <li>
                <Link 
                  to="/community" 
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  Community
                </Link>
              </li>

              <li>
                <Link 
                  to="/register/merchant" 
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  Join as a Merchant
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="col-span-2 md:col-span-1">
            <h3 className="text-[10px] font-bold tracking-[0.2em] text-[#2dd4af] uppercase mb-4">
              Contact
            </h3>
            <ul className="space-y-2">
              <li className="flex items-center gap-2 text-slate-300">
                <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#2dd4af]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
                <a href="mailto:support@tidesmaldives.com" className="hover:text-white transition-colors text-sm">
                  support@tidesmaldives.com
                </a>
              </li>

              <li className="flex items-center gap-2 text-slate-300 text-sm">
                <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#2dd4af]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                <span>+960 739-9717</span>
              </li>

              <li className="flex items-center gap-2 text-slate-300 text-sm">
                <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#2dd4af]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span>Malé, Maldives</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="max-w-7xl mx-auto mt-4 pt-4 border-t border-slate-800 flex flex-col md:flex-row items-center gap-3 text-[15px] text-slate-500 uppercase tracking-widest">
        {/* Left */}
        <p className="md:flex-1 text-center md:text-left">
          © 2026 Beyond Isla. All rights reserved.
        </p>

        {/* Center */}
        <div className="flex gap-6 justify-center md:flex-1">
          <a href="#" className="hover:text-white transition-colors">Privacy</a>
          <Link to="/terms" className="hover:text-white transition-colors">Terms</Link>
          <a href="#" className="hover:text-white transition-colors">Support</a>
        </div>

        {/* Right (empty for balance OR future content) */}
        <div className="hidden md:block md:flex-1" />

      </div>
    </footer>
  );
};

export default Footer;
