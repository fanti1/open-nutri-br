/** Texto para busca e ordenação: sem acentos e em minúsculas ("Érica" → "erica"). */
export function normalizeSearch(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

/** Todas as palavras digitadas aparecem no texto, em qualquer ordem, sem diferenciar acentos nem maiúsculas. */
export function matchesSearch(text: string, term: string): boolean {
  const target = normalizeSearch(text);
  return normalizeSearch(term)
    .split(/\s+/)
    .every((word) => target.includes(word));
}
