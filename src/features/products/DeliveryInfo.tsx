import { ShieldCheck, Truck, Undo2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import styles from './DeliveryInfo.module.scss';
import { useGetProductDetailsQuery } from './productsApi';
import type { Product } from './types';
import { useApiText } from './useApiText';

/** Kargo, garanti ve iade koşulları. Uygulamada eklenen ürünlerde bu bilgiler yoktur. */
export function DeliveryInfo({ product }: { product: Product }) {
  const { t } = useTranslation();
  const apiText = useApiText();
  const { data, isLoading } = useGetProductDetailsQuery(product.id, { skip: product.isLocal });

  // Bilgi gelince altındaki açıklama kaymasın.
  if (isLoading) return <div className={styles.skeleton} aria-hidden />;

  const rows = [
    { icon: Truck, label: t('productDetail.shipping'), text: data?.shippingInformation },
    { icon: ShieldCheck, label: t('productDetail.warranty'), text: data?.warrantyInformation },
    { icon: Undo2, label: t('productDetail.returns'), text: data?.returnPolicy },
  ].filter(({ text }) => text);
  if (rows.length === 0) return null;

  return (
    <dl className={styles.list}>
      {rows.map(({ icon: Icon, label, text }) => (
        <div key={label}>
          <Icon size={20} aria-hidden />
          <dt>{label}</dt>
          <dd>{apiText(text!)}</dd>
        </div>
      ))}
    </dl>
  );
}
