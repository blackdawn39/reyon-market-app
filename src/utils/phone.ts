/** Geçerli bir Türkiye numarasını 10 haneye indirir, değilse null döner. */
export function parsePhone(input: string): string | null {
  const compact = input.replace(/[\s()-]/g, '');
  return /^(?:(?:\+|00)?90)?0?([2-5]\d{9})$/.exec(compact)?.[1] ?? null;
}

export function formatPhone(digits: string): string {
  return digits.replace(/^(\d{3})(\d{3})(\d{2})(\d{2})$/, '+90 $1 $2 $3 $4');
}
