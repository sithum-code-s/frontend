import React from 'react';

const QuickActions: React.FC = () => {
  const actions = [
    {
      label: 'Add Deal',
      description: 'Create a new travel deal',
      color: '#2dd4af',
      bgColor: 'rgba(45, 212, 175, 0.08)',
      icon: (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      ),
    },
    {
      label: 'Bookings',
      description: 'Manage guest reservations',
      color: '#6366f1',
      bgColor: 'rgba(99, 102, 241, 0.08)',
      icon: (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      ),
    },
    {
      label: 'Analytics',
      description: 'View performance insights',
      color: '#f59e0b',
      bgColor: 'rgba(245, 158, 11, 0.08)',
      icon: (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" />
        </svg>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-3 lg:gap-4">
      {actions.map((action) => (
        <button
          key={action.label}
          className="group flex flex-col items-center gap-2 lg:gap-3 py-4 lg:py-5 px-3 rounded-2xl bg-white border border-slate-100 hover:border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer"
        >
          <div
            className="w-11 h-11 lg:w-12 lg:h-12 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg"
            style={{ backgroundColor: action.bgColor, color: action.color }}
          >
            {action.icon}
          </div>
          <div className="text-center">
            <div className="text-[12px] lg:text-[13px] font-bold text-[#0e2a47] mb-0.5">{action.label}</div>
            <div className="text-[10px] lg:text-[11px] text-slate-400 hidden sm:block">{action.description}</div>
          </div>
        </button>
      ))}
    </div>
  );
};

export default QuickActions;
