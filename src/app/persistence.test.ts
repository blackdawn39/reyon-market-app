import { beforeEach, expect, it, vi } from 'vitest';
import { addedToCart } from '@/features/cart/cartSlice';
import { addedToFavorites } from '@/features/favorites/favoritesSlice';
import { systemThemeChanged, themeToggled } from '@/features/settings/settingsSlice';
import { makeProduct } from '@/test/utils';
import { loadState, persistStore } from './persistence';
import { createStore } from './store';

beforeEach(() => vi.stubGlobal('matchMedia', () => ({ matches: true })));

it('sepeti ve favorileri sayfa yenilense de korur', () => {
  const store = createStore(loadState());
  persistStore(store);
  store.dispatch(addedToCart({ product: makeProduct(), quantity: 3 }));
  store.dispatch(addedToFavorites(makeProduct({ id: 2 })));

  const reloaded = createStore(loadState()).getState();
  expect(reloaded.cart).toEqual(store.getState().cart);
  expect(reloaded.favorites).toEqual(store.getState().favorites);
});

it.each(['{bozuk', 'null', '{"cart":{"items":5}}'])('bozuk kayıtla (%s) da açılır', (saved) => {
  localStorage.setItem('reyon-market', saved);
  const state = createStore(loadState()).getState();
  expect(state.cart.items).toEqual([]);
  expect(state.settings.theme).toBe('dark');
});

it('bozuk satırları atar, sağlam olanları korur', () => {
  const product = makeProduct();
  const noRating = { ...product, id: 4, rating: undefined };
  const noCategory = { ...product, id: 5, category: undefined };
  const items = [null, {}, { product, quantity: 0 }, { product, quantity: 2 }];
  localStorage.setItem(
    'reyon-market',
    JSON.stringify({
      cart: { items },
      favorites: { items: [null, { id: 3 }, noRating, noCategory, product] },
    }),
  );
  const state = loadState();
  expect(state.cart?.items).toEqual([{ product, quantity: 2 }]);
  expect(state.favorites?.items).toEqual([product]);
});

it('başka sekmedeki değişikliği alır ve üzerine yazmaz', () => {
  const store = createStore(loadState());
  const stop = persistStore(store);
  const cart = { items: [{ product: makeProduct(), quantity: 2 }] };
  const newValue = JSON.stringify({ cart });
  localStorage.setItem('reyon-market', newValue);
  window.dispatchEvent(new StorageEvent('storage', { key: 'reyon-market', newValue }));
  expect(store.getState().cart).toEqual(cart);

  store.dispatch(themeToggled());
  expect(loadState().cart).toEqual(cart);
  stop();
});

it('geri tuşuyla bellekten dönen sayfa yeni kaydı alır', () => {
  const store = createStore(loadState());
  const stop = persistStore(store);
  const cart = { items: [{ product: makeProduct(), quantity: 2 }] };
  // Bellekte bekleyen sayfaya storage olayı gelmez.
  localStorage.setItem('reyon-market', JSON.stringify({ cart }));
  window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
  expect(store.getState().cart).toEqual(cart);
  stop();
});

it('siparişleri korur, bozuk sipariş ve adresi atar', () => {
  const address = { id: 'a', phone: '5321234567' };
  const items = [{ product: makeProduct(), quantity: 1 }];
  const last = { id: 'RM-1', placedAt: '2026-01-01T10:00:00.000Z', items, address };
  const save = (state: object) => localStorage.setItem('reyon-market', JSON.stringify(state));

  save({ orders: { items: [last] }, addresses: { items: [null, address], selectedId: 'a' } });
  expect(loadState().orders?.items).toEqual([last]);
  expect(loadState().addresses?.items).toEqual([address]);

  save({ orders: { items: [null, { ...last, placedAt: 'dün' }] } });
  expect(createStore(loadState()).getState().orders.items).toEqual([]);
});

it('tema seçilene kadar cihazın temasını izler', () => {
  const store = createStore({ settings: { theme: 'light', themeChosen: false, language: 'tr' } });
  const stop = persistStore(store);
  store.dispatch(addedToCart({ product: makeProduct(), quantity: 1 }));
  expect(loadState().settings?.theme).toBe('dark');

  store.dispatch(systemThemeChanged('dark'));
  store.dispatch(themeToggled());
  store.dispatch(systemThemeChanged('dark'));
  expect(loadState().settings).toMatchObject({ theme: 'light', themeChosen: true });
  stop();
});
