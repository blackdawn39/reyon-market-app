import { expect, test, type Page } from '@playwright/test';
import { mockApi, seedUser } from './setup';

// jsdom, odaklı öğe silinince odağın nereye düştüğünü tarayıcı gibi göstermez.
test.beforeEach(async ({ page }) => {
  await mockApi(page);
  await seedUser(page, { theme: 'light', language: 'tr' });
});

/** Fareyle değil klavyeyle basar; Safari tıklanan düğmeye odak vermez. */
const press = async (page: Page, name: string) => {
  await page.getByRole('button', { name, exact: true }).focus();
  await page.keyboard.press('Enter');
};

const main = (page: Page) => page.getByRole('main');

test('sayfa değişince odak yeni içeriğe geçer', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Apple' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: 'Apple' })).toBeVisible();
  await expect(main(page)).toBeFocused();

  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: 'Ürünler' })).toBeVisible();
  await expect(main(page)).toBeFocused();
});

test('silinen satırdan sonra odak kaybolmaz', async ({ page }) => {
  await page.goto('/cart');
  await press(page, 'Sepetten kaldır: Red Lipstick');
  await press(page, 'Ürünü sepetten çıkar');
  await expect(page.getByRole('heading', { name: 'Sepetiniz boş' })).toBeVisible();
  await expect(main(page)).toBeFocused();

  await page.goto('/addresses');
  await press(page, 'Adresi sil: Deniz Kaya');
  await expect(main(page)).toBeFocused();
  await press(page, 'Geri al');
  await expect(page.getByRole('radio', { name: /Deniz Kaya/ })).toBeVisible();
  await expect(main(page)).toBeFocused();
});

test('silinen ürün ve favoriden sonra odak komşusuna geçer', async ({ page }) => {
  await page.goto('/');
  await press(page, 'Ürün işlemleri: Red Lipstick');
  await press(page, 'Ürünü sil: Red Lipstick');
  await press(page, 'Ürünü sil');
  await expect(page.getByRole('heading', { name: 'Red Lipstick', exact: true })).toBeHidden();
  await expect(
    page.getByRole('button', { name: 'Favorilerden çıkar: Powder Canister' }),
  ).toBeFocused();

  await press(page, 'Favorilere ekle: Apple');
  await page
    .getByRole('navigation', { name: 'Ana menü' })
    .getByRole('link', { name: 'Favoriler' })
    .click();
  await expect(page.getByRole('heading', { level: 1, name: 'Favoriler' })).toBeVisible();
  await press(page, 'Favorilerden çıkar: Powder Canister');
  await expect(page.getByRole('button', { name: 'Favorilerden çıkar: Apple' })).toBeFocused();
});

test('listedeyken "Ürünler" geçmişe kopya eklemez', async ({ page }) => {
  await page.goto('/');
  await page.getByText('Gıda', { exact: true }).click();
  await expect(page).toHaveURL('/?category=groceries');
  const before = await page.evaluate(() => history.length);
  await page
    .getByRole('navigation', { name: 'Ana menü' })
    .getByRole('link', { name: 'Ürünler' })
    .click();
  await expect(page).toHaveURL('/?category=groceries');
  expect(await page.evaluate(() => history.length)).toBe(before);
});
