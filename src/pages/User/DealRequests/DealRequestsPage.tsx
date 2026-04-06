import React from 'react';
import DealRequestWizard from '../../../components/DealRequestWizard';

const DealRequestsPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#fdf6e9] py-10 px-4 md:py-16">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cyan-600">Need a custom package?</p>
          <h1 className="mt-3 font-['Playfair_Display',Georgia,serif] text-3xl font-bold text-[#0e2a47] md:text-5xl">
            Request a deal in a few guided steps
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 md:text-base">
            Share your destination, dates, budget, travel style, and preferences. We’ll turn it into a tailored travel request for our team.
          </p>
        </div>

        <DealRequestWizard showIntro={false} />
      </div>
    </div>
  );
};

export default DealRequestsPage;
