import { CircleCheck, ReceiptText } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppSelector } from '@/app/hooks';
import { paths } from '@/app/paths';
import { ButtonLink } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { AddressDetails } from '@/features/addresses/AddressDetails';
import { Receipt } from '@/features/cart/Receipt';
import type { Order } from '@/features/orders/ordersSlice';
import styles from './OrderCompletePage.module.scss';

function OrderDetails({ order }: { order: Order }) {
  const { t, i18n } = useTranslation();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const placedAt = new Intl.DateTimeFormat(i18n.language, {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date(order.placedAt));

  // Basılan düğme yok oldu; ekran okuyucu sonucu başlıktan duysun.
  useEffect(() => headingRef.current?.focus(), []);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <CircleCheck size={48} strokeWidth={1.5} aria-hidden />
        <h1 ref={headingRef} tabIndex={-1}>
          {t('order.title')}
        </h1>
        <p>{t('order.number', { id: order.id })}</p>
        <p>
          <time dateTime={order.placedAt}>{placedAt}</time>
        </p>
      </header>
      <section className={styles.panel} aria-labelledby="order-address">
        <h2 id="order-address">{t('addresses.title')}</h2>
        <AddressDetails address={order.address} />
      </section>
      <Receipt title={t('checkout.items')} items={order.items}>
        <ButtonLink to={paths.products} fullWidth>
          {t('order.continue')}
        </ButtonLink>
        <p className={styles.note}>{t('order.demoNote')}</p>
      </Receipt>
    </div>
  );
}

/** Son siparişi gösterir; kayıtlı olduğu için sayfa yenilense de kaybolmaz. */
export function OrderCompletePage() {
  const { t } = useTranslation();
  const order = useAppSelector((state) => state.orders.last);

  return (
    <>
      <title>{`${order ? t('order.title') : t('order.emptyTitle')} · ${t('common.appName')}`}</title>
      {order ? (
        <OrderDetails order={order} />
      ) : (
        <EmptyState
          heading="h1"
          icon={ReceiptText}
          title={t('order.emptyTitle')}
          text={t('order.emptyText')}
          action={<ButtonLink to={paths.products}>{t('common.browseProducts')}</ButtonLink>}
        />
      )}
    </>
  );
}
