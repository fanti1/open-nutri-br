<?php

namespace App\Domain\Calculators\Pediatria\ClassificacaoNutricional\Gomez;

use App\Domain\Calculators\Contracts\ClassifierInterface;
use App\Domain\Calculators\Support\Cutoff;

/**
 * > 90% sem desnutrição; 76–90% 1º grau; 61–75% 2º grau; até 60% 3º grau.
 * Gómez et al., 1956 (conferido no texto republicado pela OMS, Bull WHO, 2000).
 */
final class GomezClassifier implements ClassifierInterface
{
    public function classify(array $result, array $inputs): string
    {
        $percent = $result['percent_of_median'];

        return match (true) {
            Cutoff::exceeds($percent, 90) => 'sem_desnutricao',
            Cutoff::exceeds($percent, 75) => 'desnutricao_primeiro_grau',
            Cutoff::exceeds($percent, 60) => 'desnutricao_segundo_grau',
            default => 'desnutricao_terceiro_grau',
        };
    }
}
