# ADR 0017 — Revisão dos fluxos de uso (dezembro de 2026)

## Status
Implementado.

## Contexto
Os testes ponta a ponta (ADR 0015) cobriam o caminho feliz de cada tela e passavam.
Uma releitura do código dos fluxos, tela a tela, encontrou situações comuns do dia a
dia que nenhum teste exercitava. Cada suspeita visível no navegador foi escrita como teste
e vista falhando (ou reproduzida à parte) antes da correção.

## Problemas corrigidos

### Dado do paciente ou do resultado errado
- **Trocar paciente** na calculadora mantinha as medidas do anterior quando o novo não as
  tinha. O formulário agora é esvaziado a cada troca.
- **"Calcular com estas medidas"**, num atendimento antigo, usava as últimas medidas da
  ficha. Agora usa as medidas (e a idade) daquele dia; o que não foi medido nele vem de
  atendimentos anteriores, nunca de posteriores.
- Mudar o perfil depois de salvar deixava o botão em "Salvo" com outro resultado na tela.
- Data digitada pela metade confirmava o dia de hoje (inclusive como nascimento).
- Estatura em metros (1,75) era gravada como centímetros no atendimento.
- O compromisso mantinha o nome do paciente antigo no título automático.
- O PDF do plano saía sem o que tinha acabado de ser digitado.
- "Desnutrido" (MNA-SF) e "Baixa estatura para idade" apareciam em azul neutro, e o risco do
  índice de conicidade em amarelo (este, introduzido na ADR 0016). Um teste varre todos os
  códigos dos classificadores.

### Segurança e privacidade
- Um painel aberto (ex.: lista de pacientes) ficava **por cima da tela de bloqueio**: o
  Modal é uma janela própria. Os painéis se escondem com o app trancado.
- Tocar nos números durante a espera por PIN errado deixava dígitos presos: depois, o PIN
  certo não era aceito até apagar.
- Trocar o PIN religava a digital desativada, e a tela Segurança não tinha a espera por
  tentativas erradas. As duas telas usam a mesma conferência (`usePinCheck`).
- O **backup automático do Android** estava ligado (padrão do sistema) e podia copiar o
  banco para a conta Google, ao contrário do que a política de privacidade diz.
  `allowBackup: false` no `app.json`; vale a partir do próximo APK.
- PDFs de fichas e cópias de arquivos escolhidos ficavam no cache do aparelho.

### Lembretes
- Um lembrete que não pôde ser agendado (sem permissão ou horário já passado) parecia
  ativo. O app agora avisa ao salvar.
- Compromisso novo vinha "Sem lembrete", embora o padrão previsto fosse 1 hora antes.
- Editar o prazo de uma tarefa não movia o lembrete "1 h antes"; "Escolher horário" sem
  horário salvava sem lembrete.
- Restaurar um backup no mesmo aparelho duplicava os lembretes já agendados.

### Uso
- Busca e ordem de pacientes ignoram acentos ("joao" acha "João"; "Ágata" vem antes de "Bruno").
- Início e Agenda acompanham o relógio com o app aberto; agendar para hoje não propõe mais 9h.
- Dois toques rápidos não criam dois registros, e uma falha ao gravar é avisada: botões,
  linhas e cartões passam por `usePressAction`.
- Menores: "1.500" g é mil e quinhentos; todas as horas do dia no seletor; "Mostrar mais" na
  TACO; tocar de novo na mesma área do Início; idade de recém-nascido em dias; aviso
  quando um registro não existe mais.

## Limites
O navegador não alcança notificações, digital, `allowBackup`, o cache nativo e o botão
voltar do Android. Essas correções foram conferidas no código e nos tipos, não num
aparelho: precisam de um teste no próximo APK.
