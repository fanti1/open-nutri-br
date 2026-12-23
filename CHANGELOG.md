# Novidades

Todas as mudanças relevantes do OpenNutri BR ficam registradas aqui.

O formato segue o [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e as versões seguem o [Versionamento Semântico](https://semver.org/lang/pt-BR/): a versão sobe o terceiro número em correções, o segundo em novidades e o primeiro quando algo deixa de funcionar como antes (por exemplo, um backup antigo que não pode mais ser restaurado).

Mudança de fórmula, ponto de corte ou classificação aparece também na versão da própria calculadora (`formula_version`) e na auditoria do método.

<!--
Este arquivo alimenta a tela "Novidades" do app. Depois de editar:
  cd mobile && node scripts/build-changelog.mjs
Use só as seções Adicionado, Alterado, Corrigido, Removido e Segurança, e itens de uma linha.
-->

## [Não lançado]

### Segurança
- Bibliotecas do app atualizadas com as correções de segurança disponíveis.

## [1.1.0] - 2026-12-23

Todos os métodos conferidos de novo nas fontes, fluxos de uso revisados e o primeiro APK publicado no GitHub.

### Adicionado
- "Sobre" mostra o número do build e tem um atalho para ver se há versão nova.

### Alterado
- Fontes dos 55 métodos conferidas de novo: 37 conferidos na fonte, 18 com ressalvas e nenhum pendente.
- Índice de conicidade: cortes do estudo nacional de 2025 (1,344 em homens e 1,285 em mulheres), no lugar dos de uma amostra de Salvador.
- Holliday-Segar: só para crianças e adolescentes, como na diretriz; para adultos, use Ingestão de líquidos (25 a 30 mL/kg/dia na hidratação venosa de manutenção).
- PG-SGA SF: cada box explica se os pontos se somam ou se vale só o maior.
- Compromisso novo já vem com lembrete de 1 hora antes, e agendar para hoje propõe a próxima hora cheia.
- "Calcular com estas medidas" usa as medidas e a idade do atendimento aberto.
- Busca de pacientes sem diferenciar acentos, e lista em ordem alfabética do português.
- Guias de ajuda: como instalar e atualizar no Android, e como calcular a partir de um atendimento antigo.
- Tabela Nutricional: "Mostrar mais" para ver todos os alimentos de um grupo.

### Corrigido
- Classificação de Gómez: 90%, 75% e 60% exatos seguem o artigo original (1º, 2º e 3º grau); antes saíam um grau mais leves.
- % de perda de peso: grave só acima do corte de cada período; em mais de 6 meses, grave é mais de 20%.
- PG-SGA SF: o box 1 aceita até 5 pontos e o box 4 até 3, como no formulário oficial.
- Calculadora: trocar de paciente não mantém mais as medidas do paciente anterior.
- Calculadora: mudar o perfil depois de salvar permite salvar o novo resultado.
- Cores: "Desnutrido" (MNA-SF) em vermelho e "Baixa estatura para idade" em amarelo; antes apareciam como neutros.
- Atendimento: estatura digitada em metros é apontada, em vez de gravada como centímetros.
- Data digitada pela metade não é mais confirmada como o dia de hoje.
- Compromisso: trocar o paciente troca também o nome no título automático.
- Lembretes: o app avisa quando um lembrete não pôde ser agendado, e restaurar um backup não os duplica.
- Tarefas: mudar o prazo leva junto o lembrete de 1 hora ou 1 dia antes.
- Plano alimentar: o PDF sai com o que acabou de ser digitado, e "1.500" g é mil e quinhentos.
- Início e Agenda se atualizam com o passar das horas, sem reabrir o app.
- Dois toques rápidos não criam mais dois registros, e uma falha ao gravar é avisada.

### Segurança
- O bloqueio com PIN cobre também os painéis abertos, como a lista de pacientes.
- O PIN certo é aceito depois da espera, mesmo que se tenha tocado no teclado durante ela.
- Trocar o PIN mantém a escolha sobre a digital, e a tela Segurança também espera depois de erros seguidos.
- O backup automático do Android foi desligado: os dados saem do aparelho só quando você pede.
- PDFs e cópias de arquivos escolhidos não se acumulam no cache do aparelho.

## [1.0.0] - 2026-11-19

Primeira versão aberta, só como código-fonte (sem APK publicado).

### Adicionado
- 55 calculadoras clínicas em consultório, hospitalar e UTI, pediatria e exames laboratoriais, organizadas por público (criança, adulto, idoso) e com resultado enquanto se digita.
- Auditoria científica pública de cada método: fórmula, pontos de corte, fontes com grau de acesso, ressalvas e um exemplo resolvido que é também vetor de teste.
- Curvas de crescimento da OMS com escore-Z e classificação do SISVAN, calculadas no aparelho.
- Fichas de pacientes com atendimentos, gráfico de evolução, cálculos salvos com a versão da fórmula, arquivos e PDF da ficha.
- Plano alimentar e recordatório 24 h com os 597 alimentos da TACO (4ª edição), com totais, macronutrientes, meta de energia e PDF.
- Agenda e tarefas com lembretes por notificação local.
- Backup em arquivo, protegido por senha (AES-256-GCM), para Google Drive, e-mail ou WhatsApp.
- Bloqueio do app com PIN e digital ou rosto.
- Tela "Sobre" com versão, novidades, licenças de código aberto, créditos e link para o código-fonte.
- Central de ajuda que funciona sem internet, com busca nos guias e nas calculadoras.
- "Relatar um problema": monta o relato com as informações técnicas no aparelho e abre uma issue já preenchida no GitHub, ou envia por e-mail ou WhatsApp. Erros inesperados ficam registrados só no aparelho para ajudar no relato.
- Visual colorido e acolhedor: cada área com sua cor (consultório, hospital, pediatria, exames), cabeçalhos coloridos, fonte arredondada embarcada e barra de abas flutuante, nos temas claro e escuro, com contraste AA medido.
- Acessibilidade: resumo falado dos gráficos, opção de ver a evolução como tabela, respeito ao "reduzir movimento" do sistema e rótulos e papéis para leitores de tela em todos os botões.

### Segurança
- Nenhuma requisição de rede, conta, telemetria, anúncio ou analytics: os dados dos pacientes ficam só no aparelho.

[Não lançado]: https://github.com/fanti1/open-nutri-br/compare/v1.1.0...HEAD
[1.1.0]: https://github.com/fanti1/open-nutri-br/compare/af76ae23afbfba0d6ac3322a96d71f2015f1a6bf...v1.1.0
[1.0.0]: https://github.com/fanti1/open-nutri-br/tree/af76ae23afbfba0d6ac3322a96d71f2015f1a6bf
