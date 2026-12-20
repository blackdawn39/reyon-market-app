import { expect, it } from 'vitest';
import { formatPhone, parsePhone } from './phone';

it.each([
  '0532 123 45 67',
  '+90 (532) 123-45-67',
  '+90 (0532) 123 45 67',
  '0090 532 123 45 67',
  '5321234567',
  '905321234567',
])('%s geçerlidir', (input) => expect(parsePhone(input)).toBe('5321234567'));

it.each(['', '123', '0532 123 45 6', '0132 123 45 67', 'telefon'])('"%s" geçersizdir', (input) =>
  expect(parsePhone(input)).toBeNull(),
);

it('okunur biçimde yazar', () => expect(formatPhone('5321234567')).toBe('+90 532 123 45 67'));
