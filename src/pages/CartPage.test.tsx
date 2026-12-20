import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { makeProduct, renderApp } from '@/test/utils';

const product = makeProduct({ price: 10 });
const open = (quantity: number, favorite = false) =>
  renderApp('/cart', {
    cart: { items: [{ product, quantity }] },
    favorites: { items: favorite ? [product] : [] },
  });

const QUESTION = 'Ürünü sepetten kaldırmak istediğinize emin misiniz?';
const REMOVE = 'Ürünü sepetten çıkar';
const REMOVE_AND_FAVORITE = 'Ürünü sepetten çıkar ve favorilere ekle';

it('miktar değişince toplamı günceller', async () => {
  open(1);
  const total = screen.getByText('Toplam').parentElement;
  expect(total).toHaveTextContent('$10,00');
  await userEvent.click(screen.getByRole('button', { name: 'Artır' }));
  expect(total).toHaveTextContent('$20,00');
  await userEvent.click(screen.getByRole('button', { name: 'Azalt' }));
  expect(total).toHaveTextContent('$10,00');
});

it('onaydan sonra ürünü sepetten çıkarır', async () => {
  const store = open(2);
  await userEvent.click(screen.getByRole('button', { name: 'Sepetten kaldır: Elma' }));
  expect(screen.getByRole('dialog', { name: QUESTION })).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: REMOVE }));
  expect(store.getState().cart.items).toEqual([]);
  expect(store.getState().favorites.items).toEqual([]);
});

it('sepetten çıkarıp favorilere ekler', async () => {
  const store = open(2);
  await userEvent.click(screen.getByRole('button', { name: 'Sepetten kaldır: Elma' }));
  await userEvent.click(screen.getByRole('button', { name: REMOVE_AND_FAVORITE }));
  expect(store.getState().cart.items).toEqual([]);
  expect(store.getState().favorites.items).toEqual([product]);
});

it('ürün zaten favorideyse yalnızca çıkarma düğmesini gösterir', async () => {
  open(2, true);
  await userEvent.click(screen.getByRole('button', { name: 'Sepetten kaldır: Elma' }));
  expect(screen.getByRole('button', { name: REMOVE })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: REMOVE_AND_FAVORITE })).not.toBeInTheDocument();
});

it('son adet azaltılırken onay ister', async () => {
  const store = open(1);
  await userEvent.click(screen.getByRole('button', { name: 'Azalt' }));
  expect(screen.getByRole('dialog', { name: QUESTION })).toBeInTheDocument();
  expect(store.getState().cart.items).toHaveLength(1);
});

it('güncel listede değişmeyen sepet için bildirim göstermez', async () => {
  const fetchMock = vi.fn(async () => Response.json({ products: [product] }));
  vi.stubGlobal('fetch', fetchMock);
  open(2);
  await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled());
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(screen.queryByText(/güncellendi|çıkarıldı/)).not.toBeInTheDocument();
});

it('azalan stok adedi düşürür ve bunu bildirir', async () => {
  vi.stubGlobal('fetch', async () => Response.json({ products: [{ ...product, stock: 1 }] }));
  open(3);
  expect(
    await screen.findByText('Sepette fiyatı ya da adedi güncellendi: Elma.'),
  ).toBeInTheDocument();
  expect(screen.getByText('Toplam').parentElement).toHaveTextContent('$10,00');
});
