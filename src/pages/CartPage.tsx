import { ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppSelector } from '@/app/hooks';
import { paths } from '@/app/paths';
import { ButtonLink } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { PageHeader } from '@/components/PageHeader';
import { CartLine } from '@/features/cart/CartLine';
import { selectCartCount, selectCartItems } from '@/features/cart/cartSlice';
import { CartSummary } from '@/features/cart/CartSummary';
import { RemoveFromCartDialog } from '@/features/cart/RemoveFromCartDialog';
import { CheckoutSteps } from '@/features/orders/CheckoutSteps';
import type { Product } from '@/features/products/types';
import styles from './CartPage.module.scss';

export function CartPage() {
  const { t } = useTranslation();
  const items = useAppSelector(selectCartItems);
  const count = useAppSelector(selectCartCount);
  const [removing, setRemoving] = useState<Product | null>(null);

  return (
    <>
      <PageHeader
        title={t('cart.title')}
        note={count > 0 ? t('products.count', { count }) : undefined}
      />
      <CheckoutSteps current="stepCart" />
      {items.length > 0 ? (
        <div className={styles.layout}>
          <ul className={styles.lines}>
            {items.map((item) => (
              <CartLine key={item.product.id} item={item} onRemove={setRemoving} />
            ))}
          </ul>
          <CartSummary />
        </div>
      ) : (
        <EmptyState
          icon={ShoppingCart}
          title={t('cart.emptyTitle')}
          text={t('cart.emptyText')}
          action={<ButtonLink to={paths.products}>{t('common.browseProducts')}</ButtonLink>}
        />
      )}
      {removing && <RemoveFromCartDialog product={removing} onClose={() => setRemoving(null)} />}
    </>
  );
}
