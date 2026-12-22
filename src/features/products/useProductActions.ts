import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppStore } from '@/app/hooks';
import { addedToCart } from '@/features/cart/cartSlice';
import {
  addedToFavorites,
  favoriteRestored,
  removedFromFavorites,
  selectFavorites,
} from '@/features/favorites/favoritesSlice';
import { toastShown } from '@/features/toast/toastSlice';
import { keepFocus } from '@/utils/keepFocus';
import type { Product } from './types';

/** Ürün kartındaki işlemleri kullanıcı bildirimiyle birlikte yürütür. */
export function useProductActions(product: Product) {
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const { t } = useTranslation();
  const { title } = product;

  return {
    addToCart(quantity: number) {
      dispatch(addedToCart({ product, quantity }));
      dispatch(toastShown(t('toast.addedToCart', { title })));
    },
    setFavorite(favorite: boolean) {
      if (favorite) {
        dispatch(addedToFavorites(product));
        dispatch(toastShown(t('toast.addedToFavorites', { title })));
      } else {
        // Abonelik yerine anlık okuma: favoriler değişince tüm kartlar yeniden çizilmesin.
        const index = selectFavorites(store.getState()).findIndex((item) => item.id === product.id);
        const undo = favoriteRestored({ product, index });
        // Favoriler ekranında kart da düğmesiyle birlikte kalkar.
        const restoreFocus = keepFocus();
        dispatch(removedFromFavorites(product.id));
        dispatch(toastShown(t('toast.removedFromFavorites', { title }), { undo }));
        restoreFocus();
      }
    },
  };
}
