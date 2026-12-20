import { Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useAppDispatch } from '@/app/hooks';
import { productPath } from '@/app/paths';
import { IconButton } from '@/components/IconButton';
import { ProductImage } from '@/components/ProductImage';
import { QuantityStepper } from '@/components/QuantityStepper';
import type { Product } from '@/features/products/types';
import { useFormatPrice } from '@/utils/useFormatPrice';
import styles from './CartLine.module.scss';
import { quantityChanged, type CartItem } from './cartSlice';

interface CartLineProps {
  item: CartItem;
  onRemove: (product: Product) => void;
}

export function CartLine({ item: { product, quantity }, onRemove }: CartLineProps) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const formatPrice = useFormatPrice();
  const { id, title, price, stock } = product;

  return (
    <li className={styles.line}>
      {/* Başlıktaki bağlantının tekrarı; klavye ve ekran okuyucu iki kez uğramasın. */}
      <Link to={productPath(id)} tabIndex={-1} aria-hidden className={styles.image}>
        <ProductImage src={product.thumbnail} className={styles.photo} />
      </Link>
      <div className={styles.info}>
        <h2>
          <Link to={productPath(id)}>{title}</Link>
        </h2>
        <p>{t('cart.unitPrice', { price: formatPrice(price) })}</p>
      </div>
      <QuantityStepper
        value={quantity}
        min={0}
        max={stock}
        label={t('quantity.label', { title })}
        // Son adet de azaltılırsa ürün sessizce silinmez, onay sorulur.
        onChange={(next) =>
          next === 0 ? onRemove(product) : dispatch(quantityChanged({ id, quantity: next }))
        }
      />
      <strong className={styles.total}>{formatPrice(price * quantity)}</strong>
      <IconButton
        className={styles.remove}
        label={t('cart.removeNamed', { title })}
        onClick={() => onRemove(product)}
      >
        <Trash2 size={18} aria-hidden />
      </IconButton>
    </li>
  );
}
