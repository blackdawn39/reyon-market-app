import { X } from 'lucide-react';
import { useId, useLayoutEffect, useRef, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { keepFocus } from '@/utils/keepFocus';
import styles from './Dialog.module.scss';
import { IconButton } from './IconButton';

interface DialogProps {
  title: string;
  children: ReactNode;
  onClose: () => void;
  /** Formlarda kapalı: yanlış bir tıklama yazılanları silmesin. */
  closeOnBackdrop?: boolean;
}

/**
 * Yerel <dialog> üzerine kurulu modal. Odak hapsi, Esc ile kapanma ve
 * odağın açan düğmeye dönmesi tarayıcıdan gelir. Açmak için koşullu render edin.
 */
export function Dialog({ title, children, onClose, closeOnBackdrop = true }: DialogProps) {
  const { t } = useTranslation();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // Layout effect: temizlik, öğe DOM'dan çıkmadan çalışmalı ki odak geri dönebilsin.
  useLayoutEffect(() => {
    const dialog = ref.current;
    // Pencerede onaylanan silme, odağın döneceği düğmeyi de kaldırmış olabilir.
    const restoreFocus = keepFocus();
    dialog?.showModal();
    return () => {
      dialog?.close();
      restoreFocus();
    };
  }, []);

  return (
    // Klavye karşılığı Esc'tir; fare olayı yalnızca arka plan tıklaması için.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={() => {
        const dialog = ref.current;
        // StrictMode'daki kapat-aç döngüsünün gecikmeli olayını yok say.
        if (!dialog || dialog.open) return;
        // Chrome art arda ikinci Esc'i engelletmez. Pencereyi geri aç; kapanıp
        // kapanmayacağına onClose karar versin, form sormadan kaybolmasın.
        dialog.showModal();
        onClose();
      }}
      onClick={(event) => {
        if (closeOnBackdrop && event.target === ref.current) onClose();
      }}
    >
      <div className={styles.content}>
        <header className={styles.header}>
          <h2 id={titleId}>{title}</h2>
          <IconButton label={t('common.close')} onClick={onClose}>
            <X size={20} aria-hidden />
          </IconButton>
        </header>
        {children}
      </div>
    </dialog>
  );
}
