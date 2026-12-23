import { create } from 'zustand';

/**
 * O app está atrás da tela de bloqueio? Os painéis (Modal) ficam numa janela
 * acima de tudo, inclusive do bloqueio: enquanto isto for verdadeiro, eles se escondem.
 */
export const useAppLocked = create<{ locked: boolean }>(() => ({ locked: false }));

export function setAppLocked(locked: boolean): void {
  useAppLocked.setState({ locked });
}
