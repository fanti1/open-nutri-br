<?php

namespace App\Domain\Calculators\Ambulatorio\Antropometria\IndiceConicidade;

use App\Domain\Calculators\Contracts\ClassifierInterface;
use App\Domain\Calculators\Support\Cutoff;

/**
 * Pontos de corte para risco cardiovascular elevado (Framingham) em adultos
 * brasileiros de 30 a 74 anos: 1,344 homens · 1,285 mulheres.
 * Reference: Silva YFR et al., Nutrition, 2025 (Pesquisa Nacional de Saúde 2013).
 */
final class IndiceConicidadeClassifier implements ClassifierInterface
{
    public function classify(array $result, array $inputs): string
    {
        $cutoff = $inputs['sex'] === 'male' ? 1.344 : 1.285;

        return Cutoff::reaches($result['conicity_index'], $cutoff) ? 'risco_cardiovascular_elevado' : 'sem_risco_cardiovascular_elevado';
    }
}
