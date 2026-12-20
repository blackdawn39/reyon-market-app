import { Ellipsis, Pencil, Trash2 } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { IconButton } from '@/components/IconButton';
import styles from './ProductMenu.module.scss';

interface ProductMenuProps {
  title: string;
  onEdit: () => void;
  onDelete: () => void;
}

const GAP = 4;
const WIDTH = '11rem';

/**
 * Düzenle ve sil düğmelerini tutan açılır kutu. Yerel popover üst katmanda çizildiği
 * için kart onu kırpmaz; Esc, dışarı tıklama ve odağın dönmesi tarayıcıdan gelir.
 */
export function ProductMenu({ title, onEdit, onDelete }: ProductMenuProps) {
  const { t } = useTranslation();
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  // Kutu ekrana sabit; sayfa kayınca ya da pencere boyutlanınca karttan kopuk kalmasın.
  useEffect(() => {
    if (!isOpen) return;
    const close = () => menu.current?.hidePopover();
    window.addEventListener('scroll', close, { once: true, passive: true });
    window.addEventListener('resize', close, { once: true });
    return () => {
      window.removeEventListener('scroll', close);
      window.removeEventListener('resize', close);
    };
  }, [isOpen]);

  // Açılmadan önce yerleşir; sonra yapılsaydı kutu bir an sol üst köşede görünürdü.
  const place = () => {
    if (!trigger.current || !menu.current) return;
    const button = trigger.current.getBoundingClientRect();
    const { style } = menu.current;
    // Alt yarıdaki kartlarda yukarı açılır; mobil menünün altında kalmaz.
    const opensUp = button.top > window.innerHeight / 2;
    style.top = opensUp ? 'auto' : `${button.bottom + GAP}px`;
    style.bottom = opensUp ? `${window.innerHeight - button.top + GAP}px` : 'auto';
    style.left = `max(${GAP}px, calc(${button.right}px - ${WIDTH}))`;
  };

  const choose = (action: () => void) => {
    // Önce kapanır ki odak açan düğmeye dönsün; pencere kapanınca da oraya gelir.
    menu.current?.hidePopover();
    action();
  };

  return (
    <>
      <IconButton ref={trigger} label={t('products.actionsNamed', { title })} popoverTarget={id}>
        <Ellipsis size={20} aria-hidden />
      </IconButton>
      <div
        ref={menu}
        id={id}
        popover="auto"
        className={styles.menu}
        style={{ width: WIDTH }}
        onBeforeToggle={(event) => {
          if (event.newState === 'open') place();
        }}
        onToggle={(event) => setIsOpen(event.newState === 'open')}
      >
        <button
          type="button"
          aria-label={t('products.editNamed', { title })}
          onClick={() => choose(onEdit)}
        >
          <Pencil size={16} aria-hidden />
          {t('products.edit')}
        </button>
        <button
          type="button"
          className={styles.danger}
          aria-label={t('products.deleteNamed', { title })}
          onClick={() => choose(onDelete)}
        >
          <Trash2 size={16} aria-hidden />
          {t('products.delete')}
        </button>
      </div>
    </>
  );
}
