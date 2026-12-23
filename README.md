<p align="center">
  <img src="mobile/assets/icon.png" width="112" alt="Ícone do OpenNutri BR">
</p>

<h1 align="center">OpenNutri BR</h1>

<p align="center">
  <strong>Ferramentas clínicas para nutricionistas, abertas a todos.</strong><br>
  55 calculadoras com a fonte de cada número, fichas de pacientes e plano alimentar com a TACO.<br>
  Funciona sem internet e sem conta: os dados ficam no aparelho do profissional.
</p>

<p align="center">
  <a href="https://github.com/fanti1/open-nutri-br/releases/latest"><img alt="Baixar para Android" src="https://img.shields.io/badge/Baixar%20para%20Android-APK-0A7363?style=for-the-badge&logo=android&logoColor=white"></a>
</p>

<p align="center">
  <a href="https://github.com/fanti1/open-nutri-br/releases/latest"><img alt="Última versão" src="https://img.shields.io/github/v/release/fanti1/open-nutri-br?label=vers%C3%A3o&color=0A7363"></a>
  <a href="https://github.com/fanti1/open-nutri-br/releases"><img alt="Data da última versão" src="https://img.shields.io/github/release-date/fanti1/open-nutri-br?label=publicada&color=0A7363"></a>
  <a href="https://github.com/fanti1/open-nutri-br/actions/workflows/ci.yml"><img alt="Testes" src="https://img.shields.io/github/actions/workflow/status/fanti1/open-nutri-br/ci.yml?branch=main&label=testes"></a>
  <a href="LICENSE"><img alt="Licença GPL-3.0" src="https://img.shields.io/badge/licen%C3%A7a-GPL--3.0-0A7363"></a>
</p>

<p align="center">
  <a href="#instalar">Instalar</a> ·
  <a href="#calculadoras">Calculadoras</a> ·
  <a href="docs/guia/README.md">Guia de uso</a> ·
  <a href="docs/CONFIABILIDADE.md">Confiabilidade</a> ·
  <a href="docs/PRIVACIDADE.md">Privacidade</a> ·
  <a href="CHANGELOG.md">Novidades</a> ·
  <a href="CONTRIBUTING.md">Contribuir</a>
</p>

<table>
  <tr>
    <td align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/escuro/01-inicio.png"><img src="docs/screenshots/claro/01-inicio.png" width="230" alt="Tela Início: atendimentos do dia, tarefas e calculadoras favoritas"></picture><br><sub>Início</sub></td>
    <td align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/escuro/02-calculadoras.png"><img src="docs/screenshots/claro/02-calculadoras.png" width="230" alt="Aba Calculadoras: escolha do público (criança, adulto, idoso) e favoritas"></picture><br><sub>Calculadoras por público</sub></td>
    <td align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/escuro/03-calculadora.png"><img src="docs/screenshots/claro/03-calculadora.png" width="230" alt="Calculadora de IMC com resultado 28,81 e classificação Sobrepeso"></picture><br><sub>Resultado enquanto se digita</sub></td>
  </tr>
  <tr>
    <td align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/escuro/04-ficha.png"><img src="docs/screenshots/claro/04-ficha.png" width="230" alt="Ficha de paciente fictícia com gráfico de evolução do peso"></picture><br><sub>Ficha e evolução</sub></td>
    <td align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/escuro/05-plano.png"><img src="docs/screenshots/claro/05-plano.png" width="230" alt="Plano alimentar com totais de energia e macronutrientes pela TACO"></picture><br><sub>Plano alimentar com a TACO</sub></td>
    <td align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/escuro/06-ajuda.png"><img src="docs/screenshots/claro/06-ajuda.png" width="230" alt="Central de ajuda com guias de uso"></picture><br><sub>Central de ajuda offline</sub></td>
  </tr>
</table>

<p align="center"><sub>Prints com dados fictícios. O tema escuro aparece se o seu GitHub estiver no escuro.</sub></p>

> **Aviso clínico.** As calculadoras apoiam a decisão do nutricionista; não substituem a avaliação e o julgamento clínico. Confira sempre os dados de entrada.

## O que o app faz

- **Calcula para o público certo.** Escolha criança, adulto ou idoso e veja só os métodos validados para ele. O resultado aparece enquanto você digita.
- **Mostra de onde vem cada número.** Fórmula, pontos de corte, fontes conferidas e um exemplo resolvido para refazer à mão.
- **Organiza os pacientes.** Atendimentos, gráfico de evolução, cálculos salvos, arquivos e PDF da ficha. As medidas da ficha preenchem as calculadoras.
- **Monta planos alimentares** e recordatórios de 24 h com os 597 alimentos da TACO, com totais, macronutrientes, meta de energia e PDF.
- **Cuida da agenda** e das tarefas, com lembretes do próprio aparelho.
- **Protege os dados.** Bloqueio com PIN e digital ou rosto, e backup em arquivo com senha, para guardar onde você quiser.
- **Ajuda sem internet.** Guias com busca dentro do app e um relato de problemas que você revisa antes de enviar.
- **É acessível.** Leitor de tela, fonte ampliada, contraste AA e nada que dependa só de cor. Veja a [declaração de acessibilidade](docs/guia/08-acessibilidade.md).

## Instalar

### Android (7.0 ou mais recente)

1. No celular, abra a **[última versão](https://github.com/fanti1/open-nutri-br/releases/latest)** e baixe o arquivo `OpenNutri-BR-<versão>.apk`.
2. Abra o arquivo. O Android pede para permitir a instalação de apps desta fonte: permita e confirme.
3. Siga os [Primeiros passos](docs/guia/01-primeiros-passos.md).

**Para atualizar**, faça um backup (**Mais → Backup e restauração**) e instale a versão nova por cima: os dados continuam. O app não acessa a internet, então não avisa sozinho. Veja em **Mais → Sobre o OpenNutri BR → Ver se há versão nova**, ou use **Watch → Custom → Releases** nesta página para o GitHub avisar você.

### iPhone, iPad e navegador

O app também roda no iOS e no navegador, mas por enquanto só [a partir do código](docs/DESENVOLVIMENTO.md).

<details>
<summary>Conferir se o APK é autêntico</summary>

Todo APK é compilado pelo [GitHub Actions](.github/workflows/release.yml) a partir do código da versão, sem passos manuais. As notas de cada versão trazem o SHA-256 do arquivo. Com o [GitHub CLI](https://cli.github.com), dá para confirmar a origem:

```
gh attestation verify OpenNutri-BR-<versão>.apk --repo fanti1/open-nutri-br
```

</details>

## Calculadoras

São 55 métodos. Alguns valem para mais de um público.

| Área | Métodos | Exemplos |
|---|:---:|---|
| **Consultório** | 20 | IMC, dobras cutâneas, risco pela cintura, gasto energético, macronutrientes |
| **Hospital e UTI** | 17 | NRS-2002, MUST, GLIM, mNUTRIC, Penn State, nutrição enteral e parenteral |
| **Pediatria** | 11 | Curvas da OMS com escore-Z e classificação do SISVAN, Gomez, Waterlow |
| **Exames** | 7 | Anemia, ferritina, glicemia, HOMA-IR, perfil lipídico, função renal |

| Público | Métodos |
|---|:---:|
| Criança e adolescente (0 a 19 anos) | 15 |
| Adulto (20 a 59 anos) | 41 |
| Idoso (60 anos ou mais) | 39 |

<details>
<summary><strong>Ver os 55 métodos</strong></summary>

Público validado: **C** criança e adolescente · **A** adulto · **I** idoso.

#### Consultório: antropometria

| Método | Público |
|---|---|
| IMC (cortes da OMS) | A |
| IMC do idoso (cortes de Lipschitz, adotados pelo SISVAN) | I |
| Peso ideal (Devine) · % de perda de peso (Blackburn) | A, I |
| Relação cintura-quadril · Relação cintura-estatura · Índice de conicidade | A, I |
| % de gordura (Deurenberg) · Durnin-Womersley (4 dobras) | A, I |
| Jackson-Pollock 3 e 7 dobras | A |

#### Consultório: metabolismo

| Método | Público |
|---|---|
| Schofield | C, A, I |
| Harris-Benedict revisado · Mifflin-St Jeor · Fórmula de bolso · Valor calórico total (TMB × PAL da FAO) | A, I |
| Distribuição de macronutrientes (AMDR) · Necessidades proteicas e hídrica (meta escolhida pelo profissional, com as recomendações da ESPEN como guia) | A, I |
| Cunningham (massa magra) | A |

#### Hospital e UTI

| Método | Público |
|---|---|
| Triagem e diagnóstico: NRS-2002 · MUST · ASG (Detsky) · PG-SGA SF · GLIM · CONUT · PNI · mNUTRIC | A, I |
| MNA-SF | I |
| Gasto energético em ventilação mecânica e queimados: Penn State (2003b/2010) · Swinamer · Toronto | A, I |
| Suporte nutricional: Curreri · Balanço nitrogenado · Nutrição parenteral (kcal não proteica : N) · Dieta enteral (taxa de infusão) | A, I |
| Holliday-Segar | C |

#### Pediatria

| Método | Público |
|---|---|
| Curvas da OMS com escore-Z e classificação do SISVAN: peso/idade, comprimento/idade, peso/comprimento, IMC/idade e perímetro cefálico (0–5 anos); IMC/idade e estatura/idade (5–19); peso/idade (5–10) | C |
| Gomez · Waterlow (medianas OMS 2006) · Necessidade energética FAO/OMS (1–17 anos) | C |

#### Exames laboratoriais

| Método | Público |
|---|---|
| Anemia (hemoglobina, OMS 2024, com trimestre da gestação e ajuste por altitude e tabagismo) · Ferritina (OMS 2020) | C, A, I |
| Diagnóstico glicêmico (SBD, revisão 2024, com TOTG de 1 h e de 2 h) · HOMA-IR (corte brasileiro BRAMS) · Perfil lipídico (LDL-c por Martin/Hopkins, como recomenda a SBC 2025; valores desejáveis da SBC 2025) | A, I |
| CKD-EPI 2021 (sem raça) · Cockcroft-Gault | A, I |

</details>

A fórmula, os cortes e as fontes de cada método estão no app, em "Sobre o método e referência", e em [docs/METODOS.md](docs/METODOS.md).

## Por que confiar nos resultados

Um erro numa calculadora clínica é um risco para o paciente, não só um bug.

- **Nada vem de memória.** Coeficientes, tabelas e cortes são conferidos na fonte. O que não pôde ser conferido fica de fora.
- **A auditoria é pública.** Dos 55 métodos, 37 foram conferidos na fonte e 18 têm ressalvas, sempre explicadas. Nenhum está pendente.
- **Cada fórmula existe duas vezes**, em PHP e em TypeScript, e as duas têm de dar o mesmo resultado nos mesmos casos, incluindo os da própria OMS nas curvas de crescimento.
- **O app é testado como você usa.** A cada mudança no código, mais de 1.000 testes rodam sozinhos. Eles digitam na tela o exemplo publicado de cada calculadora e percorrem fichas, planos, agenda, backup e bloqueio.
- **Qualquer pessoa pode contestar**, pelo formulário de [divergência científica](https://github.com/fanti1/open-nutri-br/issues/new?template=divergencia-cientifica.yml).

Detalhes em [docs/CONFIABILIDADE.md](docs/CONFIABILIDADE.md).

## Privacidade e LGPD

Os dados dos pacientes ficam **só no aparelho**. O app não tem servidor, anúncios nem rastreamento e não faz nenhuma requisição de rede. Os dados só saem quando o profissional decide: backup, PDF ou arquivo compartilhado.

O nutricionista é o controlador dos dados dos seus pacientes; quem desenvolve o app não recebe nem acessa esses dados. Papéis, base legal, direitos do titular e segurança: [docs/PRIVACIDADE.md](docs/PRIVACIDADE.md).

## Para quem desenvolve

```
git clone https://github.com/fanti1/open-nutri-br.git
cd open-nutri-br/mobile
npm install
npm run web        # ou: npm run android / npm run ios
```

| Pasta | O que tem |
|---|---|
| [`mobile/`](mobile) | O app: Expo, React Native, TypeScript e SQLite local |
| [`backend/`](backend) | Implementação de referência das fórmulas (PHP, Laravel) e gerador do catálogo do app. O app não depende dele para funcionar |
| [`shared/`](shared) | Casos de teste e auditoria científica de cada método, usados pelas duas implementações |
| [`docs/`](docs) | Guias, métodos, arquitetura, decisões e processo de versão |

Leia também: [Desenvolvimento](docs/DESENVOLVIMENTO.md) · [Arquitetura e decisões](docs/ARQUITETURA.md) · [Como lançar uma versão](docs/RELEASE.md)

## Participar

Relatos de problemas, sugestões, divergências científicas, melhorias nos guias e código são bem-vindos.

| Quero | Caminho |
|---|---|
| Tirar uma dúvida de uso | [Guia de uso](docs/guia/README.md) e [perguntas frequentes](docs/guia/09-perguntas-frequentes.md) |
| Relatar um problema ou sugerir algo | [Abrir uma issue](https://github.com/fanti1/open-nutri-br/issues/new/choose) |
| Relatar uma falha de segurança | [SECURITY.md](SECURITY.md), em particular |
| Contribuir com código ou texto | [CONTRIBUTING.md](CONTRIBUTING.md): por ser um app clínico, as regras para mexer em fórmulas são rígidas |

Ao participar, você concorda com o [Código de Conduta](CODE_OF_CONDUCT.md).

## Licença e como citar

Copyright © 2026 [@fanti1](https://github.com/fanti1) e [colaboradores](https://github.com/fanti1/open-nutri-br/graphs/contributors).

O código é distribuído sob a **[GPL-3.0-or-later](LICENSE)**: você pode usar, estudar, modificar e redistribuir, desde que versões modificadas continuem abertas sob a mesma licença. A documentação e os textos estão sob [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.pt-br).

Para citar num trabalho acadêmico, use o [CITATION.cff](CITATION.cff) (o GitHub mostra o botão "Cite this repository") ou a referência ABNT em **Mais → Sobre o OpenNutri BR → Como citar**.

## Créditos

- **Tabela Brasileira de Composição de Alimentos (TACO), 4ª edição**, NEPA/UNICAMP, 2011, convertida da [planilha oficial](https://nepa.unicamp.br/publicacoes/tabela-taco-excel/) sem alterar os valores ([como foi importada](docs/data/taco-import.md)).
- **Padrões de crescimento infantil da OMS (2006) e referência OMS 2007**, a partir das tabelas LMS oficiais dos pacotes anthro e anthroplus.
- As fontes de cada método estão no próprio app e em [docs/METODOS.md](docs/METODOS.md). As bibliotecas de código aberto usadas, com as licenças, estão em **Mais → Sobre → Licenças de código aberto**.
