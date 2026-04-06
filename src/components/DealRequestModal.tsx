import React, { useEffect } from 'react';
import DealRequestWizard from './DealRequestWizard';

type DealRequestModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onRequestSuccess?: (message: string) => void;
};

const DealRequestModal: React.FC<DealRequestModalProps> = ({ isOpen, onClose, onRequestSuccess }) => {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    if (!isOpen) return;
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto px-4 py-4 md:py-6">
      <button
        type="button"
        aria-label="Close deal request modal"
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/55 backdrop-blur-sm"
      />

      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-[1.75rem] animate-in fade-in zoom-in-95 duration-200">
        <div className="max-h-[92vh] overflow-y-auto overscroll-contain">
          <DealRequestWizard
            showIntro={false}
            compact
            showInlineSuccess={false}
            onSuccess={(message) => {
              onRequestSuccess?.(message);
              onClose();
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default DealRequestModal;
