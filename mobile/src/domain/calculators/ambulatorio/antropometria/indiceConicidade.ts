import { reaches } from '../../support/cutoff';
import { makeCalculator } from '../../support/makeCalculator';
import { round3 } from '../../support/round';

export interface IndiceConicidadeInputs {
  waist_cm: number;
  weight_kg: number;
  height_cm: number;
  sex: 'male' | 'female';
}

/** IC = cintura (m) / (0,109 × √(peso (kg) / estatura (m))). Valdez, 1991. */
export function indiceConicidadeFormula(inputs: IndiceConicidadeInputs): Record<string, number> {
  const waistM = inputs.waist_cm / 100;
  const heightM = inputs.height_cm / 100;

  return { conicity_index: round3(waistM / (0.109 * Math.sqrt(inputs.weight_kg / heightM))) };
}

/** Risco cardiovascular elevado em adultos brasileiros de 30 a 74 anos: ≥ 1,344 (homens) / ≥ 1,285 (mulheres). Silva et al., 2025. */
export function indiceConicidadeClassifier(result: Record<string, number>, inputs: IndiceConicidadeInputs): string {
  const cutoff = inputs.sex === 'male' ? 1.344 : 1.285;
  return reaches(result.conicity_index, cutoff) ? 'risco_cardiovascular_elevado' : 'sem_risco_cardiovascular_elevado';
}

export const indiceConicidadeCalculator = makeCalculator<IndiceConicidadeInputs>({
  slug: 'indice-conicidade',
  module: 'ambulatorio',
  category: 'antropometria',
  version: 'v2',
  reference: {
    method: 'Índice de conicidade (adiposidade abdominal)',
    citation: 'Valdez R, J Clin Epidemiol, 1991; pontos de corte: Silva YFR et al., Nutrition, 2025.',
  },
  lifeStages: ['adulto', 'idoso'],
  formula: indiceConicidadeFormula,
  classifier: indiceConicidadeClassifier,
});
