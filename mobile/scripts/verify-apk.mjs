// Confere o APK pronto, antes de publicar: é a versão certa, com a chave certa e a privacidade prometida?
// Uso: node scripts/verify-apk.mjs <arquivo.apk> [--release]
// Com --release, exige a assinatura cujo certificado está em release-cert.sha256: um APK assinado com outra
// chave não instala por cima do anterior, e isso não tem conserto depois de publicado.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [apk, mode] = process.argv.slice(2);
const mobile = join(dirname(fileURLToPath(import.meta.url)), '..');
const { expo } = JSON.parse(readFileSync(join(mobile, 'app.json'), 'utf8'));

const buildTools = join(process.env.ANDROID_HOME ?? '', 'build-tools');
const latest = readdirSync(buildTools).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).at(-1);
const tool = (name, ...args) => execFileSync(join(buildTools, latest, name), args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

const badging = tool('aapt2', 'dump', 'badging', apk);
const manifest = tool('aapt2', 'dump', 'xmltree', '--file', 'AndroidManifest.xml', apk);
const signature = tool('apksigner', 'verify', '--print-certs', apk);

const attribute = (name) => new RegExp(`^package:.*\\b${name}='([^']*)'`, 'm').exec(badging)?.[1];
const certificate = /certificate SHA-256 digest: ([0-9a-f]{64})/.exec(signature)?.[1];
const certFile = join(mobile, 'release-cert.sha256');
const expectedCertificate = existsSync(certFile) ? readFileSync(certFile, 'utf8').trim() : '(falta mobile/release-cert.sha256)';

const checks = [
  ['identificador', attribute('name'), expo.android.package],
  ['versão', attribute('versionName'), expo.version],
  ['versionCode', attribute('versionCode'), String(expo.android.versionCode)],
  ['backup automático do Android', /:allowBackup\([^)]*\)=(\w+)/.exec(manifest)?.[1], 'false'],
  ['depurável', badging.includes('application-debuggable') ? 'sim' : 'não', 'não'],
  ...(mode === '--release' ? [['certificado', certificate, expectedCertificate]] : []),
];

let failed = false;
for (const [label, actual, expected] of checks) {
  const ok = actual === expected;
  failed ||= !ok;
  console.log(`${ok ? 'ok   ' : 'ERRO '} ${label}: ${actual}${ok ? '' : ` (esperado: ${expected})`}`);
}
if (mode !== '--release') console.log(`info  certificado (não conferido): ${certificate}`);
if (failed) {
  console.error('::error::O APK não confere com o projeto. Nada foi publicado.');
  process.exit(1);
}
