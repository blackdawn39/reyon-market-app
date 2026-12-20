import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Button } from '@/components/Button';
import { Dialog } from '@/components/Dialog';
import { addedToFavorites, selectIsFavorite } from '@/features/favorites/favoritesSlice';
import type { Product } from '@/features/products/types';
import { toastShown } from '@/features/toast/toastSlice';
import { removedFromCart } from './cartSlice';
import styles from './RemoveFromCartDialog.module.scss';

interface RemoveFromCartDialogProps {
  product: Product;
  onClose: () => void;
}

export function RemoveFromCartDialog({ product, onClose }: RemoveFromCartDialogProps) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const isFavorite = useAppSelector((state) => selectIsFavorite(state, product.id));
  const { title } = product;

  const remove = () => {
    dispatch(removedFromCart(product.id));
    dispatch(toastShown(t('toast.removedFromCart', { title })));
    onClose();
  };

  const moveToFavorites = () => {
    dispatch(addedToFavorites(product));
    dispatch(removedFromCart(product.id));
    dispatch(toastShown(t('toast.movedToFavorites', { title })));
    onClose();
  };

  return (
    <Dialog title={t('cart.removeQuestion')} onClose={onClose}>
      <p className={styles.product}>{title}</p>
      <div className={styles.actions}>
        <Button variant="danger" fullWidth onClick={remove}>
          {t('cart.removeConfirm')}
        </Button>
        {/* Ürün zaten favorideyse ikinci seçeneğin anlamı yok. */}
        {!isFavorite && (
          <Button variant="secondary" fullWidth onClick={moveToFavorites}>
            {t('cart.removeAndFavorite')}
          </Button>
        )}
      </div>
    </Dialog>
  );
}
