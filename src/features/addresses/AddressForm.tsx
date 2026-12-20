import { Formik } from 'formik';
import { useTranslation } from 'react-i18next';
import { object, string } from 'yup';
import { useAppDispatch } from '@/app/hooks';
import { Button } from '@/components/Button';
import { FormField } from '@/components/FormField';
import { ValidatedForm } from '@/components/ValidatedForm';
import { toastShown } from '@/features/toast/toastSlice';
import { parsePhone } from '@/utils/phone';
import { message } from '@/utils/validation';
import styles from './AddressForm.module.scss';
import { addressAdded } from './addressesSlice';
import { CITIES } from './cities';

const requiredText = () =>
  string().trim().required(message('validation.required')).max(100, message('validation.max100'));
const nameText = () =>
  requiredText().min(2, message('validation.min2')).matches(/^\D*$/, message('validation.name'));

const addressSchema = object({
  firstName: nameText(),
  lastName: nameText(),
  phone: requiredText().test(
    'phone',
    message('validation.phone'),
    (value) => parsePhone(value) !== null,
  ),
  city: requiredText(),
  district: requiredText(),
  addressLine: requiredText().max(250, message('validation.max250')),
  doorNumber: string().trim().max(20, message('validation.max20')).default(''),
});

const initialValues = {
  firstName: '',
  lastName: '',
  phone: '',
  city: '',
  district: '',
  addressLine: '',
  doorNumber: '',
};

export function AddressForm({ onSaved }: { onSaved: () => void }) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={addressSchema}
      onSubmit={(values, { resetForm }) => {
        const address = addressSchema.cast(values);
        dispatch(addressAdded({ ...address, phone: parsePhone(address.phone) ?? address.phone }));
        dispatch(toastShown(t('toast.addressSaved')));
        // Önce odak taşınır: Enter ile kaydedilen alandan sıfırlamadan sonra çıkılsaydı
        // alan "dokunulmuş" kalır, sıradaki adreste erkenden hata gösterirdi.
        onSaved();
        resetForm();
      }}
    >
      <ValidatedForm className={styles.form}>
        <FormField
          name="firstName"
          required
          label={t('addresses.firstName')}
          autoComplete="given-name"
        />
        <FormField
          name="lastName"
          required
          label={t('addresses.lastName')}
          autoComplete="family-name"
        />
        <FormField
          name="phone"
          required
          label={t('addresses.phone')}
          type="tel"
          autoComplete="tel"
          className={styles.wide}
        />
        <FormField
          name="city"
          required
          label={t('addresses.city')}
          list="cities"
          autoComplete="address-level1"
        />
        <datalist id="cities">
          {CITIES.map((city) => (
            <option key={city} value={city} />
          ))}
        </datalist>
        <FormField
          name="district"
          required
          label={t('addresses.district')}
          autoComplete="address-level2"
        />
        <FormField
          as="textarea"
          name="addressLine"
          required
          label={t('addresses.addressLine')}
          autoComplete="street-address"
          className={styles.wide}
        />
        <FormField name="doorNumber" label={t('addresses.doorNumber')} className={styles.wide} />
        <Button type="submit" className={styles.wide}>
          {t('addresses.submit')}
        </Button>
      </ValidatedForm>
    </Formik>
  );
}
