import { createListenerMiddleware } from '@reduxjs/toolkit';
import { productsApi } from '@/features/products/productsApi';
import { toastShown } from '@/features/toast/toastSlice';
import { i18n } from '@/i18n';
import type { CartState } from './cartSlice';

type WithCart = { cart: CartState };

const list = (titles: string[]) =>
  new Intl.ListFormat(i18n.language, { type: 'conjunction' }).format(titles);

/**
 * Liste gelince sepet güncel fiyat ve stokla yenilenir. Kullanıcı habersiz kalmasın:
 * çıkan, fiyatı ya da adedi değişen ürünler bildirilir.
 */
export const cartChanges = createListenerMiddleware();

cartChanges.startListening({
  matcher: productsApi.endpoints.getProducts.matchFulfilled,
  effect: (_action, api) => {
    const before = (api.getOriginalState() as WithCart).cart.items;
    const after = new Map(
      (api.getState() as WithCart).cart.items.map((item) => [item.product.id, item]),
    );

    const removed: string[] = [];
    const changed: string[] = [];
    before.forEach(({ product, quantity }) => {
      const now = after.get(product.id);
      if (!now) removed.push(product.title);
      else if (now.product.price !== product.price || now.quantity !== quantity) {
        changed.push(now.product.title);
      }
    });

    const messages = [
      removed.length > 0 && i18n.t('toast.cartRemoved', { titles: list(removed) }),
      changed.length > 0 && i18n.t('toast.cartUpdated', { titles: list(changed) }),
    ].filter(Boolean);
    if (messages.length > 0) api.dispatch(toastShown(messages.join(' '), { tone: 'error' }));
  },
});
