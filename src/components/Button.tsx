import clsx from 'clsx';
import type { ComponentProps } from 'react';
import { Link } from 'react-router-dom';
import styles from './Button.module.scss';

type ButtonVariant = 'primary' | 'secondary' | 'danger';

interface ButtonStyleProps {
  variant?: ButtonVariant;
  fullWidth?: boolean;
}

const buttonClass = ({ variant = 'primary', fullWidth }: ButtonStyleProps, className?: string) =>
  clsx(styles.button, styles[variant], fullWidth && styles.fullWidth, className);

type ButtonProps = ComponentProps<'button'> & ButtonStyleProps;

export function Button({ variant, fullWidth, className, type = 'button', ...rest }: ButtonProps) {
  return (
    <button type={type} className={buttonClass({ variant, fullWidth }, className)} {...rest} />
  );
}

type ButtonLinkProps = ComponentProps<typeof Link> & ButtonStyleProps;

/** Düğme gibi görünen ama sayfa değiştiren öğeler için. */
export function ButtonLink({ variant, fullWidth, className, ...rest }: ButtonLinkProps) {
  return <Link className={buttonClass({ variant, fullWidth }, className)} {...rest} />;
}
