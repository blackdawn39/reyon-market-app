import { Form, useFormikContext } from 'formik';
import { useEffect, useRef, type ReactNode } from 'react';

interface ValidatedFormProps {
  className?: string;
  children: ReactNode;
}

/** Gönderim doğrulamadan dönerse odağı ilk hatalı alana taşır. */
export function ValidatedForm({ className, children }: ValidatedFormProps) {
  const { isSubmitting } = useFormikContext();
  const ref = useRef<HTMLFormElement>(null);
  const wasSubmitting = useRef(false);

  useEffect(() => {
    if (wasSubmitting.current && !isSubmitting) {
      ref.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    }
    wasSubmitting.current = isSubmitting;
  }, [isSubmitting]);

  return (
    <Form ref={ref} noValidate className={className}>
      {children}
    </Form>
  );
}
