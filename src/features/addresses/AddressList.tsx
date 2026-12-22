import { MapPin, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { EmptyState } from '@/components/EmptyState';
import { IconButton } from '@/components/IconButton';
import { toastShown } from '@/features/toast/toastSlice';
import { keepFocus } from '@/utils/keepFocus';
import { AddressDetails } from './AddressDetails';
import { addressRemoved, addressRestored, addressSelected } from './addressesSlice';
import styles from './AddressList.module.scss';

export function AddressList() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { items, selectedId } = useAppSelector((state) => state.addresses);

  if (items.length === 0) {
    return (
      <EmptyState icon={MapPin} title={t('addresses.emptyTitle')} text={t('addresses.emptyText')} />
    );
  }

  return (
    <ul className={styles.list}>
      {items.map((address, index) => {
        const name = `${address.firstName} ${address.lastName}`;
        return (
          <li key={address.id} className={styles.address}>
            <label>
              <input
                type="radio"
                name="delivery-address"
                checked={address.id === selectedId}
                onChange={() => dispatch(addressSelected(address.id))}
              />
              <AddressDetails address={address} />
            </label>
            <IconButton
              label={t('addresses.removeNamed', { name })}
              onClick={() => {
                const restoreFocus = keepFocus();
                dispatch(addressRemoved(address.id));
                const selected = address.id === selectedId;
                const undo = addressRestored({ address, index, selected });
                dispatch(toastShown(t('toast.addressRemoved'), { undo }));
                restoreFocus();
              }}
            >
              <Trash2 size={18} aria-hidden />
            </IconButton>
          </li>
        );
      })}
    </ul>
  );
}
