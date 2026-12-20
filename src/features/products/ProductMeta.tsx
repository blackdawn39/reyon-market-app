import { Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAppSelector } from '@/app/hooks';
import { selectCartQuantity } from '@/features/cart/cartSlice';
import styles from './ProductMeta.module.scss';
import type { Product } from './types';

/** Puan ve sepetteki adet. */
export function ProductMeta({ product: { id, rating } }: { product: Product }) {
  const { t, i18n } = useTranslation();
  const inCart = useAppSelector((state) => selectCartQuantity(state, id));

  const ratingText = rating.toLocaleString(i18n.language);

  return (
    <div className={styles.meta}>
      {rating > 0 && (
        <span className={styles.rating}>
          <Star size={14} fill="currentColor" aria-hidden />
          <span aria-hidden>{ratingText}</span>
          <span className={styles.srOnly}>{t('products.rating', { rating: ratingText })}</span>
        </span>
      )}
      {inCart > 0 && (
        <span className={styles.inCart}>{t('products.inCart', { count: inCart })}</span>
      )}
    </div>
  );
}
