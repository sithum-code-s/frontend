import { useState } from 'react';
import { lockDeal } from '../api/deals.api';
import type { ILockResponse } from '../types/deals.types';

interface UseLockDealReturn {
  lock: ILockResponse | null;
  loading: boolean;
  error: string | null;
  errorCode: string | null;
  errorStatus: number | null;
  executeLock: (variantId: string, quantity: number) => Promise<ILockResponse | null>;
  reset: () => void;
}

export const useLockDeal = (): UseLockDealReturn => {
  const [lock, setLock] = useState<ILockResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);

  const executeLock = async (variantId: string, quantity: number): Promise<ILockResponse | null> => {
    try {
      setLoading(true);
      setError(null);
      setErrorCode(null);
      setErrorStatus(null);
      const data = await lockDeal({ variantId, quantity });
      setLock(data);
      return data;
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to lock deal';
      const code = err.response?.data?.code || null;
      const status = err.response?.status || null;
      setError(msg);
      setErrorCode(code);
      setErrorStatus(status);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setLock(null);
    setError(null);
    setErrorCode(null);
    setErrorStatus(null);
    setLoading(false);
  };

  return { lock, loading, error, errorCode, errorStatus, executeLock, reset };
};
