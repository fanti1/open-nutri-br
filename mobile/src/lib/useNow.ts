import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

const MINUTE = 60_000;

/**
 * Hora atual, renovada a cada minuto e quando o app volta do segundo plano. O
 * banco só avisa as telas quando algo é gravado; o que depende do relógio
 * ("hoje", "próximo atendimento") ficaria parado com o app aberto.
 */
export function useNow(): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const tick = () => setNow(new Date());
    const timer = setInterval(tick, MINUTE);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') tick();
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);

  return now;
}
