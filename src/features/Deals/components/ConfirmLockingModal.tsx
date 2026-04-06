import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import type { IDealCard, IDealVariantPublic } from '../types/deals.types';
import { useLockDeal } from '../hooks/useLockDeal';
import { useLockedDeal } from '../../../context/locked-deal.context';
import { formatLocalDate, formatLocalTime } from '../../../lib/date-utils';
import { resolveDealImageUrl } from '../../../lib/deal-image';
import RoleRequirementModal from './RoleRequirementModal';
import AuthRequiredModal from './AuthRequiredModal';
import SuspendedAccountModal from './SuspendedAccountModal';
import LockLimitExceededModal from './LockLimitExceededModal';


interface ConfirmLockingModalProps {
  deal: IDealCard;
  variants: IDealVariantPublic[];
  isOpen: boolean;
  onClose: () => void;
}

const ConfirmLockingModal: React.FC<ConfirmLockingModalProps> = ({
  deal,
  variants,
  isOpen,
  onClose,
}) => {
  const navigate = useNavigate();
  const { setLockedDealFromLock } = useLockedDeal();

  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const activeVariantId = selectedVariantId || (variants.length > 0 ? variants[0].id : '');
  const [quantity, setQuantity] = useState(1);
  const [visible, setVisible] = useState(false);

  const selectedVariant = variants.find((v) => v.id === activeVariantId);
  const { loading: isLocking, error: lockError, errorCode, errorStatus, executeLock, reset: resetLockError } = useLockDeal();

  // Animate-in on open
  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => setVisible(true), 10);
      return () => clearTimeout(t);
    } else {
      const t = setTimeout(() => setVisible(false), 0);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      const t = setTimeout(() => {
        setQuantity(1);
        setSelectedVariantId('');
      }, 0);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  // Close on ESC key
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    },
    [onClose]
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, handleKeyDown]);

  if (!isOpen) return null;

  const pricePerSlot = selectedVariant?.displayedPrice ?? selectedVariant?.dealPrice ?? deal.displayedPrice ?? deal.dealPrice ?? 0;
  const subtotal = pricePerSlot * quantity;
  const maxQuantity = selectedVariant?.availableSlots ?? 1;
  const lockExpireMinutes = deal.dealLockExpireTime ?? 60;

  const handleLock = async () => {
    if (!activeVariantId) return;
    const result = await executeLock(activeVariantId, quantity);
    if (result) {
      setLockedDealFromLock(result, deal.title, deal.primaryImageUrl);
      onClose();
      navigate('/deal-locked-success');
    }
  };

  const formatDate = (dateStr: string | null) => formatLocalDate(dateStr, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }) || 'TBD';

  const formatTime = (dateStr: string | null) => formatLocalTime(dateStr);

  const modalContent = (
    <>
      {/* ── Backdrop ── */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 1000,
          background: 'rgba(14, 42, 71, 0.55)',
          backdropFilter: 'blur(6px)',
          transition: 'opacity 0.3s ease',
          opacity: visible ? 1 : 0,
        }}
      />

      {/* ── Dialog ── */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="clm-title"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 1001,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1rem',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: '440px',
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column',
            background: '#ffffff',
            borderRadius: '1.25rem',
            boxShadow: '0 32px 80px rgba(14,42,71,0.18)',
            overflow: 'hidden',
            pointerEvents: 'all',
            transition: 'transform 0.35s cubic-bezier(.34,1.56,.64,1), opacity 0.3s ease',
            transform: visible ? 'scale(1) translateY(0)' : 'scale(0.94) translateY(20px)',
            opacity: visible ? 1 : 0,
          }}
        >
          {/* ── Header bar ── */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.875rem 1.25rem',
              borderBottom: '1px solid #f0f4f8',
              flexShrink: 0,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #2dd4af 0%, #0e9e82 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </div>
              <span
                id="clm-title"
                style={{ fontSize: '1.0625rem', fontWeight: 700, color: '#0e2a47', letterSpacing: '-0.02em' }}
              >
                Lock Deal
              </span>
            </div>

            <button
              onClick={onClose}
              aria-label="Close dialog"
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                border: '1.5px solid #e2e8f0',
                background: 'transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#94a3b8',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = '#f8fafc';
                (e.currentTarget as HTMLButtonElement).style.color = '#0e2a47';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
                (e.currentTarget as HTMLButtonElement).style.color = '#94a3b8';
              }}
            >
              <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" fill="none">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* ── Body ── */}
          <div
            className="clm-hide-scrollbar"
            style={{
              padding: '1rem 1.25rem',
              overflowY: 'auto',
            }}
          >
            {/* Deal info */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                marginBottom: '1rem',
                padding: '0.625rem 0.875rem',
                background: '#f8fafc',
                borderRadius: '0.75rem',
                border: '1px solid #f0f4f8',
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: '0.5rem',
                  overflow: 'hidden',
                  flexShrink: 0,
                }}
              >
                <img
                  src={resolveDealImageUrl(deal.primaryImageUrl)}
                  alt={deal.title || 'Deal'}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(event) => {
                    event.currentTarget.src = resolveDealImageUrl(null);
                  }}
                />
              </div>
              <div style={{ minWidth: 0 }}>
                <p
                  style={{
                    margin: 0,
                    fontSize: '0.9375rem',
                    fontWeight: 700,
                    color: '#0e2a47',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {deal.title || 'Untitled Deal'}
                </p>
                <p style={{ margin: '0.2rem 0 0', fontSize: '0.8125rem', color: '#64748b', fontWeight: 500 }}>
                  {deal.location} · by {deal.merchant.businessName}
                </p>
              </div>
            </div>

            {/* Variant Selector */}
            <div style={{ marginBottom: '1rem' }}>
              <label
                style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: '#0e2a47', marginBottom: '0.5rem', letterSpacing: '-0.01em' }}
              >
                Select Date & Time
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                {variants.map((v) => {
                  const isSelected = v.id === activeVariantId;
                  const variantPrice = v.displayedPrice ?? v.dealPrice ?? 0;
                  const slotsLeft = v.availableSlots ?? 0;

                  return (
                    <button
                      key={v.id}
                      onClick={() => {
                        setSelectedVariantId(v.id);
                        setQuantity(1);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.625rem 0.875rem',
                        borderRadius: '0.625rem',
                        border: isSelected ? '2px solid #2dd4af' : '1.5px solid #e2e8f0',
                        background: isSelected ? '#f0fdf9' : '#ffffff',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        width: '100%',
                        textAlign: 'left',
                      }}
                    >
                      <div>
                        <p style={{ margin: 0, fontSize: '0.8125rem', fontWeight: 600, color: '#0e2a47' }}>
                          {formatDate(v.startDatetime)}
                        </p>
                        <p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b' }}>
                          {formatTime(v.startDatetime)}
                          {v.title && ` · ${v.title}`}
                        </p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ margin: 0, fontSize: '0.875rem', fontWeight: 700, color: '#0e2a47' }}>
                          ${variantPrice.toLocaleString()}
                        </p>
                        <p style={{
                          margin: 0,
                          fontSize: '0.6875rem',
                          fontWeight: 600,
                          color: slotsLeft <= 3 ? '#ff7b54' : '#64748b',
                        }}>
                          {slotsLeft} slot{slotsLeft !== 1 ? 's' : ''} left
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity selector */}
            <div style={{ marginBottom: '1rem' }}>
              <label
                style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: '#0e2a47', marginBottom: '0.5rem', letterSpacing: '-0.01em' }}
              >
                Quantity
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    border: '1.5px solid',
                    borderColor: quantity <= 1 ? '#e2e8f0' : '#2dd4af',
                    background: quantity <= 1 ? '#f8fafc' : '#f0fdf9',
                    color: quantity <= 1 ? '#cbd5e1' : '#0e9e82',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: quantity <= 1 ? 'not-allowed' : 'pointer',
                    fontWeight: 700,
                    fontSize: '1.25rem',
                    transition: 'all 0.2s',
                    flexShrink: 0,
                  }}
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round"><line x1="5" y1="12" x2="19" y2="12" /></svg>
                </button>

                <div
                  style={{
                    flex: 1,
                    textAlign: 'center',
                    fontSize: '1.25rem',
                    fontWeight: 800,
                    color: '#0e2a47',
                    letterSpacing: '-0.03em',
                  }}
                >
                  {quantity}
                </div>

                <button
                  onClick={() => setQuantity((q) => Math.min(maxQuantity, q + 1))}
                  disabled={quantity >= maxQuantity}
                  aria-label="Increase quantity"
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    border: '1.5px solid',
                    borderColor: quantity >= maxQuantity ? '#e2e8f0' : '#2dd4af',
                    background: quantity >= maxQuantity ? '#f8fafc' : '#f0fdf9',
                    color: quantity >= maxQuantity ? '#cbd5e1' : '#0e9e82',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: quantity >= maxQuantity ? 'not-allowed' : 'pointer',
                    fontWeight: 700,
                    fontSize: '1.25rem',
                    transition: 'all 0.2s',
                    flexShrink: 0,
                  }}
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                </button>
              </div>
              {maxQuantity <= 5 && (
                <p style={{ margin: '0.375rem 0 0', fontSize: '0.6875rem', color: '#ff7b54', fontWeight: 600 }}>
                  Only {maxQuantity} slot{maxQuantity !== 1 ? 's' : ''} available
                </p>
              )}
            </div>

            {/* Price breakdown */}
            <div
              style={{
                background: '#f8fafc',
                borderRadius: '0.75rem',
                padding: '0.625rem 0.875rem',
                marginBottom: '1rem',
                border: '1px solid #f0f4f8',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.625rem' }}>
                <span style={{ fontSize: '0.8125rem', color: '#64748b', fontWeight: 500 }}>
                  Unit Price
                </span>
                <span style={{ fontSize: '0.8125rem', color: '#0e2a47', fontWeight: 600 }}>
                  ${pricePerSlot.toLocaleString()} × {quantity}
                </span>
              </div>
              <div style={{ height: '1px', background: '#e2e8f0', margin: '0.5rem 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.9375rem', color: '#0e2a47', fontWeight: 700 }}>Total</span>
                <span style={{ fontSize: '1.125rem', color: '#0e2a47', fontWeight: 800, letterSpacing: '-0.03em' }}>
                  ${subtotal.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Lock info */}
            <div
              style={{
                display: 'flex',
                gap: '0.625rem',
                padding: '0.625rem 0.875rem',
                background: 'linear-gradient(135deg, #f0fdf9 0%, #e6fdf5 100%)',
                border: '1px solid rgba(45,212,175,0.25)',
                borderRadius: '0.75rem',
                marginBottom: '1rem',
              }}
            >
              <div style={{ flexShrink: 0, marginTop: '1px' }}>
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    background: 'rgba(45,212,175,0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#0e9e82" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </div>
              </div>
              <div>
                <p style={{ margin: 0, fontSize: '0.8125rem', fontWeight: 700, color: '#0e2a47', marginBottom: '0.25rem' }}>
                  Deal Lock · {lockExpireMinutes} minutes
                </p>
                <p style={{ margin: 0, fontSize: '0.75rem', color: '#475569', lineHeight: 1.55 }}>
                  Your slots will be reserved for {lockExpireMinutes} minutes. Complete your booking before the lock expires to secure your spot.
                </p>
              </div>
            </div>

            {/* Error message - hide if NOT_TRAVELLER (role modal will show instead) */}
            {lockError && errorCode !== 'NOT_TRAVELLER' && (
              <div
                style={{
                  padding: '0.625rem 0.875rem',
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  borderRadius: '0.75rem',
                  marginBottom: '1rem',
                }}
              >
                <p style={{ margin: 0, fontSize: '0.8125rem', color: '#dc2626', fontWeight: 600 }}>
                  {lockError}
                </p>
              </div>
            )}

            {/* CTA */}
            <button
              onClick={handleLock}
              disabled={isLocking || !activeVariantId}
              style={{
                width: '100%',
                height: 44,
                borderRadius: '0.75rem',
                border: 'none',
                background: isLocking || !activeVariantId
                  ? '#94d4c6'
                  : 'linear-gradient(135deg, #2dd4af 0%, #0db898 100%)',
                color: '#fefefeff',
                fontWeight: 400,
                fontSize: '0.9375rem',
                letterSpacing: '-0.01em',
                cursor: isLocking || !activeVariantId ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.625rem',
                boxShadow: isLocking ? 'none' : '0 8px 24px rgba(45,212,175,0.35)',
                transition: 'all 0.25s ease',
              }}
              onMouseEnter={(e) => {
                if (!isLocking) {
                  (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)';
                  (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 12px 30px rgba(45,212,175,0.45)';
                }
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)';
                (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 8px 24px rgba(45,212,175,0.35)';
              }}
            >
              {isLocking ? (
                <>
                  <svg
                    viewBox="0 0 24 24"
                    width="18"
                    height="18"
                    fill="none"
                    stroke="#0e2a47"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    style={{ animation: 'clm-spin 0.7s linear infinite' }}
                  >
                    <path d="M21 12a9 9 0 1 1-9-9" />
                  </svg>
                  Locking…
                </>
              ) : (
                <>
                  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#ffffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  Lock Deal · ${subtotal.toLocaleString()}
                </>
              )}
            </button>

            <p style={{ textAlign: 'center', fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.875rem', marginBottom: 0 }}>
              No charge now · Your slots are held for {lockExpireMinutes} min
            </p>
          </div>
        </div>
      </div>

      {/* Spinner keyframe & hide scrollbar */}
      <style>{`
        @keyframes clm-spin {
          to { transform: rotate(360deg); }
        }
        .clm-hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .clm-hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </>
  );

  return (
    <>
      {errorCode !== 'NOT_TRAVELLER' && errorCode !== 'SUSPENDED_ACCOUNT' && errorCode !== 'DAILY_LOCK_LIMIT_EXCEEDED' && errorStatus !== 401 && errorStatus !== 403 && createPortal(modalContent, document.body)}
      <AuthRequiredModal
        isOpen={errorStatus === 401}
        onClose={() => {
          resetLockError();
        }}
        actionName="lock or book deals"
      />
      <RoleRequirementModal
        isOpen={errorCode === 'NOT_TRAVELLER'}
        onClose={() => {
          resetLockError();
        }}
        actionName="lock or book deals"
      />
      <SuspendedAccountModal
        isOpen={errorCode === 'SUSPENDED_ACCOUNT' || (errorStatus === 403 && !errorCode)}
        onClose={() => {
          resetLockError();
        }}
        actionName="lock or book deals"
      />
      <LockLimitExceededModal
        isOpen={errorCode === 'DAILY_LOCK_LIMIT_EXCEEDED'}
        onClose={() => {
          resetLockError();
        }}
      />
    </>
  );
};

export default ConfirmLockingModal;
