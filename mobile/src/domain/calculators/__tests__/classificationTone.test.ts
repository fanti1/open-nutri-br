import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { classificationTone } from '../../catalog';

const CALCULATORS = join(__dirname, '..');

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === '__tests__' ? [] : sources(path);
    return [readFileSync(path, 'utf8')];
  });
}

/** Tudo que um classificador pode devolver: códigos em minúsculas depois de `return`, `?`, `:` ou `=>`. */
const CODES = [...new Set(sources(CALCULATORS).flatMap((code) => [...code.matchAll(/(?:return|\?|:|=>)\s*'([a-z][a-z0-9]*(?:_[a-z0-9]+)*)'/g)].map((m) => m[1])))];

/** Classificações que são só descrição, sem juízo clínico: azul é a cor certa. */
const NEUTRAL = ['balanco_neutro', 'equacao_2003b', 'equacao_2010_idoso_com_obesidade', 'sedentario_ou_atividade_leve', 'ativo_ou_moderadamente_ativo', 'vigorosamente_ativo'];

/** Palavras que indicam um achado clínico: nunca podem sair em azul (neutro) nem em verde. */
const FINDING = /^(?!sem_)(?!.*(normal|adequad|baixo_risco|risco_baixo)).*(desnutri|anemia_|risco|obesidade|sobrepeso|magreza|baix[ao]_|perda_|deficiencia|resistencia|alterado|elevado|diabetes|cefalia)/;

describe('cor da classificação', () => {
  it('nenhum achado clínico aparece como neutro ou adequado', () => {
    const findings = CODES.filter((code) => FINDING.test(code) && !NEUTRAL.includes(code));
    expect(findings.length).toBeGreaterThan(30);
    expect(findings.filter((code) => ['info', 'success'].includes(classificationTone(code)))).toEqual([]);
  });

  it('as classificações neutras continuam neutras', () => {
    for (const code of NEUTRAL) expect(classificationTone(code)).toBe('info');
  });
});
