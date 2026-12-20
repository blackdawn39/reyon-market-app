import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import styles from './EmptyState.module.scss';

export interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  text: string;
  action?: ReactNode;
  /** Sayfada başka başlık yoksa h1. */
  heading?: 'h1' | 'h2';
}

export function EmptyState({
  icon: Icon,
  title,
  text,
  action,
  heading: Heading = 'h2',
}: EmptyStateProps) {
  return (
    <div className={styles.empty}>
      <Icon size={40} strokeWidth={1.5} aria-hidden />
      <Heading className={styles.title}>{title}</Heading>
      <p>{text}</p>
      {action}
    </div>
  );
}
