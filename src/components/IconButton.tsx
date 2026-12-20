import clsx from 'clsx';
import type { ComponentProps } from 'react';
import styles from './IconButton.module.scss';

type IconButtonProps = Omit<ComponentProps<'button'>, 'aria-label'> & {
  /** Yalnızca ikon göründüğü için ekran okuyucu adı zorunlu. */
  label: string;
};

export function IconButton({ label, className, ...rest }: IconButtonProps) {
  return (
    <button
      type="button"
      className={clsx(styles.iconButton, className)}
      aria-label={label}
      title={label}
      {...rest}
    />
  );
}
