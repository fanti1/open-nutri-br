# ADR 0016 — Revalidação das fontes (dezembro de 2026)

## Status
Implementado. Continua a ADR 0010.

## Contexto
Três meses depois da auditoria, cinco métodos seguiam com conferência pendente. O pedido
foi conferir de novo todas as fontes, procurar evidência mais nova e corrigir o que fosse
preciso. A regra é a mesma: nada de memória, só com a fonte aberta.

## O que foi corrigido
| Método | Fonte lida | Mudança (v2) |
|---|---|---|
| Gómez | Artigo original de 1956, republicado pela OMS (Bull WHO, 2000): 76–90%, 61–75%, nunca mais que 60% | 90%, 75% e 60% exatos passam a ser 1º, 2º e 3º grau; antes saíam um grau mais leves |
| % de perda de peso | Duas reproduções concordantes de Blackburn (1977) | Grave só acima do corte; acima de 6 meses, grave é mais de 20% (antes, 10%) |
| PG-SGA SF | Formulário oficial 3.22.15 (Pt-Global) | Box 1 aceita até 5 pontos (antes 4) e box 4 até 3 (antes 4) |

Cálculos já salvos não mudam: guardam a versão da fórmula com que foram feitos.

## O que subiu de situação sem mudar o cálculo
- **Conferidos na fonte**: Durnin-Womersley (Tabela 5 do original), HOMA-IR (Matthews, 1985),
  distribuição de macronutrientes (AMDR e fatores de Atwater em documentos oficiais) e perímetro
  cefálico (macrocefalia pela Sociedade Brasileira de Pediatria).
- **De pendentes para conferidos com ressalvas**: Waterlow e PNI, por reproduções concordantes.
- As equações de Jackson-Pollock dos homens foram lidas no original; as das mulheres, não.

Resultado: 37 conferidos na fonte, 18 com ressalvas, nenhum pendente e nenhuma divergência em aberto.

## Evidência nova avaliada
- **GLIM, atualização de 5 anos (2025)**: cortes mantidos. Nada muda no cálculo.
- **HOMA-IR (Schrank, 2024)**: referência brasileira de 0,39 a 2,86, compatível com 2,71.
- **Índice de conicidade (Silva, 2025)**: propõe 1,344 / 1,285, contra os 1,25 / 1,18 do app. O artigo
  recebeu comentário e réplica na mesma revista. Os cortes foram mantidos e o estudo, citado na auditoria.
- **Diretrizes vigentes**: NICE NG246 (atualizada em janeiro de 2026, com a recomendação da
  cintura-estatura renumerada para 1.9.14), SBD, SBC 2025, OMS 2024 e ESPEN, sem corte novo.

## Limites
- Os originais de Waterlow, Blackburn, Buzby, Curreri, Devine, NRS-2002 e Jackson-Pollock (mulheres)
  continuam sem leitura direta. Esses métodos ficam com ressalvas até alguém conferi-los no original.
- **Holliday-Segar em adultos** é extensão de uso: a NICE recomenda a regra para crianças e
  25–30 mL/kg/dia para adultos. O app mantém o público e mostra a ressalva; restringir às crianças é uma
  decisão em aberto.
- A auditoria não substitui a revisão por um nutricionista responsável.
