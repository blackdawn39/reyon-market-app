import { useTranslation } from 'react-i18next';
import { useAppDispatch } from '@/app/hooks';
import { Button } from '@/components/Button';
import { Dialog } from '@/components/Dialog';
import { toastShown } from '@/features/toast/toastSlice';
import { useIsMounted } from '@/utils/useIsMounted';
import styles from './ProductDialogs.module.scss';
import { useDeleteProductMutation } from './productsApi';
import type { Product } from './types';

interface DeleteProductDialogProps {
  product: Product;
  onClose: () => void;
}

export function DeleteProductDialog({ product, onClose }: DeleteProductDialogProps) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const [deleteProduct, { isLoading, isError }] = useDeleteProductMutation();

  const isMounted = useIsMounted();

  const confirm = async () => {
    const result = await deleteProduct(product);
    if (result.error) {
      // Pencere açıksa hata içinde görünür.
      if (!isMounted()) dispatch(toastShown(t('toast.deleteFailed'), { tone: 'error' }));
      return;
    }
    dispatch(toastShown(t('toast.productDeleted', { title: product.title })));
    if (isMounted()) onClose();
  };

  return (
    <Dialog title={t('products.deleteQuestion', { title: product.title })} onClose={onClose}>
      <p>{t('products.deleteHint')}</p>
      {isError && (
        <p role="alert" className={styles.error}>
          {t('toast.deleteFailed')}
        </p>
      )}
      <div className={styles.actions}>
        <Button variant="secondary" onClick={onClose}>
          {t('common.cancel')}
        </Button>
        <Button variant="danger" disabled={isLoading} onClick={confirm}>
          {t('products.delete')}
        </Button>
      </div>
    </Dialog>
  );
}
