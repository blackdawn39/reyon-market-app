import { MapPinOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { paths } from '@/app/paths';
import { ButtonLink } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';

export function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <>
      <title>{`${t('notFound.title')} · ${t('common.appName')}`}</title>
      <EmptyState
        heading="h1"
        icon={MapPinOff}
        title={t('notFound.title')}
        text={t('notFound.text')}
        action={<ButtonLink to={paths.products}>{t('common.browseProducts')}</ButtonLink>}
      />
    </>
  );
}
