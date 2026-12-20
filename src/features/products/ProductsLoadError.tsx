import { CloudOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button';
import { EmptyState, type EmptyStateProps } from '@/components/EmptyState';

interface ProductsLoadErrorProps extends Pick<EmptyStateProps, 'heading'> {
  onRetry: () => void;
}

export function ProductsLoadError({ onRetry, heading }: ProductsLoadErrorProps) {
  const { t } = useTranslation();
  return (
    <EmptyState
      heading={heading}
      icon={CloudOff}
      title={t('products.errorTitle')}
      text={t('products.errorText')}
      action={<Button onClick={onRetry}>{t('common.retry')}</Button>}
    />
  );
}
