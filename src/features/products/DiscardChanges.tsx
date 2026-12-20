import { useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button';
import styles from './ProductDialogs.module.scss';

interface DiscardChangesProps {
  onKeepEditing: () => void;
  onDiscard: () => void;
}

/** Kaydedilmemiş değişiklik varken form düğmelerinin yerine geçen soru. */
export function DiscardChanges({ onKeepEditing, onDiscard }: DiscardChangesProps) {
  const { t } = useTranslation();
  const ref = useRef<HTMLDivElement>(null);

  // Odak güvenli seçeneğe gelir, düzenlemeye dönülünce eski yerine gider.
  useLayoutEffect(() => {
    const previous = document.activeElement;
    ref.current?.querySelector('button')?.focus();
    return () => {
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, []);

  return (
    <div ref={ref} className={styles.discard} role="alert">
      <p>{t('productForm.unsaved')}</p>
      <div className={styles.actions}>
        <Button variant="secondary" onClick={onKeepEditing}>
          {t('productForm.keepEditing')}
        </Button>
        <Button variant="danger" onClick={onDiscard}>
          {t('productForm.discard')}
        </Button>
      </div>
    </div>
  );
}
