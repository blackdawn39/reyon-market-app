import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { useFormatPrice } from '@/utils/useFormatPrice';
import { getDiscount } from './getDiscount';
import styles from './ProductPrice.module.scss';
import type { Product } from './types';

interface ProductPriceProps {
  product: Product;
  large?: boolean;
}

/** Sarı fiyat etiketi; indirim varsa üstünde eski fiyat ve oran. */
export function ProductPrice({ product, large }: ProductPriceProps) {
  const { t, i18n } = useTranslation();
  const formatPrice = useFormatPrice();
  const discount = getDiscount(product);

  return (
    <div className={clsx(styles.price, large && styles.large)}>
      {discount && (
        <p className={styles.discount}>
          <span className={styles.srOnly}>{t('products.oldPrice')}</span>
          <del>{formatPrice(discount.oldPrice)}</del>
          <span className={styles.rate}>
            {discount.rate.toLocaleString(i18n.language, { style: 'percent' })}
            <span className={styles.srOnly}> {t('products.discount')}</span>
          </span>
        </p>
      )}
      <span className={styles.tag}>{formatPrice(product.price)}</span>
    </div>
  );
}
