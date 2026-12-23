import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

const root = join(__dirname, '../../../..');
const SKIP = ['node_modules', 'vendor', 'android', 'ios', 'dist', 'dist-e2e', 'report', 'test-results', '.git', '.expo'];

function markdownFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    if (SKIP.includes(name)) return [];
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return markdownFiles(path);
    return name.endsWith('.md') ? [path] : [];
  });
}

/** Mesmo endereço que o GitHub dá a um título. */
const slug = (heading: string) =>
  heading
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}_\- ]/gu, '')
    .trim()
    .replace(/ /g, '-');

function anchors(path: string): string[] {
  const text = readFileSync(path, 'utf8');
  return [...[...text.matchAll(/^#+ (.+?)\s*$/gm)].map((match) => slug(match[1])), ...[...text.matchAll(/<a (?:id|name)="([^"]+)"/g)].map((match) => match[1])];
}

const files = markdownFiles(root);

describe('documentação', () => {
  it('nenhum link interno quebrado (arquivos, imagens e seções)', () => {
    const broken = files.flatMap((file) => {
      const text = readFileSync(file, 'utf8').replace(/^```[\s\S]*?^```/gm, '').replace(/<!--[\s\S]*?-->/g, '');
      const links = [...text.matchAll(/\]\(([^)\s]+)\)|(?:href|src|srcset)="([^"]+)"/g)].map((match) => match[1] ?? match[2]);
      return links
        .filter((link) => !/^[a-z]+:/i.test(link))
        .filter((link) => {
          const [path, anchor] = link.split('#').map(decodeURIComponent);
          const target = path ? join(dirname(file), path) : file;
          if (!existsSync(target)) return true;
          return !!anchor && target.endsWith('.md') && !anchors(target).includes(anchor);
        })
        .map((link) => `${relative(root, file)}: ${link}`);
    });
    expect(files.length).toBeGreaterThan(30);
    expect(broken).toEqual([]);
  });

  it('nenhum texto provisório', () => {
    const drafts = files.filter((file) => /\bTODO:|\bTBD\b|[Ll]orem ipsum|definir antes de/.test(readFileSync(file, 'utf8')));
    expect(drafts.map((file) => relative(root, file))).toEqual([]);
  });

  it('o README diz os números do catálogo', () => {
    const catalog = JSON.parse(readFileSync(join(root, 'mobile/src/data/catalog.json'), 'utf8')) as { module: string; life_stages: string[] }[];
    const readme = readFileSync(join(root, 'README.md'), 'utf8');
    const count = (test: (entry: (typeof catalog)[number]) => boolean) => catalog.filter(test).length;
    const row = (label: string) => Number(new RegExp(`^\\| (?:\\*\\*)?${label}[^|]*\\| (\\d+) \\|`, 'm').exec(readme)?.[1]);

    expect(readme).toContain(`São ${catalog.length} métodos`);
    for (const [label, module] of [['Consultório', 'ambulatorio'], ['Hospital e UTI', 'hospitalar'], ['Pediatria', 'pediatria'], ['Exames', 'bioquimica']]) {
      expect([label, row(label)]).toEqual([label, count((entry) => entry.module === module)]);
    }
    for (const [label, stage] of [['Criança', 'crianca'], ['Adulto', 'adulto'], ['Idoso', 'idoso']]) {
      expect([label, row(label)]).toEqual([label, count((entry) => entry.life_stages.includes(stage))]);
    }
  });
});
