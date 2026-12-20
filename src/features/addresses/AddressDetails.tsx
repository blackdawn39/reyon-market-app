import { useTranslation } from 'react-i18next';
import { formatPhone } from '@/utils/phone';
import styles from './AddressDetails.module.scss';
import type { Address } from './addressesSlice';

export function AddressDetails({ address }: { address: Address }) {
  const { t } = useTranslation();
  return (
    <span className={styles.details}>
      <strong>
        {address.firstName} {address.lastName}
      </strong>
      <span>{address.addressLine}</span>
      {address.doorNumber && <span>{t('addresses.door', { number: address.doorNumber })}</span>}
      <span>
        {address.district} / {address.city}
      </span>
      <span>{formatPhone(address.phone)}</span>
    </span>
  );
}
