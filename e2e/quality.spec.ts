import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { mockApi, seedUser } from './setup';

const PAGES = [
  '/',
  '/products/1',
  '/favorites',
  '/cart',
  '/addresses',
  '/checkout',
  '/orders',
  '/yok',
];

for (const theme of ['light', 'dark']) {
  test(`erişilebilirlik ihlali yok (${theme})`, async ({ page }) => {
    // Renk geçişinin ortasında ölçülen kontrast hatalı çıkar.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await mockApi(page);
    await seedUser(page, { theme, language: 'tr' });
    for (const path of PAGES) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      if (path === '/orders') await page.getByText('Sipariş no: RM-1').click();
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map(({ id, nodes }) => `${path} ${id}: ${nodes[0]?.html}`)).toEqual([]);
    }
  });
}

for (const language of ['tr', 'en']) {
  test(`telefonda ve dik tablette hiçbir sayfa taşmaz (${language})`, async ({ page }) => {
    await mockApi(page);
    await seedUser(page, { theme: 'light', language });
    for (const path of PAGES) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      // innerWidth mobilde taşan içerikle birlikte büyür; sabit genişlikle karşılaştırılır.
      for (const width of [320, 768]) {
        await page.setViewportSize({ width, height: 640 });
        const content = await page.evaluate(() => document.documentElement.scrollWidth);
        expect(content, `${path} ${width}`).toBeLessThanOrEqual(width);
      }
    }
  });
}
