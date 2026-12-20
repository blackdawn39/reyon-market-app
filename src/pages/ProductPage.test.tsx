import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it, vi } from 'vitest';
import { makeProduct, renderApp } from '@/test/utils';

const thumbnail = 'https://example.com/t.webp';
const images = ['https://example.com/1.webp', 'https://example.com/2.webp'];
const product = makeProduct({ description: 'Taze elma', stock: 3, thumbnail });
const fetchMock = vi.fn<(request: Request) => Promise<Response>>();

beforeEach(() => {
  fetchMock
    .mockReset()
    .mockImplementation(async (request) =>
      Response.json(
        new URL(request.url).pathname === '/products'
          ? { products: [product] }
          : { images, thumbnail },
      ),
    );
  vi.stubGlobal('fetch', fetchMock);
});

const mainImage = () => document.querySelector('article img');

it('listedeki başlıktan detaya gider', async () => {
  const { router } = renderApp('/');
  await userEvent.click(await screen.findByRole('link', { name: 'Elma' }));
  expect(router.state.location.pathname).toBe('/products/1');
  expect(screen.getByRole('heading', { level: 1, name: 'Elma' })).toBeInTheDocument();
});

it('açıklamayı, azalan stoğu gösterir ve sepete ekler', async () => {
  const store = renderApp('/products/1');
  expect(await screen.findByText('Taze elma')).toBeInTheDocument();
  expect(screen.getByText('Son 3 ürün')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Artır' }));
  await userEvent.click(screen.getByRole('button', { name: 'Sepete ekle' }));
  expect(store.getState().cart.items).toEqual([{ product, quantity: 2 }]);
});

it('küçük resme basınca büyük görseli değiştirir', async () => {
  renderApp('/products/1');
  await userEvent.click(await screen.findByRole('button', { name: '2. görsel' }));
  expect(mainImage()).toHaveAttribute('src', images[1]);
});

it('görseli değiştirilmiş üründe API fotoğraflarını göstermez', async () => {
  const edited = { ...product, thumbnail: 'https://example.com/yeni.webp' };
  fetchMock.mockResolvedValueOnce(Response.json({ products: [edited] }));
  renderApp('/products/1');
  await screen.findByText('Taze elma');
  await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
  expect(mainImage()).toHaveAttribute('src', edited.thumbnail);
  expect(screen.queryByRole('button', { name: '1. görsel' })).not.toBeInTheDocument();
});

it('listeden düşen ürünü favorilerdeki kopyasından açar', async () => {
  const local = makeProduct({ id: 99, title: 'Kiraz', isLocal: true });
  renderApp('/products/99', { favorites: { items: [local] } });
  expect(await screen.findByRole('heading', { level: 1, name: 'Kiraz' })).toBeInTheDocument();
});

it.each(['/products/404', '/products/abc'])('%s için ürün bulunamadı der', async (path) => {
  renderApp(path);
  expect(await screen.findByRole('heading', { name: 'Ürün bulunamadı' })).toBeInTheDocument();
});

it('liste yüklenemezse tekrar denemeyi sunar', async () => {
  fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }));
  renderApp('/products/1');
  await userEvent.click(await screen.findByRole('button', { name: 'Tekrar dene' }));
  expect(await screen.findByText('Taze elma')).toBeInTheDocument();
});

it('marka, koşullar ve yorumları Türkçe gösterir, yorumcu e-postasını saklamaz', async () => {
  fetchMock.mockImplementation(async (request) =>
    Response.json(
      new URL(request.url).pathname === '/products'
        ? { products: [product] }
        : {
            images,
            thumbnail,
            brand: 'Bahçe',
            shippingInformation: 'Ships overnight',
            returnPolicy: 'Bilinmeyen koşul',
            reviews: [
              {
                rating: 4,
                comment: 'Would buy again!',
                date: '2025-04-30T09:41:02.053Z',
                reviewerName: 'Ada',
                reviewerEmail: 'ada@example.com',
              },
            ],
          },
    ),
  );
  const store = renderApp('/products/1');
  expect(await screen.findByText('Ertesi gün kargoda')).toBeInTheDocument();
  expect(screen.getByText('Bilinmeyen koşul')).toBeInTheDocument();
  expect(screen.queryByText('Garanti')).not.toBeInTheDocument();
  expect(screen.getByText(/Bahçe/)).toBeInTheDocument();
  const reviews = within(screen.getByRole('region', { name: '1 yorum' }));
  expect(reviews.getByText('Yine alırım!')).toBeInTheDocument();
  expect(reviews.getByText('5 üzerinden 4 puan')).toBeInTheDocument();
  expect(JSON.stringify(store.getState())).not.toContain('ada@example.com');
});

it('aynı reyondan stoktaki ürünleri önerir ve reyona götürür', async () => {
  const others = [
    makeProduct({ id: 2, title: 'Armut' }),
    makeProduct({ id: 3, title: 'Kiraz', stock: 0 }),
    makeProduct({ id: 4, title: 'Ruj', category: 'beauty' }),
  ];
  fetchMock.mockResolvedValueOnce(Response.json({ products: [product, ...others] }));
  const { router } = renderApp('/products/1');
  const similar = within(await screen.findByRole('region', { name: 'Benzer ürünler' }));
  expect(similar.getAllByRole('article')).toHaveLength(1);
  expect(similar.getByRole('heading', { level: 3, name: 'Armut' })).toBeInTheDocument();

  await userEvent.click(similar.getByRole('link', { name: 'Reyona git' }));
  expect(screen.getByRole('radio', { name: 'Gıda' })).toBeChecked();
  await vi.waitFor(() => expect(router.state.location.search).toBe('?category=groceries'));
});

it('kargo ve yorumlar yüklenemezse tekrar denetir', async () => {
  fetchMock.mockImplementation(async (request) =>
    new URL(request.url).pathname === '/products'
      ? Response.json({ products: [product] })
      : new Response(null, { status: 500 }),
  );
  renderApp('/products/1');
  const alert = await screen.findByRole('alert');
  expect(alert).toHaveTextContent('Kargo, garanti, iade bilgileri ve yorumlar yüklenemedi.');

  fetchMock.mockImplementation(async (request) =>
    Response.json(
      new URL(request.url).pathname === '/products'
        ? { products: [product] }
        : { images, thumbnail, shippingInformation: 'Ships overnight' },
    ),
  );
  await userEvent.click(within(alert).getByRole('button', { name: 'Tekrar dene' }));
  expect(await screen.findByText('Ertesi gün kargoda')).toBeInTheDocument();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});
