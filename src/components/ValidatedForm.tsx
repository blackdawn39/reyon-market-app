import { Form, useFormikContext } from 'formik';
import { useEffect, useRef, type ReactNode } from 'react';
import { focusInView } from '@/utils/focusInView';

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
      focusInView(ref.current?.querySelector<HTMLElement>('[aria-invalid="true"]'));
    }
    wasSubmitting.current = isSubmitting;
  }, [isSubmitting]);

  return (
    <Form
      ref={ref}
      noValidate
      className={className}
      onMouseDown={(event) => {
        // Düğmeye basınca alan odağını kaybetmesin: o an çıkan hata yazısı düğmeyi
        // kaydırır ve tıklama boşa giderdi.
        if ((event.target as Element).closest('button')) event.preventDefault();
      }}
    >
      {children}
    </Form>
  );
}
