import { useTranslation } from 'react-i18next';
import { useAppSelector } from '@/app/hooks';
import { paths } from '@/app/paths';
import { ButtonLink } from '@/components/Button';
import { selectCartItems } from './cartSlice';
import { Receipt } from './Receipt';

/** Sepetle birlikte anında güncellenen özet. */
export function CartSummary() {
  const { t } = useTranslation();
  const items = useAppSelector(selectCartItems);

  return (
    <Receipt title={t('cart.summary')} items={items}>
      <ButtonLink to={paths.addresses} fullWidth>
        {t('cart.toAddress')}
      </ButtonLink>
    </Receipt>
  );
}
