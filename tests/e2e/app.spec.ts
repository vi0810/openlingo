import { test, expect } from '@playwright/test';
const lesson = '/courses/czech-a1/lessons/seznameni';
test('Library filters, lesson practice, progress, notes, words, export and restore', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await page.screenshot({ path: 'docs/screenshots/library-desktop.png', fullPage: true });
  await expect(page.getByRole('heading', { name: /Ваше наступне слово/ })).toBeVisible();
  await page.getByRole('button', { name: 'B2', exact: true }).click();
  await expect(page.getByText('Тут ще буде що вивчати')).toBeVisible();
  await page.getByRole('button', { name: 'Показати доступні курси' }).click();
  await page.getByRole('link', { name: 'Відкрити курс', exact: true }).click();
  await expect(page.getByText('Планується')).toHaveCount(11);
  await page.getByRole('link', { name: 'Почати навчання' }).click();
  await page.screenshot({ path: 'docs/screenshots/lesson-desktop.png', fullPage: true });
  await page.getByRole('button', { name: 'У закладки', exact: true }).click();
  await page.getByRole('button', { name: 'Приховати переклад' }).click();
  await expect(
    page.getByText('Добрий день! Мене звати Олена. Як вас звати?', { exact: true }),
  ).not.toBeVisible();
  await page.getByRole('button', { name: 'Показати переклад' }).click();
  await page.getByRole('button', { name: 'Додати Dobrý den до словника', exact: true }).click();
  await page.getByRole('textbox', { name: 'Нотатки до уроку' }).fill('Моя нотатка: jsem — я є.');
  await page.getByRole('radio', { name: 'Dobrý den!', exact: true }).check();
  const exercises = page.locator('.exercise-card');
  await exercises.nth(0).getByRole('button', { name: 'Перевірити' }).click();
  await exercises.nth(1).getByRole('textbox').fill('jsme');
  await exercises.nth(1).getByRole('button', { name: 'Перевірити' }).click();
  await expect(exercises.nth(1).getByText('Ще одна спроба — і все вийде.')).toBeVisible();
  await exercises.nth(1).getByRole('textbox').fill(' JSEM ');
  await exercises.nth(1).getByRole('button', { name: 'Перевірити' }).click();
  await page.getByLabel('Переклад: Těší mě').selectOption('Приємно познайомитися');
  await page.getByLabel('Переклад: Děkuju').selectOption('Дякую');
  await page.getByLabel('Переклад: Na shledanou').selectOption('До побачення');
  await exercises.nth(2).getByRole('button', { name: 'Перевірити' }).click();
  await exercises.nth(3).getByRole('textbox').fill('jste');
  await exercises.nth(3).getByRole('button', { name: 'Перевірити' }).click();
  await expect(page.getByText('Саме так!', { exact: true })).toHaveCount(4);
  await page.getByRole('button', { name: 'Завершити урок', exact: true }).click();
  await expect(page.getByText('Збережено на цьому пристрої', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('textbox', { name: 'Нотатки до уроку' })).toHaveValue(
    'Моя нотатка: jsem — я є.',
  );
  await expect(page.getByText('Саме так!', { exact: true })).toHaveCount(4);
  await expect(page.getByRole('button', { name: 'Повернути до вивчення' })).toBeVisible();
  await page.goto('/vocabulary');
  await expect(page.getByRole('heading', { name: 'Dobrý den', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Повторити слова' }).click();
  await page.getByRole('button', { name: 'Перевернути картку' }).click();
  await expect(page.getByText('Добрий день', { exact: true })).toBeVisible();
  await page.goto('/settings');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Експортувати', exact: true }).click();
  const download = await downloadPromise;
  const path = await download.path();
  expect(path).toBeTruthy();
  await page.getByLabel('Імпорт резервної копії').setInputFiles(path!);
  await expect(page.getByRole('heading', { name: 'Відновити резервну копію?' })).toBeVisible();
  await page.getByRole('button', { name: 'Замінити дані' }).click();
  await expect(
    page.getByText('Дані успішно відновлено. Можна продовжувати навчання.'),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
test('Audio speed, offline download, hard reload and offline audio work', async ({
  page,
  context,
}) => {
  await page.goto(lesson);
  await page.getByRole('button', { name: 'Відтворити аудіо' }).click();
  await expect
    .poll(() => page.locator('audio').evaluate((el: HTMLAudioElement) => el.currentTime))
    .toBeGreaterThan(0);
  await page.getByRole('combobox', { name: 'Швидкість аудіо' }).selectOption('1.25');
  await expect
    .poll(() => page.locator('audio').evaluate((el: HTMLAudioElement) => el.playbackRate))
    .toBe(1.25);
  await page.getByRole('button', { name: 'Призупинити аудіо' }).click();
  await page.getByRole('button', { name: 'Завантажити офлайн', exact: true }).click();
  await expect(page.getByText('Доступний без інтернету', { exact: true })).toBeVisible({
    timeout: 60000,
  });
  await context.setOffline(true);
  await page.reload();
  await expect(
    page.getByRole('heading', { name: 'Знайомство та привітання', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Відтворити аудіо' }).click();
  await expect
    .poll(() => page.locator('audio').evaluate((el: HTMLAudioElement) => el.currentTime))
    .toBeGreaterThan(0);
  await page.getByRole('textbox', { name: 'Нотатки до уроку' }).fill('Нотатка без мережі');
  await expect(page.getByText('Збережено на цьому пристрої', { exact: true })).toBeVisible();
  await page.goto('/notebook');
  await expect(page.getByRole('textbox', { name: 'Нотатки до уроку' })).toHaveValue(
    'Нотатка без мережі',
  );
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Ваше наступне слово/ })).toBeVisible();
  await context.setOffline(false);
  await page.goto('/settings');
  await page.getByRole('button', { name: 'Прибрати копію' }).click();
  await expect(
    page.getByText('Офлайн-копію видалено. Особистий прогрес і нотатки залишилися.'),
  ).toBeVisible();
});
test('Mobile navigation and layout do not overflow', async ({ page }) => {
  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 844 });
    for (const route of ['/', '/courses/czech-a1', lesson, '/settings']) {
      await page.goto(route);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      ).toBe(true);
      if (width === 390 && route === '/')
        await page.screenshot({ path: 'docs/screenshots/library-mobile.png', fullPage: true });
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Відкрити меню' }).click();
  await page
    .locator('.mobile-sidebar')
    .getByRole('link', { name: 'Мій словник', exact: true })
    .click();
  await expect(page.getByRole('heading', { name: 'Мій словник.' })).toBeVisible();
});
