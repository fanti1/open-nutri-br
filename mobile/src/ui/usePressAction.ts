import { useRef } from 'react';
import { errorLog } from '../lib/errorLog';
import { toast } from './Toast';

/**
 * Toque de um botão, linha ou cartão. Se a ação for assíncrona (gravar, exportar):
 * - um segundo toque antes de ela terminar é ignorado (não cria dois registros);
 * - uma falha é registrada e avisada, em vez de o botão simplesmente não fazer nada.
 */
export function usePressAction(onPress: (() => unknown) | undefined): (() => void) | undefined {
  const running = useRef(false);
  if (!onPress) return undefined;

  return () => {
    if (running.current) return;
    const result = onPress();
    if (typeof (result as Promise<unknown> | undefined)?.then !== 'function') return;

    running.current = true;
    (result as Promise<unknown>)
      .catch((error: unknown) => {
        errorLog.record(error);
        toast.error('Não foi possível concluir. Tente de novo.');
      })
      .finally(() => {
        running.current = false;
      });
  };
}
