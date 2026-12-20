import type { Address } from '@/features/addresses/addressesSlice';
import type { CartItem } from '@/features/cart/cartSlice';
import type { Order } from '@/features/orders/ordersSlice';
import type { Product } from '@/features/products/types';
import { stateSynced, type AppStore, type PersistedState } from './store';

/** index.html içindeki tema betiği de bu anahtarı okur. */
const STORAGE_KEY = 'reyon-market';

const systemTheme = () =>
  window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

const isProduct = (value?: Partial<Product> | null) =>
  typeof value?.id === 'number' &&
  typeof value.title === 'string' &&
  typeof value.category === 'string' &&
  typeof value.price === 'number' &&
  typeof value.rating === 'number' &&
  typeof value.stock === 'number';

const isCartItem = (value?: Partial<CartItem> | null) =>
  isProduct(value?.product) && Number.isInteger(value?.quantity) && value!.quantity! > 0;

const isAddress = (value?: Partial<Address> | null) =>
  typeof value?.id === 'string' && typeof value.phone === 'string';

const isOrder = (value?: Partial<Order> | null) =>
  typeof value?.id === 'string' &&
  !Number.isNaN(Date.parse(value.placedAt ?? '')) &&
  Array.isArray(value.items) &&
  value.items.every(isCartItem) &&
  isAddress(value.address);

/** Kayıt yoksa ya da bozuksa ilgili dilim varsayılan durumuyla başlar. */
export function loadState(): Partial<PersistedState> {
  let saved: Partial<PersistedState> = {};
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') ?? {};
  } catch {
    // Okunamayan kayıt yok sayılır.
  }

  const { addresses, cart, favorites, orders, settings } = saved;
  const themeChosen =
    settings?.themeChosen !== false && (settings?.theme === 'light' || settings?.theme === 'dark');
  return {
    // Tek bir bozuk satır uygulamayı her açılışta çökertmesin.
    ...(Array.isArray(addresses?.items) && {
      addresses: { ...addresses, items: addresses.items.filter(isAddress) },
    }),
    ...(Array.isArray(cart?.items) && { cart: { items: cart.items.filter(isCartItem) } }),
    ...(Array.isArray(favorites?.items) && {
      favorites: { items: favorites.items.filter(isProduct) },
    }),
    ...(Array.isArray(orders?.items) && { orders: { items: orders.items.filter(isOrder) } }),
    settings: {
      theme: themeChosen ? settings!.theme! : systemTheme(),
      themeChosen,
      language: settings?.language === 'en' ? 'en' : 'tr',
    },
  };
}

/**
 * Sepet, favori, adres, sipariş veya ayar değiştiğinde localStorage'a yazar ve diğer
 * sekmelerin yazdıklarını alır; yoksa eski sekme yenisinin sepetini ezerdi.
 */
export function persistStore(store: AppStore) {
  let previous = store.getState();
  let syncing = false;
  store.subscribe(() => {
    const state = store.getState();
    const { addresses, cart, favorites, orders, settings } = state;
    const unchanged =
      previous.addresses === addresses &&
      previous.cart === cart &&
      previous.favorites === favorites &&
      previous.orders === orders &&
      previous.settings === settings;
    previous = state;
    if (unchanged || syncing) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ addresses, cart, favorites, orders, settings }),
      );
    } catch {
      // Gizli sekme veya dolu kota: uygulama kayıt olmadan çalışmaya devam eder.
    }
  });

  const sync = () => {
    syncing = true;
    store.dispatch(stateSynced(loadState()));
    syncing = false;
  };
  const syncFromOtherTab = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY && event.newValue) sync();
  };
  // Geri tuşuyla bellekten dönen sayfa, o sırada yazılanların olayını almamıştır.
  const syncFromBackCache = (event: PageTransitionEvent) => {
    if (event.persisted) sync();
  };
  window.addEventListener('storage', syncFromOtherTab);
  window.addEventListener('pageshow', syncFromBackCache);
  return () => {
    window.removeEventListener('storage', syncFromOtherTab);
    window.removeEventListener('pageshow', syncFromBackCache);
  };
}
