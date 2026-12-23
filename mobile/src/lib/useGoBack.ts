import { useRouter } from 'expo-router';

/** Volta para a tela anterior; aberta direto por um endereço (sem histórico), vai para o Início. */
export function useGoBack(): () => void {
  const router = useRouter();
  return () => (router.canGoBack() ? router.back() : router.replace('/'));
}
