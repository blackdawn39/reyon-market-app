import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './PageHeader.module.scss';

interface PageHeaderProps {
  title: string;
  /** Başlığın yanındaki kısa bilgi, örneğin ürün sayısı. */
  note?: string;
  action?: ReactNode;
}

/** Sayfa başlığını ve tarayıcı sekmesinin adını birlikte ayarlar. */
export function PageHeader({ title, note, action }: PageHeaderProps) {
  const { t } = useTranslation();
  return (
    <div className={styles.header}>
      <title>{`${title} · ${t('common.appName')}`}</title>
      <h1>{title}</h1>
      {note && (
        <p className={styles.note} aria-live="polite">
          {note}
        </p>
      )}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
