import { useEffect, useRef, useState } from 'react';
import { useData } from '../../data/DataProvider';
import { recordAttempt, remainingWait, verifyPin, type AppLockConfig } from '../../data/services/appLock';

/**
 * Conferência do PIN com a espera crescente depois de erros seguidos — a mesma
 * na tela de bloqueio e em Segurança (senão bastaria adivinhar o PIN por lá).
 */
export function usePinCheck(lock: AppLockConfig | null) {
  const { settings } = useData();
  const [now, setNow] = useState(() => Date.now());
  const [checking, setChecking] = useState(false);
  const verifying = useRef(false); // ref: dois toques seguidos não disparam duas conferências

  // Contagem regressiva de segundo em segundo.
  const blockedUntil = lock?.blocked_until ?? null;
  useEffect(() => {
    if (!blockedUntil || blockedUntil <= Date.now()) return;
    const timer = setInterval(() => {
      setNow(Date.now());
      if (Date.now() >= blockedUntil) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [blockedUntil]);

  /** true = PIN certo; false = errado; null = não conferiu (em espera ou já conferindo). */
  const check = async (pin: string): Promise<boolean | null> => {
    if (!lock || verifying.current || remainingWait(lock, Date.now()) > 0) return null;
    verifying.current = true;
    setChecking(true);
    try {
      const ok = await verifyPin(pin, lock);
      const attemptTime = Date.now();
      setNow(attemptTime);
      // Erros ficam gravados: fechar e reabrir o app não zera a espera.
      if (!ok) await settings.set('app_lock', recordAttempt(lock, false, attemptTime));
      // PIN certo: zerar a contagem não pode impedir a entrada se a gravação falhar.
      else if (lock.failed_attempts) await settings.set('app_lock', recordAttempt(lock, true, attemptTime)).catch(() => undefined);
      return ok;
    } finally {
      verifying.current = false;
      setChecking(false);
    }
  };

  return { wait: remainingWait(lock, now), checking, check };
}
