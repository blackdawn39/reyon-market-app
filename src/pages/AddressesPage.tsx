import { useTranslation } from 'react-i18next';
import { useAppSelector } from '@/app/hooks';
import { paths } from '@/app/paths';
import { ButtonLink } from '@/components/Button';
import { PageHeader } from '@/components/PageHeader';
import { AddressForm } from '@/features/addresses/AddressForm';
import { AddressList } from '@/features/addresses/AddressList';
import { selectDeliveryAddress } from '@/features/addresses/addressesSlice';
import { selectCartCount } from '@/features/cart/cartSlice';
import { CheckoutSteps } from '@/features/orders/CheckoutSteps';
import styles from './AddressesPage.module.scss';

export function AddressesPage() {
  const { t } = useTranslation();
  const canCheckout = useAppSelector(
    (state) => selectCartCount(state) > 0 && selectDeliveryAddress(state) !== undefined,
  );

  return (
    <>
      <PageHeader title={t('addresses.title')} />
      <CheckoutSteps current="stepAddress" />
      <div className={styles.layout}>
        <section aria-labelledby="saved-addresses">
          <h2 id="saved-addresses">{t('addresses.saved')}</h2>
          <AddressList />
          {canCheckout && (
            <ButtonLink to={paths.checkout} fullWidth className={styles.next}>
              {t('addresses.toCheckout')}
            </ButtonLink>
          )}
        </section>
        <section className={styles.panel} aria-labelledby="new-address">
          <h2 id="new-address">{t('addresses.newAddress')}</h2>
          <AddressForm />
        </section>
      </div>
    </>
  );
}
