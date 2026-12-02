import { useEffect } from 'react';

import { sessionChecked } from '@/features/auth/authSlice';
import { hasStoredSession } from '@/features/auth/secure-session';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

/** Al abrir la app: si hay sesión guardada pide la huella, si no va al login con Google. */
export function useSessionBootstrap(): void {
  const dispatch = useAppDispatch();
  const status = useAppSelector((state) => state.auth.status);

  useEffect(() => {
    if (status !== 'checking') return;

    let cancelled = false;
    hasStoredSession()
      .catch(() => false)
      .then((hasSession) => {
        if (!cancelled) dispatch(sessionChecked({ hasSession }));
      });

    return () => {
      cancelled = true;
    };
  }, [status, dispatch]);
}
