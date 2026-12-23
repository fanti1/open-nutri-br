import type { Page } from '@playwright/test';
import { button, expect, onboard, openTab, pickDate, test, toast, withDemoData } from '../fixtures';

/**
 * Regressões encontradas relendo os fluxos de uso: cada teste repete uma
 * situação comum do dia a dia que os testes de caminho feliz não exercitavam.
 */

async function typePin(page: Page, pin: string): Promise<void> {
  for (const digit of pin) await page.getByRole('button', { name: digit, exact: true }).click();
}

async function enableLock(page: Page, pin: string): Promise<void> {
  await page.goto('/seguranca');
  await button(page, 'Ativar bloqueio com PIN').click();
  await typePin(page, pin);
  await button(page, 'Continuar').click();
  await typePin(page, pin);
  await expect(toast(page, 'Bloqueio ativado')).toBeVisible();
}

/** O app vai para o segundo plano e volta `seconds` depois (relógio simulado). */
async function leaveAndComeBack(page: Page, seconds: number): Promise<void> {
  const setVisibility = (state: 'hidden' | 'visible') =>
    page.evaluate((value) => {
      Object.defineProperty(document, 'visibilityState', { value, configurable: true });
      Object.defineProperty(document, 'hidden', { value: value === 'hidden', configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    }, state);
  await setVisibility('hidden');
  await page.clock.fastForward(seconds * 1000);
  await setVisibility('visible');
}

async function createPatient(page: Page, name: string, birth: string, sex: 'Feminino' | 'Masculino'): Promise<void> {
  await page.goto('/paciente/novo');
  await page.getByLabel('Nome completo *').fill(name);
  await pickDate(page, 'Data de nascimento', birth);
  await page.getByRole('radio', { name: sex, exact: true }).click();
  await button(page, 'Criar ficha').click();
  await expect(toast(page, 'Ficha criada')).toBeVisible();
}

test.describe('Calculadora: dados sempre do paciente e do resultado certos', () => {
  test('trocar de paciente não leva as medidas do anterior', async ({ page }) => {
    await withDemoData(page);
    await page.goto('/calculadora/imc');
    await button(page, 'Calcular para um paciente cadastrado').click();
    await page.getByRole('button', { name: /^Beatriz Lima/ }).click();
    await expect(page.getByLabel('Peso (kg) *', { exact: true })).toHaveValue('77,5');

    // Rafael não tem nenhuma medida registrada.
    await button(page, 'Trocar paciente').click();
    await page.getByRole('button', { name: /^Rafael Costa/ }).click();
    await expect(page.getByText('Adulto · Masculino · 42 anos')).toBeVisible();
    await expect(page.getByLabel('Peso (kg) *', { exact: true })).toHaveValue('');
    await expect(page.getByLabel('Altura (m) *', { exact: true })).toHaveValue('');
    await expect(button(page, 'Salvar na ficha do paciente')).toHaveCount(0);
  });

  test('mudar o perfil depois de salvar é outro resultado, que pode ser salvo', async ({ page }) => {
    await onboard(page);
    await page.goto('/calculadora/mifflin-st-jeor?faixa=adulto');
    await page.getByRole('tab', { name: 'Feminino', exact: true }).click();
    await page.getByLabel(/^Peso/).fill('70');
    await page.getByLabel(/^(Altura|Estatura)/).fill('170');
    await page.getByLabel(/^Idade/).fill('30');
    await button(page, 'Salvar no histórico').click();
    await expect(button(page, 'Cálculo salvo')).toBeDisabled();

    await button(page, 'Alterar').click();
    await page.getByRole('tab', { name: 'Masculino', exact: true }).click();
    await button(page, 'Salvar perfil').click();
    await expect(button(page, 'Salvar no histórico')).toBeEnabled();
  });

  test('"Calcular com estas medidas" usa as medidas daquele atendimento, não as últimas', async ({ page }) => {
    await withDemoData(page);
    await page.goto('/pacientes');
    await page.getByRole('button', { name: /^Beatriz Lima/ }).click();
    await page.getByRole('tab', { name: /^Atendimentos/ }).click();
    await page.getByRole('button', { name: /^Consulta em 08\/07\/2026/ }).click();
    await button(page, 'Calcular com estas medidas').click();
    await page.getByPlaceholder('Buscar método (ex.: IMC, GLIM, OMS)').filter({ visible: true }).fill('imc');
    await page.getByRole('button', { name: 'IMC', exact: true }).filter({ visible: true }).click();
    await expect(page.getByLabel('Peso (kg) *', { exact: true })).toHaveValue('82,4');
  });
});

test.describe('Fichas', () => {
  test('a busca ignora acentos e maiúsculas, inclusive nas letras acentuadas', async ({ page }) => {
    await onboard(page);
    await createPatient(page, 'Érica João Ávila', '10/03/1988', 'Feminino');
    await page.goto('/pacientes');
    for (const term of ['erica', 'érica', 'JOAO', 'avila', 'erica avila']) {
      await page.getByPlaceholder('Buscar pelo nome').fill(term);
      await expect(page.getByRole('button', { name: /^Érica João Ávila/ })).toBeVisible();
      await expect(page.getByText('1 ficha', { exact: true })).toBeVisible();
    }
  });

  test('a lista segue a ordem alfabética do português (Á junto do A)', async ({ page }) => {
    await onboard(page);
    await createPatient(page, 'Bruno Reis', '10/03/1988', 'Masculino');
    await createPatient(page, 'Ágata Reis', '10/03/1988', 'Feminino');
    await page.goto('/pacientes');
    await expect(page.getByRole('button', { name: /Reis, / }).first()).toHaveAccessibleName(/^Ágata/);
  });

  test('data digitada pela metade não vira a data de hoje', async ({ page }) => {
    await onboard(page);
    await page.goto('/paciente/novo');
    await page.getByRole('button', { name: /^Data de nascimento, / }).click();
    await page.getByLabel('Digitar a data', { exact: true }).fill('250319');
    await expect(button(page, 'Confirmar')).toBeDisabled();
    await page.getByLabel('Digitar a data', { exact: true }).fill('25031990');
    await button(page, 'Confirmar').click();
    await expect(page.getByRole('button', { name: 'Data de nascimento, 25/03/1990' })).toBeVisible();
  });

  test('estatura digitada em metros é apontada, não gravada como centímetros', async ({ page }) => {
    await withDemoData(page);
    await page.goto('/pacientes');
    await page.getByRole('button', { name: /^Rafael Costa/ }).click();
    await button(page, 'Atendimento').click();
    await page.getByLabel('Estatura/comprimento').fill('1,75');
    await expect(page.getByText('Entre 30 e 250 cm.')).toBeVisible();
    await expect(button(page, 'Salvar atendimento')).toBeDisabled();
    await page.getByLabel('Estatura/comprimento').fill('175');
    await expect(button(page, 'Salvar atendimento')).toBeEnabled();
  });
});

test.describe('Segurança', () => {
  test('o bloqueio também cobre um painel aberto (lista de pacientes)', async ({ page }) => {
    await page.clock.install();
    await withDemoData(page);
    await enableLock(page, '2580');
    await button(page, 'Voltar').click();
    await page.goto('/calculadora/imc');
    await typePin(page, '2580');
    await button(page, 'Calcular para um paciente cadastrado').click();
    await expect(page.getByText('Beatriz Lima')).toBeVisible();

    await leaveAndComeBack(page, 120);
    await expect(page.getByText('OpenNutri BR bloqueado')).toBeVisible();
    await expect(page.getByText('Beatriz Lima')).toHaveCount(0);
    await typePin(page, '2580');
    await expect(page.getByText('Beatriz Lima')).toBeVisible();
  });

  test('tocar no teclado durante a espera não atrapalha o PIN certo depois', async ({ page }) => {
    await page.clock.install();
    await onboard(page);
    await enableLock(page, '2580');
    await page.goto('/');
    for (let attempt = 0; attempt < 5; attempt++) {
      await typePin(page, '1111');
      // Conferido e zerado: só então começa a próxima tentativa.
      await expect(page.getByLabel('0 de 4 dígitos')).toBeVisible();
    }
    await expect(page.getByText(/tente de novo em/i)).toBeVisible();
    // O teclado está desativado, mas a pessoa toca assim mesmo.
    for (const digit of '258036') await page.getByTestId(`pin-${digit}`).click({ force: true });
    await page.clock.fastForward(31_000);
    await page.clock.runFor(2_000);
    await expect(page.getByText(/tente de novo em/i)).toHaveCount(0);
    await typePin(page, '2580');
    await expect(page.getByText(/, Ana!/)).toBeVisible();
  });
});

test.describe('Agenda e tarefas', () => {
  test('trocar o paciente troca o nome no título automático', async ({ page }) => {
    await withDemoData(page);
    await page.goto('/compromisso/novo');
    await page.getByRole('button', { name: /^Selecionar paciente/ }).click();
    await page.getByRole('button', { name: /^Helena Duarte/ }).click();
    await button(page, 'Agendar').click();
    await expect(toast(page, 'Compromisso agendado')).toBeVisible();

    await page.goto('/agenda');
    await page.getByText('Atendimento — Helena Duarte').first().click();
    await page.getByRole('button', { name: /^Helena Duarte/ }).click();
    await page.getByRole('button', { name: /^Rafael Costa/ }).click();
    await button(page, 'Salvar alterações').click();
    await expect(page.getByRole('heading', { name: 'Atendimento — Rafael Costa' })).toBeVisible();
  });

  test('agendar para hoje propõe um horário que ainda vai chegar, com lembrete', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-11-10T15:20:00-03:00') });
    await onboard(page);
    await openTab(page, 'Agenda');
    await button(page, 'Agendar neste dia').click();
    await expect(page.getByRole('button', { name: 'Data e hora, 10/11/2026 às 16:00' })).toBeVisible();
    await expect(page.getByRole('radio', { name: '1 hora antes', exact: true })).toBeChecked();
  });

  test('com o app aberto, o Início deixa de mostrar o atendimento que já passou', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-11-10T08:10:00-03:00') });
    await onboard(page);
    await page.goto('/compromisso/novo');
    await page.getByLabel('Título *').fill('Consulta cedo');
    await button(page, 'Agendar').click();
    await expect(toast(page, 'Compromisso agendado')).toBeVisible();
    await page.goto('/');
    await expect(page.getByText('09:00 · Consulta cedo')).toBeVisible();

    await leaveAndComeBack(page, 3 * 3600);
    await expect(page.getByText('Agenda livre: nenhum atendimento marcado')).toBeVisible();
  });

  test('"Escolher horário" sem horário pede o horário, em vez de salvar sem lembrete', async ({ page }) => {
    await onboard(page);
    await page.goto('/tarefa/novo');
    await page.getByLabel('Tarefa *').fill('Ligar para o laboratório');
    await page.getByRole('radio', { name: 'Escolher horário', exact: true }).click();
    await button(page, 'Adicionar tarefa').click();
    await expect(page.getByText('Escolha o dia e a hora do lembrete.')).toBeVisible();
    await expect(toast(page, 'Tarefa adicionada')).toHaveCount(0);
  });

  test('mudar o prazo leva junto o lembrete "1 h antes"', async ({ page }) => {
    await onboard(page);
    await page.goto('/tarefa/novo');
    await page.getByLabel('Tarefa *').fill('Enviar plano');
    await pickDate(page, 'Prazo', '10/03/2031', { hour: '10', minute: '00' });
    await page.getByRole('radio', { name: '1 h antes', exact: true }).click();
    await button(page, 'Adicionar tarefa').click();
    await expect(toast(page, 'Tarefa adicionada')).toBeVisible();
    await page.goto('/tarefas');
    await page.getByRole('button', { name: /^Enviar plano, pendente/ }).click();
    await expect(page.getByRole('radio', { name: '1 h antes', exact: true })).toBeChecked();
  });
});

test.describe('Planos e navegação', () => {
  test('o PDF sai com o que acabou de ser digitado', async ({ page }) => {
    await onboard(page);
    await page.goto('/planos');
    await button(page, 'Plano alimentar').click();
    await page.getByLabel('Orientações ao paciente').fill('Beber água nos intervalos.');
    // Como no celular: o toque no botão não tira o foco do campo antes.
    await button(page, 'Exportar PDF').dispatchEvent('click');
    await expect.poll(() => page.evaluate(() => (window.__printed ?? []).join(''))).toContain('Beber água nos intervalos.');
  });

  test('dois toques rápidos criam um plano só', async ({ page }) => {
    await onboard(page);
    await page.goto('/planos');
    await button(page, 'Plano alimentar').evaluate((element: HTMLElement) => {
      element.click();
      element.click();
    });
    await expect(page.getByLabel('Meta de energia (kcal/dia)').first()).toBeVisible();
    await page.goto('/planos');
    await expect(page.getByRole('button', { name: /^Plano alimentar, .*0 alimentos/ })).toHaveCount(1);
  });

  test('tocar de novo na mesma área do Início abre essa área', async ({ page }) => {
    await onboard(page);
    const area = (name: RegExp) => page.getByRole('button', { name }).or(page.getByRole('radio', { name })).filter({ visible: true }).first();
    await area(/^Consultório/).click();
    await expect(page.getByRole('heading', { name: 'Consultório', exact: true })).toBeVisible();
    await area(/^Exames laboratoriais/).click();
    await expect(page.getByRole('heading', { name: 'Exames laboratoriais', exact: true })).toBeVisible();
    await openTab(page, 'Início');
    await area(/^Consultório/).click();
    await expect(page.getByRole('heading', { name: 'Consultório', exact: true })).toBeVisible();
  });
});
