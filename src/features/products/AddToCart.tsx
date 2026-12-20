import { ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppSelector } from '@/app/hooks';
import { Button } from '@/components/Button';
import { QuantityStepper } from '@/components/QuantityStepper';
import { selectCartQuantity } from '@/features/cart/cartSlice';
import styles from './AddToCart.module.scss';
import type { Product } from './types';
import { useProductActions } from './useProductActions';

/** Miktar seçici ve sepete ekleme düğmesi; kartta ve detay sayfasında ortak. */
export function AddToCart({ product }: { product: Product }) {
  const { t } = useTranslation();
  const { addToCart } = useProductActions(product);
  const inCart = useAppSelector((state) => selectCartQuantity(state, product.id));
  const [quantity, setQuantity] = useState(1);

  const { title, stock } = product;
  // Sepettekiyle birlikte stok aşılamaz.
  const remaining = Math.max(0, stock - inCart);
  const selected = Math.min(quantity, Math.max(1, remaining));

  let addLabel = t('products.addToCart');
  if (stock < 1) addLabel = t('products.outOfStock');
  else if (remaining < 1) addLabel = t('products.maxInCart');

  return (
    <div className={styles.actions}>
      <QuantityStepper
        value={selected}
        max={remaining}
        label={t('quantity.label', { title })}
        onChange={setQuantity}
      />
      <Button
        className={styles.add}
        disabled={remaining < 1}
        onClick={() => {
          addToCart(selected);
          setQuantity(1);
        }}
      >
        <ShoppingCart size={18} aria-hidden />
        {addLabel}
      </Button>
    </div>
  );
}
