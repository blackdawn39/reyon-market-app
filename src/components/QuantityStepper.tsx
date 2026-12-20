import { Minus, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { IconButton } from './IconButton';
import styles from './QuantityStepper.module.scss';

interface QuantityStepperProps {
  value: number;
  max: number;
  min?: number;
  /** Ekran okuyucu için grubun adı. */
  label: string;
  onChange: (value: number) => void;
}

export function QuantityStepper({ value, max, min = 1, label, onChange }: QuantityStepperProps) {
  const { t } = useTranslation();
  return (
    <div className={styles.stepper} role="group" aria-label={label}>
      <IconButton
        label={t('quantity.decrease')}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        <Minus size={16} aria-hidden />
      </IconButton>
      <output className={styles.value}>{value}</output>
      <IconButton
        label={t('quantity.increase')}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus size={16} aria-hidden />
      </IconButton>
    </div>
  );
}
