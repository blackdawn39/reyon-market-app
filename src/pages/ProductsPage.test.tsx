import { act, fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, beforeEach, expect, it, vi } from 'vitest';
import { filtersChanged } from '@/features/products/filtersSlice';
import { makeProduct, renderApp } from '@/test/utils';

const fetchMock = vi.fn<(request: Request) => Promise<Response>>();

// Form lazy; ilk derlemesi yavaş makinede findBy süresini aşmasın.
beforeAll(() => import('@/features/products/ProductFormDialog'));

beforeEach(() => {
  fetchMock
    .mockReset()
    .mockImplementation(async (request) =>
      Response.json(
        request.method === 'GET'
          ? { products: [makeProduct(), makeProduct({ id: 2, title: 'Armut', price: 5 })] }
          : {},
      ),
    );
  vi.stubGlobal('fetch', fetchMock);
});

const card = async (title: string) =>
  within((await screen.findByRole('heading', { name: title })).closest('article')!);

/** Karttaki menüyü açıp işlemi seçer. */
const chooseAction = async (title: string, action: 'düzenle' | 'sil') => {
  const product = await card(title);
  await userEvent.click(product.getByRole('button', { name: `Ürün işlemleri: ${title}` }));
  await userEvent.click(product.getByRole('button', { name: `Ürünü ${action}: ${title}` }));
};

it('seçilen miktarı sepete, ürünü favorilere ekler', async () => {
  const store = renderApp('/');
  const apple = await card('Elma');

  await userEvent.click(apple.getByRole('button', { name: 'Artır' }));
  await userEvent.click(apple.getByRole('button', { name: 'Sepete ekle' }));
  await userEvent.click(apple.getByRole('button', { name: 'Sepete ekle' }));
  await userEvent.click(apple.getByRole('button', { name: 'Favorilere ekle: Elma' }));

  expect(store.getState().cart.items[0]?.quantity).toBe(3);
  expect(store.getState().favorites.items).toHaveLength(1);
});

it('ada göre filtreler', async () => {
  renderApp('/');
  await card('Elma');
  await userEvent.type(screen.getByRole('searchbox'), 'arm');
  expect(await screen.findByText('1 ürün')).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'Elma' })).not.toBeInTheDocument();
});

it('ürün ekler', async () => {
  renderApp('/');
  await card('Elma');
  await userEvent.click(screen.getByRole('button', { name: 'Yeni ürün' }));
  await userEvent.type(await screen.findByLabelText('Ürün adı'), 'Kiraz');
  await userEvent.type(screen.getByLabelText('Fiyat (USD)'), '3.5');
  await userEvent.type(screen.getByLabelText('Stok'), '4');
  await userEvent.selectOptions(screen.getByLabelText('Kategori'), 'groceries');
  await userEvent.click(screen.getByRole('button', { name: 'Kaydet' }));

  expect(await screen.findByRole('heading', { name: 'Kiraz' })).toBeInTheDocument();
  expect(fetchMock.mock.lastCall?.[0].method).toBe('POST');
});

it('düzenlenen fiyat sepete de yansır', async () => {
  const store = renderApp('/');
  const apple = await card('Elma');
  await userEvent.click(apple.getByRole('button', { name: 'Sepete ekle' }));
  await chooseAction('Elma', 'düzenle');
  await userEvent.clear(await screen.findByLabelText('Fiyat (USD)'));
  await userEvent.type(screen.getByLabelText('Fiyat (USD)'), '7');
  await userEvent.click(screen.getByRole('button', { name: 'Kaydet' }));

  await vi.waitFor(() => expect(store.getState().cart.items[0]?.product.price).toBe(7));
});

it('silinen ürün sepetten de kalkar', async () => {
  const store = renderApp('/');
  const apple = await card('Elma');
  await userEvent.click(apple.getByRole('button', { name: 'Sepete ekle' }));
  await chooseAction('Elma', 'sil');
  await userEvent.click(screen.getByRole('button', { name: 'Ürünü sil' }));

  await vi.waitFor(() => expect(store.getState().cart.items).toEqual([]));
  expect(screen.queryByRole('heading', { name: 'Elma' })).not.toBeInTheDocument();
});

it('yükleme hatasında tekrar denemeyi sunar', async () => {
  fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }));
  renderApp('/');
  await userEvent.click(await screen.findByRole('button', { name: 'Tekrar dene' }));
  await card('Elma');
});

it('stoğu sıfırlanan ürünü sepetten çıkarır', async () => {
  const store = renderApp('/');
  const apple = await card('Elma');
  await userEvent.click(apple.getByRole('button', { name: 'Sepete ekle' }));
  await chooseAction('Elma', 'düzenle');
  await userEvent.clear(await screen.findByLabelText('Stok'));
  await userEvent.type(screen.getByLabelText('Stok'), '0');
  await userEvent.click(screen.getByRole('button', { name: 'Kaydet' }));

  await vi.waitFor(() => expect(store.getState().cart.items).toEqual([]));
  expect(await screen.findByText(/^Kaydedildi: Elma\. Stokta kalmadığı için/)).toBeInTheDocument();
});

it('iki ondalıktan uzun fiyatı kabul etmez', async () => {
  renderApp('/');
  await chooseAction('Elma', 'düzenle');
  await userEvent.clear(await screen.findByLabelText('Fiyat (USD)'));
  await userEvent.type(screen.getByLabelText('Fiyat (USD)'), '0.004');
  await userEvent.click(screen.getByRole('button', { name: 'Kaydet' }));

  expect(await screen.findByText(/en fazla iki ondalıklı/)).toBeInTheDocument();
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

it.each([
  [200, 'Silindi: Elma'],
  [500, 'Silinemedi. Bağlantınızı kontrol edip tekrar deneyin.'],
])('silme sürerken açılan başka pencereyi kapatmaz (%i)', async (status, toast) => {
  renderApp('/');
  // Bekleyen yanıt ürün listesine değil silme isteğine gitsin.
  await card('Elma');
  let respond!: (response: Response) => void;
  fetchMock.mockReturnValueOnce(new Promise((resolve) => (respond = resolve)));

  await chooseAction('Elma', 'sil');
  await userEvent.click(screen.getByRole('button', { name: 'Ürünü sil' }));
  await userEvent.click(screen.getByRole('button', { name: 'Vazgeç' }));
  await chooseAction('Armut', 'sil');
  respond(Response.json({}, { status }));

  expect(await screen.findByText(toast)).toBeInTheDocument();
  expect(screen.getByRole('dialog', { name: '“Armut” silinsin mi?' })).toBeInTheDocument();
});

it('filtreleri adresten okur', async () => {
  fetchMock.mockResolvedValueOnce(
    Response.json({
      products: [makeProduct(), makeProduct({ id: 2, title: 'Ruj', category: 'beauty' })],
    }),
  );
  renderApp('/?category=beauty');
  await card('Ruj');
  expect(screen.queryByRole('heading', { name: 'Elma' })).not.toBeInTheDocument();
  expect(screen.getByRole('radio', { name: 'Güzellik' })).toBeChecked();

  await userEvent.click(screen.getByRole('radio', { name: 'Tüm kategoriler' }));
  await card('Elma');
});

it('filtreleri adrese yazar, geri gidince geri yükler', async () => {
  const { router, dispatch } = renderApp('/');
  await card('Elma');
  await userEvent.type(screen.getByRole('searchbox'), 'arm');
  await vi.waitFor(() => expect(router.state.location.search).toBe('?q=arm'));

  await userEvent.click(screen.getByRole('link', { name: 'Favoriler' }));
  act(() => void dispatch(filtersChanged({ search: '' })));
  await act(() => router.navigate(-1));
  expect(await screen.findByRole('searchbox')).toHaveValue('arm');
});

it('uzun listeyi parça parça gösterir', async () => {
  const products = Array.from({ length: 30 }, (_, i) => makeProduct({ id: i + 1 }));
  fetchMock.mockResolvedValueOnce(Response.json({ products }));
  renderApp('/');
  await userEvent.click(await screen.findByRole('button', { name: 'Daha fazla göster (24 / 30)' }));
  expect(screen.getAllByRole('article')).toHaveLength(30);
  expect(screen.queryByRole('button', { name: /Daha fazla/ })).not.toBeInTheDocument();
});

it('favoriden çıkarma geri alınınca ürün eski yerine döner', async () => {
  const favorites = {
    items: [makeProduct(), makeProduct({ id: 2, title: 'Armut', price: 5 })],
  };
  const store = renderApp('/favorites', { favorites });
  await userEvent.click(screen.getByRole('button', { name: 'Favorilerden çıkar: Elma' }));
  expect(store.getState().favorites.items).toHaveLength(1);
  await userEvent.click(screen.getByRole('button', { name: 'Geri al' }));
  expect(store.getState().favorites).toEqual(favorites);
});

it('kaydedilmemiş değişikliği sormadan kapatmaz', async () => {
  renderApp('/');
  await chooseAction('Elma', 'düzenle');
  const title = await screen.findByLabelText('Ürün adı');
  await userEvent.type(title, ' kırmızı');

  await userEvent.click(screen.getByRole('button', { name: 'Vazgeç' }));
  await userEvent.click(screen.getByRole('button', { name: 'Düzenlemeye dön' }));
  expect(title).toHaveValue('Elma kırmızı');

  await userEvent.click(screen.getByRole('button', { name: 'Kapat' }));
  await userEvent.click(screen.getByRole('button', { name: 'Kaydetmeden kapat' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

it('kaydedilmemiş formdan sayfa değiştirmeden önce sorar', async () => {
  const { router } = renderApp('/');
  await chooseAction('Elma', 'düzenle');
  await userEvent.type(await screen.findByLabelText('Ürün adı'), ' kırmızı');

  await act(() => router.navigate('/cart'));
  expect(router.state.location.pathname).toBe('/');
  await userEvent.click(screen.getByRole('button', { name: 'Düzenlemeye dön' }));
  expect(screen.getByLabelText('Ürün adı')).toHaveValue('Elma kırmızı');

  await act(() => router.navigate('/cart'));
  await userEvent.click(screen.getByRole('button', { name: 'Kaydetmeden kapat' }));
  expect(router.state.location.pathname).toBe('/cart');
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

it('değişiklik yoksa formu sormadan kapatır', async () => {
  renderApp('/');
  await chooseAction('Elma', 'düzenle');
  await userEvent.click(await screen.findByRole('button', { name: 'Vazgeç' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

it('indirimi gösterir, fiyat elle değişince kaldırır', async () => {
  fetchMock.mockResolvedValueOnce(
    Response.json({ products: [makeProduct({ price: 80, discountPercentage: 20 })] }),
  );
  renderApp('/');
  const apple = await card('Elma');
  expect(apple.getByText('$100,00')).toBeInTheDocument();
  expect(apple.getByText('%20')).toBeInTheDocument();

  await chooseAction('Elma', 'düzenle');
  await userEvent.clear(await screen.findByLabelText('Fiyat (USD)'));
  await userEvent.type(screen.getByLabelText('Fiyat (USD)'), '90');
  await userEvent.click(screen.getByRole('button', { name: 'Kaydet' }));

  expect(await screen.findByText('$90,00')).toBeInTheDocument();
  expect(screen.queryByText('%20')).not.toBeInTheDocument();
});

it('reyon seçip hemen ürüne geçen kişi geri dönünce filtreyi bulur', async () => {
  const { router } = renderApp('/');
  await card('Elma');
  // fireEvent: iki tıklama arasında bekleme olmasın.
  fireEvent.click(screen.getByRole('radio', { name: 'Gıda' }));
  fireEvent.click(screen.getByRole('link', { name: 'Elma' }));
  await screen.findByRole('heading', { level: 1, name: 'Elma' });
  await act(() => router.navigate(-1));
  expect(await screen.findByRole('radio', { name: 'Gıda' })).toBeChecked();
});

it('açık filtre yeni eklenen ürünü gizlemez', async () => {
  const products = [makeProduct(), makeProduct({ id: 2, title: 'Ruj', category: 'beauty' })];
  fetchMock.mockResolvedValueOnce(Response.json({ products }));
  renderApp('/?category=beauty&q=ruj');
  await card('Ruj');
  await userEvent.click(screen.getByRole('button', { name: 'Yeni ürün' }));
  await userEvent.type(await screen.findByLabelText('Ürün adı'), 'Kiraz');
  await userEvent.type(screen.getByLabelText('Fiyat (USD)'), '3');
  await userEvent.type(screen.getByLabelText('Stok'), '4');
  await userEvent.selectOptions(screen.getByLabelText('Kategori'), 'groceries');
  await userEvent.click(screen.getByRole('button', { name: 'Kaydet' }));

  await card('Kiraz');
  expect(screen.getByRole('radio', { name: 'Gıda' })).toBeChecked();
  expect(screen.getByRole('searchbox')).toHaveValue('');
});

it('son ürünü silinen reyon seçili görünmeye devam eder', async () => {
  const products = [makeProduct(), makeProduct({ id: 2, title: 'Ruj', category: 'beauty' })];
  fetchMock.mockResolvedValueOnce(Response.json({ products }));
  renderApp('/?category=beauty');
  await chooseAction('Ruj', 'sil');
  await userEvent.click(screen.getByRole('button', { name: 'Ürünü sil' }));
  await screen.findByText('Bu filtrelerle ürün bulunamadı');
  expect(screen.getByRole('radio', { name: 'Güzellik' })).toBeChecked();
});

it('etikete sığmayacak fiyatı, aşırı stoğu ve çok uzun adı kabul etmez', async () => {
  renderApp('/');
  await chooseAction('Elma', 'düzenle');
  const fill = async (label: string, value: string) => {
    const input = await screen.findByLabelText(label);
    await userEvent.clear(input);
    await userEvent.click(input);
    await userEvent.paste(value);
  };
  await fill('Ürün adı', 'a'.repeat(101));
  await fill('Fiyat (USD)', '1000000');
  await fill('Stok', '100000');
  await userEvent.click(screen.getByRole('button', { name: 'Kaydet' }));

  expect(await screen.findByText('En fazla 100 karakter girin')).toBeInTheDocument();
  expect(screen.getByText(/999.999,99’u aşmayan/)).toBeInTheDocument();
  expect(screen.getByText(/0 ile 99.999 arasında/)).toBeInTheDocument();
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
