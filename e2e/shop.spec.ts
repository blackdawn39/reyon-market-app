import { expect, test, type Page } from '@playwright/test';
import { mockApi, seedUser } from './setup';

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

  await page.getByRole('link', { name: 'Siparişlerim' }).click();
  await page.getByText(/Sipariş no: RM-/).click();
  await expect(page.getByText('2 × Red Lipstick')).toBeVisible();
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

test('reyonun tümü yeni sekmede de süzülü, logo filtresiz açılır', async ({ page }) => {
  await page.goto('/products/1');
  const href = await page.getByRole('link', { name: 'Reyona git' }).getAttribute('href');
  expect(href).toBe('/?category=beauty');
  await page.getByRole('link', { name: 'Reyona git' }).click();
  await expect(page.getByRole('radio', { name: 'Güzellik' })).toBeChecked();

  await page.getByRole('link', { name: 'Reyon Market' }).click();
  await expect(page.getByRole('radio', { name: 'Tüm kategoriler' })).toBeChecked();
  await expect(page).toHaveURL('/');
});

test('doğrudan açılan sepette kayıtlı fiyat güncellenir', async ({ page }) => {
  await seedUser(page, { theme: 'light', language: 'tr' }, { price: 1 });
  await page.goto('/cart');
  await expect(page.getByText('$160,00').first()).toBeVisible();
});

test('ilk tıklamada gönderilen form hatalı alanı gösterir, kaydedince listeye çıkar', async ({
  page,
}) => {
  await page.goto('/addresses');
  const submit = page.getByRole('button', { name: 'Adresi kaydet' });
  const name = page.getByLabel('Ad', { exact: true });
  await page.getByLabel('Soyad').fill('Kaya');
  await page.getByLabel('Telefon numarası').fill('0532 123 45 67');
  await page.getByLabel('Şehir').fill('İzmir');
  await page.getByLabel('İlçe').fill('Konak');
  await name.fill('1234');
  // Alandan çıkarken beliren hata düğmeyi kaydırsa da tıklama boşa gitmemeli.
  await page.getByLabel('Adres', { exact: true }).fill('a'.repeat(251));
  await submit.click();
  await expect(name).toBeFocused();
  await expect(name).toBeInViewport({ ratio: 1 });

  await name.fill('Deniz');
  await page.getByLabel('Adres', { exact: true }).fill('Örnek Sokak 1');
  await submit.click();
  await expect(page.getByRole('radio', { name: /Deniz Kaya/ })).toBeInViewport();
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
