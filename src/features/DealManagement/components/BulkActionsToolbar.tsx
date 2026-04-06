import React, { useState } from 'react';
import { MerchantConfirmModal } from '../../MerchantDashboard/components/MerchantUI';

interface Props {
  selectedCount: number;
  onBulkCancel: () => Promise<void>;
  onBulkUpdatePrice: (price: number) => Promise<void>;
  onBulkUpdateSlots: (slots: number) => Promise<void>;
  onClearSelection: () => void;
}

const BulkActionsToolbar: React.FC<Props> = ({
  selectedCount,
  onBulkCancel,
  onBulkUpdatePrice,
  onBulkUpdateSlots,
  onClearSelection,
}) => {
  const [action, setAction] = useState<'none' | 'price' | 'slots'>('none');
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);

  if (selectedCount === 0) return null;

  const handleAction = async () => {
    setLoading(true);
    try {
      if (action === 'price') {
        await onBulkUpdatePrice(Number(inputValue));
      } else if (action === 'slots') {
        await onBulkUpdateSlots(Number(inputValue));
      }
      setAction('none');
      setInputValue('');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    setConfirmCancelOpen(true);
  };

  return (
    <div className="sticky bottom-4 z-50 mx-4">
      <div className="bg-[#0e2a47] rounded-2xl shadow-2xl shadow-black/20 px-5 py-3.5 flex items-center gap-4 animate-in slide-in-from-bottom-4 duration-300">
        {/* Selection Count */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="w-7 h-7 rounded-lg bg-[#2dd4af] text-white text-xs font-bold flex items-center justify-center">
            {selectedCount}
          </span>
          <span className="text-xs font-semibold text-white/70">selected</span>
        </div>

        <div className="w-px h-6 bg-white/10" />

        {/* Actions */}
        {action === 'none' ? (
          <div className="flex items-center gap-2 flex-1">
            <button
              onClick={() => setAction('price')}
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-white/80 hover:text-white bg-white/8 hover:bg-white/12 transition-all border-none cursor-pointer"
            >
              Update Price
            </button>
            <button
              onClick={() => setAction('slots')}
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-white/80 hover:text-white bg-white/8 hover:bg-white/12 transition-all border-none cursor-pointer"
            >
              Update Slots
            </button>
            <button
              onClick={handleCancel}
              disabled={loading}
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 transition-all border-none cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Cancelling...' : 'Cancel All'}
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 flex-1">
            <span className="text-xs text-white/60 font-semibold">
              {action === 'price' ? 'New Price:' : 'New Slots:'}
            </span>
            <input
              type="number"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={action === 'price' ? '0.00' : '10'}
              min={action === 'price' ? 0 : 1}
              step={action === 'price' ? 0.01 : 1}
              className="w-24 px-3 py-1.5 rounded-lg border border-white/20 bg-white/8 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#2dd4af] transition-all"
              autoFocus
            />
            <button
              onClick={handleAction}
              disabled={loading || !inputValue}
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-[#0e2a47] bg-[#2dd4af] hover:bg-[#25b898] transition-all border-none cursor-pointer disabled:opacity-50"
            >
              {loading ? '...' : 'Apply'}
            </button>
            <button
              onClick={() => { setAction('none'); setInputValue(''); }}
              className="p-1 rounded text-white/40 hover:text-white/70 border-none cursor-pointer bg-transparent"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        )}

        {/* Clear */}
        <button
          onClick={onClearSelection}
          className="p-1.5 rounded-lg text-white/30 hover:text-white/60 hover:bg-white/8 transition-all border-none cursor-pointer bg-transparent shrink-0"
          title="Clear selection"
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <MerchantConfirmModal
        isOpen={confirmCancelOpen}
        title="Cancel Selected Variants"
        message={`Cancel all ${selectedCount} selected variant(s)? This action cannot be undone.`}
        confirmLabel="Cancel Selected"
        tone="danger"
        onConfirm={async () => {
          setLoading(true);
          try {
            await onBulkCancel();
          } finally {
            setLoading(false);
            setConfirmCancelOpen(false);
          }
        }}
        onCancel={() => setConfirmCancelOpen(false)}
      />
    </div>
  );
};

export default BulkActionsToolbar;
