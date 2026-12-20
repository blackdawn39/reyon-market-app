import { useId, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useFormatPrice } from '@/utils/useFormatPrice';
import { totalOf, type CartItem } from './cartSlice';
import styles from './Receipt.module.scss';

interface ReceiptProps {
  title: string;
  items: CartItem[];
  /** Fiş bir h2 bölümünün içindeyse h3. */
  heading?: 'h2' | 'h3';
  /** Toplamın altındaki düğme ve notlar. */
  children?: ReactNode;
}

/** Market fişi görünümünde ürün dökümü; sepet, sipariş özeti ve onay ekranında ortak. */
export function Receipt({ title, items, heading: Heading = 'h2', children }: ReceiptProps) {
  const { t } = useTranslation();
  const formatPrice = useFormatPrice();
  const titleId = useId();

  return (
    <section className={styles.receipt} aria-labelledby={titleId}>
      <Heading id={titleId}>{title}</Heading>
      <ul className={styles.lines}>
        {items.map(({ product, quantity }) => (
          <li key={product.id}>
            <span>
              {quantity} × {product.title}
            </span>
            <span>{formatPrice(product.price * quantity)}</span>
          </li>
        ))}
      </ul>
      <p className={styles.total} aria-live="polite">
        <span>{t('cart.total')}</span>
        <strong>{formatPrice(totalOf(items))}</strong>
      </p>
      {children}
    </section>
  );
}
