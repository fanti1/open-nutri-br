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

### Alterado
- Fontes dos 55 métodos conferidas de novo: 37 conferidos na fonte, 18 com ressalvas e nenhum pendente.
- Índice de conicidade: cortes do estudo nacional de 2025 (1,344 em homens e 1,285 em mulheres), no lugar dos de uma amostra de Salvador.
- Holliday-Segar: só para crianças e adolescentes, como na diretriz; para adultos, use Ingestão de líquidos (25 a 30 mL/kg/dia na hidratação venosa de manutenção).
- PG-SGA SF: cada box explica se os pontos se somam ou se vale só o maior.

### Corrigido
- Classificação de Gómez: 90%, 75% e 60% exatos seguem o artigo original (1º, 2º e 3º grau); antes saíam um grau mais leves.
- % de perda de peso: grave só acima do corte de cada período; em mais de 6 meses, grave é mais de 20%.
- PG-SGA SF: o box 1 aceita até 5 pontos e o box 4 até 3, como no formulário oficial.

## [1.0.0] - 2026-11-19

Primeira versão aberta.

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
