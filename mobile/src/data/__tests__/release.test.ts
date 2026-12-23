import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { latestReleased, parseChangelog, UNRELEASED } from '../../../scripts/lib/changelog';
import { closeChangelog, compareUrl, releaseSection, replaceOnce, versionCode } from '../../../scripts/lib/version';
import { isCompatible, productionPackages, sourceUrl } from '../../../scripts/lib/licenses';
import appConfig from '../../../app.json';
import { APP_VERSION } from '../../lib/constants';
import changelog from '../changelog.json';
import licenses from '../licenses.json';

const root = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');

describe('versão do app', () => {
  it('todos os arquivos que declaram a versão dizem a mesma (suba com npm run release:prepare)', () => {
    const lock = JSON.parse(read('package-lock.json'));
    const changelogText = read('../CHANGELOG.md');
    const releases = parseChangelog(changelogText);
    const citation = read('../CITATION.cff');

    expect(APP_VERSION).toBe(appConfig.expo.version);
    expect(JSON.parse(read('package.json')).version).toBe(APP_VERSION);
    expect([lock.version, lock.packages[''].version]).toEqual([APP_VERSION, APP_VERSION]);
    expect(latestReleased(releases)).toBe(APP_VERSION);
    expect(/^version: (.+)$/m.exec(citation)?.[1].trim()).toBe(APP_VERSION);
    expect(/^date-released: (.+)$/m.exec(citation)?.[1].trim()).toBe(releases.find((entry) => entry.version === APP_VERSION)?.date);
  });

  it('o número interno do Android e do iOS sai da versão', () => {
    expect(appConfig.expo.android.versionCode).toBe(versionCode(APP_VERSION));
    expect(appConfig.expo.ios.buildNumber).toBe(String(versionCode(APP_VERSION)));
  });

  it('CHANGELOG: versões da mais nova para a mais antiga, cada uma com seu link', () => {
    const text = read('../CHANGELOG.md');
    const versions = parseChangelog(text).map((entry) => entry.version).filter((version) => version !== UNRELEASED);
    const codes = versions.map(versionCode);
    expect(codes).toEqual([...codes].sort((a, b) => b - a));
    for (const version of [UNRELEASED, ...versions]) expect(compareUrl(text, version)).toMatch(/^https:\/\/github\.com\/fanti1\/open-nutri-br\//);
  });

  it('changelog.json está atualizado (rode node scripts/build-changelog.mjs)', () => {
    expect(changelog).toEqual(parseChangelog(read('../CHANGELOG.md')));
  });
});

describe('privacidade no Android', () => {
  it('o backup automático do sistema fica desligado: dados de pacientes só saem quando o profissional pede', () => {
    expect(appConfig.expo.android.allowBackup).toBe(false);
  });
});

describe('fechar uma versão', () => {
  const base = 'https://github.com/x/y/compare/';
  const text = `# Novidades\n\n## [Não lançado]\n\n### Corrigido\n- Um erro.\n\n## [1.0.0] - 2026-10-28\n\n### Adicionado\n- Tudo.\n\n[Não lançado]: ${base}v1.0.0...HEAD\n[1.0.0]: https://github.com/x/y/tree/v1.0.0\n`;

  it('número interno cresce com a versão e recusa o que não cabe', () => {
    expect(['1.0.0', '1.0.9', '1.0.10', '1.2.3', '2.0.0'].map(versionCode)).toEqual([10000, 10009, 10010, 10203, 20000]);
    for (const invalid of ['1.0', '1.100.0', '1.0.100', 'v1.0.0', '01.0.0', '1.0.0-beta']) expect(() => versionCode(invalid)).toThrow('Versão inválida');
  });

  it('"Não lançado" vira a versão, com data e link, e sobra um vazio', () => {
    const closed = closeChangelog(text, '1.1.0', '2026-12-23');
    expect(releaseSection(closed, 'Não lançado')).toBe('');
    expect(releaseSection(closed, '1.1.0')).toBe('### Corrigido\n- Um erro.');
    // A última do arquivo não leva junto os links do rodapé.
    expect(releaseSection(closed, '1.0.0')).toBe('### Adicionado\n- Tudo.');
    expect(compareUrl(closed, 'Não lançado')).toBe(`${base}v1.1.0...HEAD`);
    expect(compareUrl(closed, '1.1.0')).toBe(`${base}v1.0.0...v1.1.0`);
    expect(parseChangelog(closed).map((entry) => entry.version)).toEqual(['1.1.0', '1.0.0']);
  });

  it('recusa versão repetida, data errada e "Não lançado" vazio', () => {
    const closed = closeChangelog(text, '1.1.0', '2026-12-23');
    expect(() => closeChangelog(text, '1.0.0', '2026-12-23')).toThrow('já tem');
    expect(() => closeChangelog(text, '1.1.0', '23/12/2026')).toThrow('Data inválida');
    expect(() => closeChangelog(closed, '1.2.0', '2026-12-24')).toThrow('não há o que lançar');
  });

  it('replaceOnce não adivinha: zero ou dois lugares é erro', () => {
    expect(replaceOnce('a=1 b=2', /(b=)\d/, '$19', 'b')).toBe('a=1 b=9');
    expect(() => replaceOnce('a a', /a/, 'b', 'letra')).toThrow('achei 2');
    expect(() => replaceOnce('a a', /c/, 'b', 'letra')).toThrow('achei 0');
  });
});

describe('parseChangelog', () => {
  const sample = [
    '# Novidades',
    '<!-- comentário com ## [9.9.9] -->',
    '## [Não lançado]',
    '## [1.1.0] - 2026-11-02',
    'Resumo da versão com **negrito**.',
    '### Corrigido',
    '- Item com [link](https://x.y) e `código`.',
    '## [1.0.0] - 2026-10-28',
    '### Adicionado',
    '- Primeiro.',
  ].join('\n');

  it('lê versões, datas, resumo e itens sem marcação; ignora "Não lançado" vazio e comentários', () => {
    expect(parseChangelog(sample)).toEqual([
      { version: '1.1.0', date: '2026-11-02', summary: 'Resumo da versão com negrito.', changes: [{ kind: 'Corrigido', items: ['Item com link e código.'] }] },
      { version: '1.0.0', date: '2026-10-28', summary: null, changes: [{ kind: 'Adicionado', items: ['Primeiro.'] }] },
    ]);
    expect(latestReleased(parseChangelog(sample))).toBe('1.1.0');
  });

  it('recusa seção fora do Keep a Changelog', () => {
    expect(() => parseChangelog('## [1.0.0] - 2026-10-28\n### Novidades\n- x')).toThrow('Novidades');
  });

  it('"Não lançado" com itens aparece, sem data, e não conta como versão lançada', () => {
    const releases = parseChangelog('## [Não lançado]\n### Alterado\n- y\n## [1.0.0] - 2026-10-28\n### Adicionado\n- x');
    expect(releases[0]).toMatchObject({ version: 'Não lançado', date: null });
    expect(latestReleased(releases)).toBe('1.0.0');
  });
});

describe('licenças de terceiros', () => {
  it('licenses.json está atualizado (rode node scripts/build-licenses.mjs)', () => {
    const expected = productionPackages(JSON.parse(read('package-lock.json'))).map(({ name, version, license }) => ({ name, version, license }));
    expect(licenses.map(({ name, version, license }) => ({ name, version, license }))).toEqual(expected);
  });

  it('toda dependência de produção tem licença compatível com a GPL-3.0-or-later', () => {
    expect(licenses.filter((pkg) => !isCompatible(pkg.license))).toEqual([]);
  });

  it('expressões SPDX com OR e AND', () => {
    expect(isCompatible('(BSD-3-Clause OR GPL-2.0)')).toBe(true);
    expect(isCompatible('MIT AND Apache-2.0')).toBe(true);
    expect(isCompatible('MIT AND SSPL-1.0')).toBe(false);
    expect(isCompatible('UNLICENSED')).toBe(false);
  });

  it('endereço do código-fonte a partir do campo repository', () => {
    expect(sourceUrl({ repository: { url: 'git+https://github.com/paulmillr/noble-ciphers.git' } })).toBe('https://github.com/paulmillr/noble-ciphers');
    expect(sourceUrl({ repository: 'git@github.com:a/b.git' })).toBe('https://github.com/a/b');
    expect(sourceUrl({ repository: 'github:a/b' })).toBe('https://github.com/a/b');
    expect(sourceUrl({ repository: 'a/b' })).toBe('https://github.com/a/b');
    expect(sourceUrl({ homepage: 'https://x.dev' })).toBe('https://x.dev');
    expect(sourceUrl({})).toBeNull();
  });
});
