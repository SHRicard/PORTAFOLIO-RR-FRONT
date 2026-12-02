import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import { locked } from '@/features/auth/authSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

/** Tiempo en segundo plano después del cual se vuelve a pedir la huella. */
export const LOCK_AFTER_MS = 5 * 60 * 1000;

export function useAppLock(): void {
  const dispatch = useAppDispatch();
  const status = useAppSelector((state) => state.auth.status);
  const backgroundSince = useRef<number | null>(null);

  useEffect(() => {
    if (status !== 'unlocked') return;

    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'background') {
        backgroundSince.current = Date.now();
        return;
      }
      if (next === 'active') {
        const since = backgroundSince.current;
        backgroundSince.current = null;
        if (since !== null && Date.now() - since >= LOCK_AFTER_MS) dispatch(locked());
      }
    });

    return () => subscription.remove();
  }, [status, dispatch]);
}
