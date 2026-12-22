import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, beforeEach, expect, it, vi } from 'vitest';
import { makeProduct, renderApp } from '@/test/utils';

// Adres sayfası lazy; ilk derlemesi yavaş makinede findBy süresini aşmasın.
beforeAll(() => import('./AddressesPage'));

const address = {
  id: 'a',
  firstName: 'Deniz',
  lastName: 'Kaya',
  phone: '5321234567',
  city: 'İzmir',
  district: 'Konak',
  addressLine: 'Örnek Sokak 1',
  doorNumber: '',
};
const cart = { items: [{ product: makeProduct({ price: 10 }), quantity: 2 }] };
const addresses = { items: [address], selectedId: 'a' };
const fetchMock = vi.fn<(request: Request) => Promise<Response>>();

beforeEach(() => {
  fetchMock
    .mockReset()
    .mockImplementation(async () => Response.json({ products: cart.items.map((i) => i.product) }));
  vi.stubGlobal('fetch', fetchMock);
});

it('adresten onaya kadar siparişi tamamlar ve sepeti boşaltır', async () => {
  const { router, getState } = renderApp('/addresses', { cart, addresses });
  await userEvent.click(await screen.findByRole('link', { name: 'Siparişi gözden geçir' }));
  expect(screen.getByText('Deniz Kaya')).toBeInTheDocument();
  expect(screen.getByText('Toplam').parentElement).toHaveTextContent('$20,00');

  await userEvent.click(screen.getByRole('button', { name: 'Siparişi onayla' }));
  expect(await screen.findByRole('heading', { name: 'Siparişiniz alındı' })).toHaveFocus();
  expect(router.state.location.pathname).toBe('/order-complete');
  expect(getState().cart.items).toEqual([]);
  expect(getState().orders.items[0]).toMatchObject({ items: cart.items, address });
  expect(screen.getByText(/Sipariş no: RM-/)).toBeInTheDocument();
  expect(screen.getByText('Toplam').parentElement).toHaveTextContent('$20,00');
});

it('siparişleri en yenisi üstte listeler, ayrıntısını açar', async () => {
  const order = { items: cart.items, address };
  renderApp('/orders', {
    orders: {
      items: [
        { ...order, id: 'RM-2', placedAt: '2026-02-02T10:00:00.000Z' },
        { ...order, id: 'RM-1', placedAt: '2026-01-01T10:00:00.000Z' },
      ],
    },
  });
  const cards = within(screen.getByRole('main')).getAllByRole('group');
  expect(cards.map((card) => card.textContent?.match(/RM-\d/)?.[0])).toEqual(['RM-2', 'RM-1']);
  expect(cards[0]).toHaveTextContent('2 ürün');
  expect(within(cards[0]!).getByText('Deniz Kaya')).not.toBeVisible();
  await userEvent.click(within(cards[0]!).getByText('Sipariş no: RM-2'));
  expect(within(cards[0]!).getByText('Deniz Kaya')).toBeVisible();
});

it('sepet boşken sipariş adımına geçirmez', async () => {
  renderApp('/addresses', { addresses });
  await screen.findByText('Deniz Kaya');
  expect(screen.queryByRole('link', { name: 'Siparişi gözden geçir' })).not.toBeInTheDocument();
});

it('sepet boşsa ya da adres yoksa onaylatmaz', () => {
  renderApp('/checkout', { addresses });
  expect(screen.getByRole('heading', { name: 'Sepetiniz boş' })).toBeInTheDocument();
  renderApp('/checkout', { cart });
  expect(screen.getByRole('heading', { name: 'Teslimat adresi seçilmedi' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Siparişi onayla' })).not.toBeInTheDocument();
});

it('sipariş yokken onay ekranı boş durumu gösterir', () => {
  renderApp('/order-complete');
  expect(screen.getByRole('heading', { name: 'Henüz siparişiniz yok' })).toBeInTheDocument();
});

it('bulunulan adımı gösterir, tamamlanan adıma geri götürür', async () => {
  const { router } = renderApp('/checkout', { cart, addresses });
  const steps = within(screen.getByRole('navigation', { name: 'Sipariş adımları' }));
  expect(steps.getByText('Onay')).toHaveAttribute('aria-current', 'step');
  await userEvent.click(steps.getByRole('link', { name: 'Sepet, tamamlandı' }));
  expect(router.state.location.pathname).toBe('/cart');
});

it('güncel fiyatlar gelmeden onaylatmaz, gelmezse tekrar denetir', async () => {
  fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }));
  renderApp('/checkout', { cart, addresses });
  expect(screen.getByRole('button', { name: 'Güncel fiyatlar alınıyor…' })).toBeDisabled();

  await userEvent.click(await screen.findByRole('button', { name: 'Tekrar dene' }));
  expect(await screen.findByRole('button', { name: 'Siparişi onayla' })).toBeEnabled();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

it('stoğu biten ürünü siparişe katmaz, bunu bildirir', async () => {
  const gone = makeProduct({ id: 2, title: 'Armut', price: 5 });
  fetchMock.mockImplementation(async () =>
    Response.json({ products: [makeProduct({ price: 12 }), { ...gone, stock: 0 }] }),
  );
  const { getState } = renderApp('/checkout', {
    cart: { items: [...cart.items, { product: gone, quantity: 1 }] },
    addresses,
  });
  await userEvent.click(await screen.findByRole('button', { name: 'Siparişi onayla' }));
  expect(getState().orders.items[0]?.items).toEqual([
    { product: makeProduct({ price: 12 }), quantity: 2 },
  ]);
  expect(screen.getByRole('status')).toHaveTextContent(
    'Stokta kalmadığı için sepetten çıkarıldı: Armut. Sepette fiyatı ya da adedi güncellendi: Elma.',
  );
});

it('sunucu cevap vermezse beklemeyi bırakıp tekrar denetir', async () => {
  vi.useFakeTimers();
  try {
    fetchMock.mockImplementation(
      ({ signal }) =>
        new Promise((_resolve, reject) =>
          signal.addEventListener('abort', () => reject(signal.reason)),
        ),
    );
    renderApp('/checkout', { cart, addresses });
    await act(() => vi.advanceTimersByTimeAsync(60_000));
    expect(screen.getByRole('button', { name: 'Tekrar dene' })).toBeInTheDocument();
  } finally {
    vi.useRealTimers();
  }
});
