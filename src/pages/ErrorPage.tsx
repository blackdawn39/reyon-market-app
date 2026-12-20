import { TriangleAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';

/** Beklenmeyen hatalar ve indirilemeyen sayfa parçaları için; üst menü ekranda kalır. */
export function ErrorPage() {
  const { t } = useTranslation();
  return (
    <>
      <title>{`${t('error.title')} · ${t('common.appName')}`}</title>
      <EmptyState
        heading="h1"
        icon={TriangleAlert}
        title={t('error.title')}
        text={t('error.text')}
        // İndirilemeyen parça bellekte hatalı kalır; yalnızca tam yenileme düzeltir.
        action={<Button onClick={() => window.location.reload()}>{t('error.reload')}</Button>}
      />
    </>
  );
}
