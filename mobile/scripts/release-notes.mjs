// Gera as notas de uma GitHub Release a partir do CHANGELOG.md.
// Uso: node scripts/release-notes.mjs 1.1.0 [arquivo-do-apk]
// Imprime em Markdown: as novidades da versão, como instalar, como conferir o APK (se informado) e o link de comparação.
// Falha se a versão não estiver no CHANGELOG ou não bater com o app.json (evita lançar a versão errada).
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compareUrl, releaseSection, versionCode } from './lib/version.ts';

const REPO = 'fanti1/open-nutri-br';
const [version, apk] = process.argv.slice(2);
const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const { expo } = JSON.parse(readFileSync(join(root, 'mobile/app.json'), 'utf8'));
const changelog = readFileSync(join(root, 'CHANGELOG.md'), 'utf8');
const section = version && releaseSection(changelog, version);

if (!version) fail('Uso: node scripts/release-notes.mjs <maior.menor.correção> [arquivo-do-apk]');
if (expo.version !== version) fail(`A versão pedida é ${version}, mas o mobile/app.json está em ${expo.version}.`);
if (!section) fail(`Não achei "## [${version}]" com conteúdo no CHANGELOG.md.`);

function fail(message) {
  console.error(message);
  process.exit(1);
}

const file = (path) => `https://github.com/${REPO}/blob/v${version}/${path}`;
const notes = [
  section,
  '',
  '## Como instalar',
  '',
  '**Android**: baixe o arquivo `.apk` abaixo, abra no celular e confirme a instalação (o Android pede para permitir apps desta fonte). Se já tiver uma versão baixada desta página, a nova instala por cima e mantém seus dados.',
  '',
  `**Navegador e iOS**: por enquanto, a partir do código. Veja [docs/DESENVOLVIMENTO.md](${file('docs/DESENVOLVIMENTO.md')}).`,
  '',
  `Faça um backup (**Mais → Backup**) antes de atualizar. Primeira vez? Comece pelos [Primeiros passos](${file('docs/guia/01-primeiros-passos.md')}).`,
];

if (apk) {
  const sha = createHash('sha256').update(readFileSync(apk)).digest('hex');
  const certFile = join(root, 'mobile/release-cert.sha256');
  notes.push(
    '',
    '<details><summary>Conferir o arquivo (opcional)</summary>',
    '',
    `- **Versão**: ${version} (build ${versionCode(version)})`,
    `- **SHA-256 do arquivo**: \`${sha}\``,
    ...(existsSync(certFile) ? [`- **SHA-256 do certificado de assinatura**: \`${readFileSync(certFile, 'utf8').trim()}\``] : []),
    `- **Origem** (compilado pelo GitHub a partir do código desta tag): \`gh attestation verify ${basename(apk)} --repo ${REPO}\``,
    '',
    '</details>',
  );
}

const compare = compareUrl(changelog, version);
if (compare) notes.push('', `**Todas as mudanças no código**: ${compare}`);

console.log(notes.join('\n'));
