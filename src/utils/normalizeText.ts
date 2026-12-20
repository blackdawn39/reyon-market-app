/** Büyük/küçük harf ve Türkçe karakter farklarını yok sayar: "İPHONE" → "iphone". */
export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/ı/g, 'i');
}
