<?php

namespace App\Domain\Calculators\Ambulatorio\Antropometria\PerdaDePeso;

use App\Domain\Calculators\Contracts\ClassifierInterface;
use App\Domain\Calculators\Support\Cutoff;

/**
 * Cortes por janela de tempo (Blackburn et al., JPEN, 1977, conferidos em
 * reprodução aberta): perda significativa a partir do primeiro valor e grave só
 * ACIMA do segundo. 1 semana 1–2% / > 2%; 1 mês 5% / > 5%; 3 meses 7,5% / > 7,5%;
 * 6 meses 10% / > 10%; além de 6 meses 10–20% / > 20%. Um período entre duas
 * janelas usa a janela seguinte (ex.: 10 dias usa a de 1 mês).
 */
final class PerdaDePesoClassifier implements ClassifierInterface
{
    private const THRESHOLDS = [
        ['max_days' => 7, 'significant' => 1.0, 'severe' => 2.0],
        ['max_days' => 30, 'significant' => 5.0, 'severe' => 5.0],
        ['max_days' => 90, 'significant' => 7.5, 'severe' => 7.5],
        ['max_days' => 180, 'significant' => 10.0, 'severe' => 10.0],
        ['max_days' => INF, 'significant' => 10.0, 'severe' => 20.0],
    ];

    public function classify(array $result, array $inputs): string
    {
        $percentage = $result['percentage'];
        $periodDays = (float) $inputs['period_days'];

        $bucket = collect(self::THRESHOLDS)->first(fn (array $row) => $periodDays <= $row['max_days']);

        return match (true) {
            Cutoff::exceeds($percentage, $bucket['severe']) => 'perda_severa',
            Cutoff::reaches($percentage, $bucket['significant']) => 'perda_significativa',
            default => 'sem_perda_significativa',
        };
    }
}
