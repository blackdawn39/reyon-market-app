import { Formik, type FormikProps } from 'formik';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useBlocker } from 'react-router-dom';
import { number, object, string } from 'yup';
import { useAppDispatch, useAppStore } from '@/app/hooks';
import { Button } from '@/components/Button';
import { Dialog } from '@/components/Dialog';
import { FormField } from '@/components/FormField';
import { ValidatedForm } from '@/components/ValidatedForm';
import { describeCartChanges } from '@/features/cart/cartChanges';
import { selectCartItems } from '@/features/cart/cartSlice';
import { toastShown } from '@/features/toast/toastSlice';
import { useIsMounted } from '@/utils/useIsMounted';
import { message } from '@/utils/validation';
import { DiscardChanges } from './DiscardChanges';
import { filtersChanged } from './filtersSlice';
import styles from './ProductDialogs.module.scss';
import { useAddProductMutation, useUpdateProductMutation } from './productsApi';
import type { Product, ProductDraft } from './types';
import { useCategoryName } from './useCategoryName';

const productSchema = object({
  title: string()
    .trim()
    .required(message('validation.required'))
    .min(2, message('validation.min2'))
    .max(100, message('validation.max100')),
  price: number()
    .typeError(message('validation.price'))
    .required(message('validation.required'))
    .moreThan(0, message('validation.price'))
    // Daha büyüğü fiyat etiketine sığmaz.
    .max(999_999.99, message('validation.price'))
    // Toplam sent üzerinden hesaplanır; daha küçük kesirler $0,00 gibi görünürdü.
    .test('cents', message('validation.price'), (value) => /^\d+(\.\d{1,2})?$/.test(String(value))),
  stock: number()
    .typeError(message('validation.stock'))
    .required(message('validation.required'))
    .integer(message('validation.stock'))
    .min(0, message('validation.stock'))
    .max(99_999, message('validation.stock')),
  category: string().required(message('validation.required')),
  description: string().trim().max(1000, message('validation.max1000')).default(''),
  thumbnail: string()
    .trim()
    .matches(/^https?:\/\/\S+$/, {
      message: message('validation.url'),
      excludeEmptyString: true,
    })
    .default(''),
});

interface ProductFormDialogProps {
  /** Verilirse düzenleme, verilmezse ekleme formu açılır. */
  product?: Product;
  categories: string[];
  onClose: () => void;
}

export function ProductFormDialog({ product, categories, onClose }: ProductFormDialogProps) {
  const { t } = useTranslation();
  const categoryName = useCategoryName();
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const [addProduct] = useAddProductMutation();
  const [updateProduct] = useUpdateProductMutation();

  const isMounted = useIsMounted();
  const [isAskingToClose, setIsAskingToClose] = useState(false);

  const initialValues = {
    title: product?.title ?? '',
    price: product?.price ?? '',
    stock: product?.stock ?? '',
    category: product?.category ?? '',
    description: product?.description ?? '',
    thumbnail: product?.thumbnail ?? '',
  };

  // Geri tuşu ya da bir bağlantı da yazılanları sormadan silmesin. Filtrelerin adrese
  // yazılması (replace) sayfadan çıkmak değildir, engellenmez.
  const formik = useRef<FormikProps<typeof initialValues>>(null);
  const blocker = useBlocker(
    ({ historyAction }) =>
      historyAction !== 'REPLACE' &&
      Boolean(formik.current?.dirty) &&
      !formik.current?.isSubmitting,
  );
  const isAskingToDiscard = isAskingToClose || blocker.state === 'blocked';
  const keepEditing = () => {
    setIsAskingToClose(false);
    blocker.reset?.();
  };
  const discard = () => {
    onClose();
    blocker.proceed?.();
  };

  const save = async (draft: ProductDraft) => {
    const cartBefore = selectCartItems(store.getState());
    try {
      if (product) {
        // Oran eski fiyata aitti; elle değişen fiyatın yanında uydurma indirim görünmesin.
        const discountPercentage =
          draft.price === product.price ? product.discountPercentage : undefined;
        await updateProduct({ ...product, ...draft, discountPercentage }).unwrap();
      } else {
        await addProduct(draft).unwrap();
        // Açık filtre yeni ürünü gizlemesin: liste onun reyonundan ve başından gösterilir.
        const category = store.getState().filters.category && draft.category;
        dispatch(filtersChanged({ search: '', category, sort: 'default' }));
      }
      const saved = t('toast.productSaved', { title: draft.title });
      // Stoğu biten ürün sepetten çıkar; bu, kaydın yanında sessizce olmasın.
      const cartNotice = describeCartChanges(cartBefore, selectCartItems(store.getState()));
      dispatch(toastShown(cartNotice ? `${saved}. ${cartNotice}` : saved));
      if (isMounted()) onClose();
      return undefined;
    } catch {
      // Pencere kapatıldıysa hatayı gösterecek form kalmamıştır.
      if (!isMounted()) dispatch(toastShown(t('toast.saveFailed'), { tone: 'error' }));
      return t('toast.saveFailed');
    }
  };

  return (
    <Formik
      innerRef={formik}
      initialValues={initialValues}
      validationSchema={productSchema}
      onSubmit={async (values, { setStatus }) => {
        setStatus(undefined);
        setStatus(await save(productSchema.cast(values)));
      }}
    >
      {({ dirty, isSubmitting, status }) => {
        // Kayıt sürerken sorulmaz; istek pencere kapansa da tamamlanır.
        const close = () => (dirty && !isSubmitting ? setIsAskingToClose(true) : onClose());
        return (
          <Dialog
            title={product ? t('products.edit') : t('products.add')}
            onClose={close}
            closeOnBackdrop={false}
          >
            <ValidatedForm className={styles.form}>
              <FormField
                name="title"
                required
                label={t('productForm.title')}
                className={styles.wide}
              />
              <FormField
                name="price"
                required
                label={t('productForm.price')}
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
              />
              <FormField
                name="stock"
                required
                label={t('productForm.stock')}
                type="number"
                min="0"
                step="1"
                inputMode="numeric"
              />
              <FormField
                as="select"
                name="category"
                required
                label={t('productForm.category')}
                className={styles.wide}
              >
                <option value="" />
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {categoryName(category)}
                  </option>
                ))}
              </FormField>
              <FormField
                as="textarea"
                name="description"
                label={t('productForm.description')}
                className={styles.wide}
              />
              <FormField
                name="thumbnail"
                label={t('productForm.thumbnail')}
                type="url"
                className={styles.wide}
              />
              {status && (
                <p role="alert" className={styles.error}>
                  {status}
                </p>
              )}
              <div className={styles.actions} hidden={isAskingToDiscard}>
                <Button variant="secondary" onClick={close}>
                  {t('common.cancel')}
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? t('common.saving') : t('common.save')}
                </Button>
              </div>
              {isAskingToDiscard && (
                <DiscardChanges onKeepEditing={keepEditing} onDiscard={discard} />
              )}
            </ValidatedForm>
          </Dialog>
        );
      }}
    </Formik>
  );
}
