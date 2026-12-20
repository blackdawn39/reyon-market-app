import clsx from 'clsx';
import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks';
import { paths } from '@/app/paths';
import { selectCartCount } from '@/features/cart/cartSlice';
import styles from './CheckoutSteps.module.scss';

const STEPS = [
  { key: 'stepCart', to: paths.cart },
  { key: 'stepAddress', to: paths.addresses },
  { key: 'stepConfirm', to: paths.checkout },
] as const;

type Step = (typeof STEPS)[number]['key'];

/** Siparişin neresinde olunduğunu gösterir; sepet boşken sipariş de yoktur. */
export function CheckoutSteps({ current }: { current: Step }) {
  const { t } = useTranslation();
  const hasItems = useAppSelector((state) => selectCartCount(state) > 0);
  if (!hasItems) return null;

  const currentIndex = STEPS.findIndex(({ key }) => key === current);
  return (
    <nav aria-label={t('checkout.steps')}>
      <ol className={styles.steps}>
        {STEPS.map(({ key, to }, index) => {
          const isDone = index < currentIndex;
          const isCurrent = index === currentIndex;
          return (
            <li key={key} className={clsx(isDone && styles.done, isCurrent && styles.current)}>
              {/* Yalnızca geriye gidilir; ileri gitmek sayfadaki ana düğmenin işi. */}
              {isDone ? (
                <Link to={to} aria-label={`${t(`checkout.${key}`)}, ${t('checkout.stepDone')}`}>
                  <span className={styles.marker}>
                    <Check size={16} strokeWidth={3} aria-hidden />
                  </span>
                  {t(`checkout.${key}`)}
                </Link>
              ) : (
                <span className={styles.step} aria-current={isCurrent ? 'step' : undefined}>
                  <span className={styles.marker} aria-hidden>
                    {index + 1}
                  </span>
                  {t(`checkout.${key}`)}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
