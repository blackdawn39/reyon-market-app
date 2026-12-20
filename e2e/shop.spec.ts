import { expect, test, type Page } from '@playwright/test';
import { mockApi } from './setup';

test.beforeEach(async ({ page }) => {
  await mockApi(page);
});

const openActions = (page: Page, title: string) =>
  page.getByRole('button', { name: `Ürün işlemleri: ${title}` }).click();

test('ürün seçiminden sipariş onayına kadar alışveriş tamamlanır', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('contentinfo')).toHaveText('Geliştiren: Fırat Ayer');
  await page.getByRole('link', { name: 'Red Lipstick' }).click();
  await expect(page.getByText('Ertesi gün kargoda')).toBeVisible();

  const product = page
    .getByRole('article')
    .filter({ has: page.getByRole('heading', { level: 1 }) });
  await product.getByRole('button', { name: 'Artır' }).click();
  await product.getByRole('button', { name: 'Sepete ekle' }).click();
  await page
    .getByRole('navigation', { name: 'Ana menü' })
    .getByRole('link', { name: 'Sepet' })
    .click();
  await page.getByRole('link', { name: 'Teslimat adresine geç' }).click();

  await page.getByLabel('Ad', { exact: true }).fill('Deniz');
  await page.getByLabel('Soyad').fill('Kaya');
  await page.getByLabel('Telefon numarası').fill('0532 123 45 67');
  await page.getByLabel('Şehir').fill('İzmir');
  await page.getByLabel('İlçe').fill('Konak');
  await page.getByLabel('Adres', { exact: true }).fill('Örnek Sokak 1');
  await page.getByRole('button', { name: 'Adresi kaydet' }).click();
  await page.getByRole('link', { name: 'Siparişi gözden geçir' }).click();

  await expect(page.getByText('$160,00').last()).toBeVisible();
  await page.getByRole('button', { name: 'Siparişi onayla' }).click();
  await expect(page.getByRole('heading', { name: 'Siparişiniz alındı' })).toBeFocused();

  await page.reload();
  await expect(page.getByRole('heading', { name: 'Siparişiniz alındı' })).toBeVisible();
});

test('reyon seçimi adrese yazılır ve üründen geri dönünce korunur', async ({ page }) => {
  await page.goto('/');
  await page.getByText('Gıda', { exact: true }).click();
  await expect(page).toHaveURL('/?category=groceries');
  await page.getByRole('link', { name: 'Apple' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Apple' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('radio', { name: 'Gıda' })).toBeChecked();
});

// jsdom popover ve dialog davranışını bilmez; bunlar ancak gerçek tarayıcıda denenir.
test('art arda Esc kaydedilmemiş formu kapatmaz', async ({ page }) => {
  await page.goto('/');
  await openActions(page, 'Red Lipstick');
  await page.getByRole('button', { name: 'Ürünü düzenle: Red Lipstick' }).click();
  const title = page.getByRole('dialog').getByLabel('Ürün adı');
  await title.fill('Pink Lipstick');

  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Düzenlemeye dön' })).toBeFocused();
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await expect(title).toHaveValue('Pink Lipstick');

  await page.getByRole('button', { name: 'Kaydetmeden kapat' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Red Lipstick' })).toBeVisible();
});

test('ürün menüsü düğmenin yanında açılır, sayfa kayınca kapanır', async ({ page }) => {
  await page.goto('/');
  await openActions(page, 'Red Lipstick');
  const item = page.getByRole('button', { name: 'Ürünü sil: Red Lipstick' });
  await expect(item).toBeInViewport({ ratio: 1 });
  await page.evaluate(() => window.scrollBy(0, 200));
  await expect(item).toBeHidden();
});
