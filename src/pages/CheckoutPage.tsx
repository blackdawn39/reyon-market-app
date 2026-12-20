import { MapPin, ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { paths } from '@/app/paths';
import { Button, ButtonLink } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { PageHeader } from '@/components/PageHeader';
import { AddressDetails } from '@/features/addresses/AddressDetails';
import { selectDeliveryAddress } from '@/features/addresses/addressesSlice';
import { selectCartItems } from '@/features/cart/cartSlice';
import { Receipt } from '@/features/cart/Receipt';
import { CheckoutSteps } from '@/features/orders/CheckoutSteps';
import { orderPlaced } from '@/features/orders/ordersSlice';
import { useGetProductsQuery } from '@/features/products/productsApi';
import styles from './CheckoutPage.module.scss';

export function CheckoutPage() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const items = useAppSelector(selectCartItems);
  const address = useAppSelector(selectDeliveryAddress);
  const [placed, setPlaced] = useState(false);
  // Sepet, liste gelince güncel fiyat ve stokla yenilenir; ondan önce eski kopyayla
  // sipariş verilmesin.
  const { isSuccess: isCartFresh, isError, isFetching, refetch } = useGetProductsQuery();

  // Sipariş sepeti boşaltır; onay ekranı gelene kadar "Sepetiniz boş" görünmesin.
  if (placed) return null;

  let content;
  if (items.length === 0) {
    content = (
      <EmptyState
        icon={ShoppingCart}
        title={t('cart.emptyTitle')}
        text={t('cart.emptyText')}
        action={<ButtonLink to={paths.products}>{t('common.browseProducts')}</ButtonLink>}
      />
    );
  } else if (!address) {
    content = (
      <EmptyState
        icon={MapPin}
        title={t('checkout.noAddressTitle')}
        text={t('checkout.noAddressText')}
        action={<ButtonLink to={paths.addresses}>{t('cart.toAddress')}</ButtonLink>}
      />
    );
  } else {
    const placeOrder = () => {
      setPlaced(true);
      dispatch(orderPlaced({ items, address }));
      // replace: geri tuşu verilmiş siparişin özetine dönmesin.
      void navigate(paths.orderComplete, { replace: true });
    };
    content = (
      <div className={styles.layout}>
        <section className={styles.panel} aria-labelledby="checkout-address">
          <div className={styles.panelHeader}>
            <h2 id="checkout-address">{t('addresses.title')}</h2>
            <Link to={paths.addresses} aria-label={t('checkout.changeAddress')}>
              {t('checkout.change')}
            </Link>
          </div>
          <AddressDetails address={address} />
        </section>
        <Receipt title={t('checkout.items')} items={items}>
          <Button fullWidth disabled={!isCartFresh} onClick={placeOrder}>
            {isCartFresh ? t('checkout.placeOrder') : t('checkout.checkingPrices')}
          </Button>
          {!isCartFresh && isError && !isFetching && (
            <div role="alert" className={styles.error}>
              <p>{t('checkout.pricesFailed')}</p>
              <Button variant="secondary" fullWidth onClick={() => void refetch()}>
                {t('common.retry')}
              </Button>
            </div>
          )}
          <p className={styles.note}>{t('checkout.demoNote')}</p>
          <Link to={paths.cart} className={styles.back}>
            {t('checkout.backToCart')}
          </Link>
        </Receipt>
      </div>
    );
  }

  return (
    <>
      <PageHeader title={t('checkout.title')} />
      <CheckoutSteps current="stepConfirm" />
      {content}
    </>
  );
}
