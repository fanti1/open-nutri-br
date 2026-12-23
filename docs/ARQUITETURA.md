# Arquitetura

> Parte da documentação do [OpenNutri BR](../README.md). Veja também: [Guia de uso](guia/README.md) · [Arquitetura](ARQUITETURA.md) · [Confiabilidade](CONFIABILIDADE.md) · [Privacidade](PRIVACIDADE.md) · [Desenvolvimento](DESENVOLVIMENTO.md)

```
mobile/     App Expo/React Native (Android, iOS, web) — o produto, 100% offline
backend/    Laravel: implementação de referência das fórmulas e gerador do catálogo do app
shared/     Vetores de teste das calculadoras (calculators-spec/) e auditoria científica de cada método (auditoria/)
docs/       Guias de uso, METODOS.md (auditoria pública), decisões (ADRs) e processo de versão
```

## App (`mobile/`)

```
app/                   Telas (expo-router): abas Início, Calculadoras, Pacientes, Agenda, Mais;
                       Sobre, Novidades, Licenças, Central de ajuda e Relatar um problema
src/
├── data/              SQLite local: migrações, repositórios, serviços (agenda, tarefas, backup,
│                      bloqueio) e as tabelas oficiais embarcadas — who/ (curvas da OMS) e taco.json
├── domain/            Motor de cálculo (espelho do backend), curvas da OMS, TACO, nutrição,
│                      formulários gerados do catálogo, perfil do cálculo e auto-preenchimento
├── features/          Componentes por funcionalidade (pacientes, calculadoras, planos, agenda…)
├── lib/, theme/, ui/  Utilitários, tema claro/escuro e design system
```

- **Local-first e reativo**: toda escrita avisa quais tabelas mudaram (`notifyChange`) e as telas inscritas (`useLiveQuery`) recarregam na hora.
- **Formulários sem código por calculadora**: os campos, opções e faixas vêm das regras de validação do catálogo (`schemaToFields`), as mesmas que o backend aplica.
- **Calculadora = fórmula + classificador**, funções puras ligadas por `makeCalculator` (no backend, `AbstractCalculator`), que também guarda a saída.
- **Tabelas carregadas sob demanda**: curvas da OMS e TACO só são lidas quando usadas.
- **Testes sem mocks do Expo**: os repositórios rodam sobre SQLite real (sql.js).

## Backend (`backend/`)
API em `/api/v1` (catálogo e cálculo públicos; pacientes, sessões e conta autenticados) e os comandos `catalog:export` (gera `mobile/src/data/catalog.json`) e `foods:import-taco`.

## Decisões de arquitetura (ADRs)

Cada decisão importante tem um registro (ADR) em [`docs/adr/`](adr/), com o contexto da época. Uma ADR antiga pode ter sido revista por outra mais nova.

| ADR | Sobre o quê |
|---|---|
| [0001 Hospitalar/UTI](adr/0001-fase-2-hospitalar-uti.md) | Triagem, gasto energético e suporte nutricional no hospital |
| [0002 Pediatria](adr/0002-fase-3-pediatria.md) | Curvas da OMS com dados e algoritmo oficiais |
| [0003 Dados locais e acesso aberto](adr/0003-dados-locais-e-acesso-aberto.md) | Fim da conta e do premium: tudo no aparelho |
| [0004 Hematologia e bioquímica](adr/0004-fase-4-hematologia-bioquimica.md) | Anemia, glicemia, lipídios e função renal |
| [0005 Extensões de consultório](adr/0005-fase-6-extensoes-consultorio.md) | Dobras cutâneas e outros métodos de consultório |
| [0006 App 100% offline](adr/0006-app-100-offline.md) | Sem servidor: curvas e TACO dentro do app |
| [0007 Calculadoras por público](adr/0007-publico-primeiro.md) | Criança, adulto ou idoso antes do método |
| [0008 Plano alimentar e segurança](adr/0008-plano-alimentar-e-seguranca.md) | TACO, PIN e backup com senha |
| [0009 Revisão de confiabilidade](adr/0009-revisao-de-confiabilidade.md) | Mesmo arredondamento no PHP e no app; cortes imunes a ponto flutuante |
| [0010 Auditoria científica](adr/0010-auditoria-cientifica.md) | Cada método confrontado com a fonte, em público |
| [0011 Refatoração de UI/UX](adr/0011-refatoracao-ui-ux.md) | Sistema de design e resultado enquanto se digita |
| [0012 Desempenho](adr/0012-desempenho.md) | React Compiler e consultas compartilhadas |
| [0013 Sobre, ajuda, relato de erros e repositório aberto](adr/0013-sobre-ajuda-e-repositorio-aberto.md) | Licença, ajuda sem internet e relato de problemas |
| [0014 Visual "Vivo"](adr/0014-visual-vivo.md) | Cor por área e contraste medido |
| [0015 Testes ponta a ponta](adr/0015-testes-ponta-a-ponta.md) | O app usado de verdade no navegador, a cada mudança |
| [0016 Revalidação das fontes](adr/0016-revalidacao-das-fontes.md) | Correções clínicas da segunda conferência |
| [0017 Revisão dos fluxos de uso](adr/0017-revisao-dos-fluxos-de-uso.md) | Problemas do dia a dia que os testes não cobriam |
| [0018 Versões e releases](adr/0018-versoes-e-releases.md) | Um comando fecha a versão; o APK é conferido antes de publicar |

O ícone do app tem fonte vetorial em `mobile/assets/icon.svg`: um "O" aberto (*Open*) com cabinho e folha (*Nutri*), nas cores da marca.
