import clsx from 'clsx';
import { useField } from 'formik';
import { useId, type ComponentProps, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { ValidationKey } from '@/utils/validation';
import styles from './FormField.module.scss';

interface CommonProps {
  /** Formik değer nesnesindeki alan adı. */
  name: string;
  label: string;
  className?: string;
}

/** `as` değerine göre yalnızca o öğenin geçerli özelliklerini kabul eder. */
type FormFieldProps = CommonProps &
  (
    | ({ as?: 'input' } & Omit<ComponentProps<'input'>, 'name'>)
    | ({ as: 'textarea' } & Omit<ComponentProps<'textarea'>, 'name'>)
    | ({ as: 'select'; children: ReactNode } & Omit<ComponentProps<'select'>, 'name'>)
  );

export function FormField({ name, label, className, ...control }: FormFieldProps) {
  const { t } = useTranslation();
  const [field, meta] = useField(name);
  const id = useId();
  const error = meta.touched ? meta.error : undefined;

  const shared = {
    ...field,
    id,
    className: styles.control,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? `${id}-error` : undefined,
  };

  let element: ReactNode;
  if (control.as === 'textarea') {
    const { as: _as, ...rest } = control;
    element = <textarea rows={3} {...rest} {...shared} />;
  } else if (control.as === 'select') {
    const { as: _as, ...rest } = control;
    element = <select {...rest} {...shared} />;
  } else {
    const { as: _as, ...rest } = control;
    element = <input {...rest} {...shared} />;
  }

  return (
    <div className={clsx(styles.field, control.required && styles.required, className)}>
      <label htmlFor={id}>{label}</label>
      {element}
      {error && (
        <p id={`${id}-error`} className={styles.error}>
          {/* Şemalar metin yerine çeviri anahtarı döndürür; dil değişince hata da değişir. */}
          {t(error as ValidationKey)}
        </p>
      )}
    </div>
  );
}
