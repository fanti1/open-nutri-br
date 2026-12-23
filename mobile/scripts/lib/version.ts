// Regras de versão do app: um número só (`version` no app.json), do qual saem todos os outros.
// Sem imports: roda tanto no Node (scripts/*.mjs) quanto no Jest.

const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d?)\.(0|[1-9]\d?)$/;

function parts(version: string): number[] {
  const match = SEMVER.exec(version);
  if (!match) throw new Error(`Versão inválida: "${version}". Use maior.menor.correção, com menor e correção até 99.`);
  return match.slice(1).map(Number);
}

/**
 * Número interno do Android (versionCode) e do iOS (buildNumber): 1.2.3 → 10203.
 * O Android recusa instalar um número menor por cima de um maior, então ele tem de crescer junto com a versão.
 */
export function versionCode(version: string): number {
  const [major, minor, patch] = parts(version);
  return major * 10000 + minor * 100 + patch;
}

/** Troca um valor em texto, sem reformatar o resto do arquivo. Falha se não houver exatamente um lugar. */
export function replaceOnce(text: string, pattern: RegExp, replacement: string, what: string): string {
  const found = text.match(new RegExp(pattern.source, `${pattern.flags.replace('g', '')}g`))?.length ?? 0;
  if (found !== 1) throw new Error(`${what}: esperava 1 ocorrência, achei ${found}`);
  return text.replace(pattern, (...match) => replacement.replace(/\$(\d)/g, (_all, index: string) => String(match[Number(index)])));
}

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Texto de uma versão no CHANGELOG, sem o título e sem os links de comparação do rodapé. */
export function releaseSection(changelog: string, version: string): string | null {
  const lines = changelog.replace(/\r\n/g, '\n').split('\n');
  const start = lines.findIndex((line) => new RegExp(`^## \\[${escapeRegExp(version)}\\]`).test(line));
  if (start < 0) return null;
  const length = lines.slice(start + 1).findIndex((line) => /^## \[|^\[[^\]]+\]: /.test(line));
  return lines
    .slice(start + 1, length < 0 ? undefined : start + 1 + length)
    .join('\n')
    .trim();
}

/** Endereço que compara esta versão com a anterior (rodapé do CHANGELOG). */
export function compareUrl(changelog: string, version: string): string | null {
  return new RegExp(`^\\[${escapeRegExp(version)}\\]: (\\S+)`, 'm').exec(changelog)?.[1] ?? null;
}

/** Fecha "Não lançado" como a nova versão, abre um "Não lançado" vazio e atualiza os links do rodapé. */
export function closeChangelog(changelog: string, version: string, date: string): string {
  parts(version);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`Data inválida: "${date}". Use AAAA-MM-DD.`);
  if (releaseSection(changelog, version) !== null) throw new Error(`O CHANGELOG já tem a versão ${version}.`);
  if (!/^- /m.test(releaseSection(changelog, 'Não lançado') ?? '')) throw new Error('Nada em "Não lançado" no CHANGELOG: não há o que lançar.');

  const closed = replaceOnce(changelog, /^## \[Não lançado\][ \t]*$/m, `## [Não lançado]\n\n## [${version}] - ${date}`, 'CHANGELOG, título "Não lançado"');
  return replaceOnce(
    closed,
    /^\[Não lançado\]: (\S+\/compare\/)(\S+)\.\.\.HEAD[ \t]*$/m,
    `[Não lançado]: $1v${version}...HEAD\n[${version}]: $1$2...v${version}`,
    'CHANGELOG, link de "Não lançado"',
  );
}
