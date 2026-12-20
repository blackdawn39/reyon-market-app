import { ChevronDown, ReceiptText } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAppSelector } from '@/app/hooks';
import { paths } from '@/app/paths';
import { ButtonLink } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { PageHeader } from '@/components/PageHeader';
import { AddressDetails } from '@/features/addresses/AddressDetails';
import { countOf, totalOf } from '@/features/cart/cartSlice';
import { Receipt } from '@/features/cart/Receipt';
import { selectOrders, type Order } from '@/features/orders/ordersSlice';
import { useFormatDateTime } from '@/utils/useFormatDateTime';
import { useFormatPrice } from '@/utils/useFormatPrice';
import styles from './OrdersPage.module.scss';

function OrderCard({ order: { id, placedAt, items, address } }: { order: Order }) {
  const { t } = useTranslation();
  const formatPrice = useFormatPrice();
  const formatDateTime = useFormatDateTime();

  return (
    <details className={styles.order}>
      <summary>
        <div className={styles.info}>
          <h2>
            <time dateTime={placedAt}>{formatDateTime(placedAt)}</time>
          </h2>
          <p>{t('order.number', { id })}</p>
        </div>
        <p className={styles.total}>
          <strong>{formatPrice(totalOf(items))}</strong>
          <span>{t('products.count', { count: countOf(items) })}</span>
        </p>
        <ChevronDown size={20} aria-hidden />
      </summary>
      <div className={styles.body}>
        <section>
          <h3>{t('addresses.title')}</h3>
          <AddressDetails address={address} />
        </section>
        <Receipt title={t('checkout.items')} items={items} heading="h3" />
      </div>
    </details>
  );
}

/** Bu tarayıcıda verilen siparişler, en yenisi üstte. */
export function OrdersPage() {
  const { t } = useTranslation();
  const orders = useAppSelector(selectOrders);

  return (
    <>
      <PageHeader title={t('order.listTitle')} />
      {orders.length > 0 ? (
        <>
          <ul className={styles.list}>
            {orders.map((order) => (
              <li key={order.id}>
                <OrderCard order={order} />
              </li>
            ))}
          </ul>
          <p className={styles.note}>{t('order.listNote')}</p>
        </>
      ) : (
        <EmptyState
          icon={ReceiptText}
          title={t('order.emptyTitle')}
          text={t('order.emptyText')}
          action={<ButtonLink to={paths.products}>{t('common.browseProducts')}</ButtonLink>}
        />
      )}
    </>
  );
}
