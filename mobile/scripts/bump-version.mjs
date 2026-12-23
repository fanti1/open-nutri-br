// Fecha uma versão: atualiza todos os arquivos que a declaram, de uma vez.
// Uso (em mobile/): npm run release:prepare -- 1.2.0 [AAAA-MM-DD]
//
//   app.json          version, android.versionCode e ios.buildNumber
//   package.json      version (e package-lock.json)
//   CHANGELOG.md      "Não lançado" vira a nova versão, com data e link de comparação
//   CITATION.cff      version e date-released
//   changelog.json    tela "Novidades" do app
//
// Nada é gravado se algum arquivo não estiver como o esperado. Passo a passo em docs/RELEASE.md.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseChangelog } from './lib/changelog.ts';
import { closeChangelog, replaceOnce, versionCode } from './lib/version.ts';

const localToday = () => new Date().toLocaleDateString('sv-SE'); // AAAA-MM-DD no fuso da máquina
const [version, date = localToday()] = process.argv.slice(2);
const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const read = (file) => readFileSync(join(root, file), 'utf8').replace(/\r\n/g, '\n');

try {
  if (!version) throw new Error('Uso: npm run release:prepare -- <maior.menor.correção> [AAAA-MM-DD]');
  const code = versionCode(version);
  const current = JSON.parse(read('mobile/app.json')).expo.version;
  if (code <= versionCode(current)) throw new Error(`A nova versão (${version}) precisa ser maior que a atual (${current}).`);

  const changelog = closeChangelog(read('CHANGELOG.md'), version, date);
  let app = replaceOnce(read('mobile/app.json'), /("version": ")[^"]+/, `$1${version}`, 'app.json, version');
  app = replaceOnce(app, /("versionCode": )\d+/, `$1${code}`, 'app.json, versionCode');
  app = replaceOnce(app, /("buildNumber": ")[^"]+/, `$1${code}`, 'app.json, buildNumber');
  let citation = replaceOnce(read('CITATION.cff'), /^version: .+$/m, `version: ${version}`, 'CITATION.cff, version');
  citation = replaceOnce(citation, /^date-released: .+$/m, `date-released: ${date}`, 'CITATION.cff, date-released');
  const lock = JSON.parse(read('mobile/package-lock.json'));
  lock.version = lock.packages[''].version = version;

  const files = {
    'mobile/app.json': app,
    'mobile/package.json': replaceOnce(read('mobile/package.json'), /^( {2}"version": ")[^"]+/m, `$1${version}`, 'package.json, version'),
    'mobile/package-lock.json': `${JSON.stringify(lock, null, 2)}\n`,
    'CHANGELOG.md': changelog,
    'CITATION.cff': citation,
    'mobile/src/data/changelog.json': `${JSON.stringify(parseChangelog(changelog), null, 2)}\n`,
  };
  for (const [file, content] of Object.entries(files)) writeFileSync(join(root, file), content);
  console.log(`${current} → ${version} (build ${code}), ${date}:\n${Object.keys(files).map((file) => `  ${file}`).join('\n')}`);
  console.log('\nConfira com git diff e siga docs/RELEASE.md.');
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
