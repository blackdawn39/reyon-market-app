import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { mockApi, seedUser } from './setup';

const PAGES = ['/', '/products/1', '/favorites', '/cart', '/addresses', '/checkout', '/yok'];

for (const theme of ['light', 'dark']) {
  test(`erişilebilirlik ihlali yok (${theme})`, async ({ page }) => {
    await mockApi(page);
    await seedUser(page, { theme, language: 'tr' });
    for (const path of PAGES) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map(({ id, nodes }) => `${path} ${id}: ${nodes[0]?.html}`)).toEqual([]);
    }
  });
}

for (const language of ['tr', 'en']) {
  test(`320 piksel genişlikte hiçbir sayfa taşmaz (${language})`, async ({ page }) => {
    await mockApi(page);
    await seedUser(page, { theme: 'light', language });
    await page.setViewportSize({ width: 320, height: 640 });
    for (const path of PAGES) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      // innerWidth mobilde taşan içerikle birlikte büyür; sabit genişlikle karşılaştırılır.
      const width = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(width, path).toBeLessThanOrEqual(320);
    }
  });
}
