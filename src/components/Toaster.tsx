import clsx from 'clsx';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { toastDismissed, type ToastData } from '@/features/toast/toastSlice';
import { keepFocus } from '@/utils/keepFocus';
import styles from './Toaster.module.scss';

const VISIBLE_MS = 3500;
/** Geri al düğmesine yetişmek için daha uzun. */
const VISIBLE_WITH_UNDO_MS = 8000;

function Toast({ toast: { message, tone, undo } }: { toast: ToastData }) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  // Fare ya da klavye odağı üzerindeyken kapanmaz.
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const paused = hovered || focused;

  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(
      () => dispatch(toastDismissed()),
      undo ? VISIBLE_WITH_UNDO_MS : VISIBLE_MS,
    );
    return () => clearTimeout(timer);
  }, [paused, undo, dispatch]);

  return (
    <div
      className={clsx(styles.toast, tone === 'error' && styles.error)}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      <p>{message}</p>
      {undo && (
        <button
          type="button"
          className={styles.undo}
          onClick={() => {
            const restoreFocus = keepFocus();
            dispatch(undo);
            dispatch(toastDismissed());
            restoreFocus();
          }}
        >
          {t('common.undo')}
        </button>
      )}
    </div>
  );
}

export function Toaster() {
  const toast = useAppSelector((state) => state.toast.current);
  return (
    // Canlı bölge hep DOM'da durur; sonradan eklenirse ekran okuyucular ilk mesajı kaçırır.
    <div className={styles.region} role="status">
      {toast && <Toast key={toast.id} toast={toast} />}
    </div>
  );
}
