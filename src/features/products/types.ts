export interface Product {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  /** `price` indirimli fiyattır; bu oran ona zaten yansımıştır. */
  discountPercentage?: number;
  rating: number;
  stock: number;
  thumbnail: string;
  /** Bu oturumda eklendi; sunucuda karşılığı olmadığı için PUT/DELETE gönderilmez. */
  isLocal?: boolean;
}

export interface ProductReview {
  rating: number;
  comment: string;
  date: string;
  reviewerName: string;
}

/** Yalnızca detay sayfasında kullanılan, listeyle inmeyen bilgiler. */
export interface ProductDetails {
  images: string[];
  thumbnail: string;
  brand?: string;
  shippingInformation?: string;
  warrantyInformation?: string;
  returnPolicy?: string;
  reviews: ProductReview[];
}

export type ProductDraft = Omit<Product, 'id' | 'rating' | 'isLocal' | 'discountPercentage'>;

export const SORT_OPTIONS = [
  'default',
  'discount-desc',
  'rating-desc',
  'price-asc',
  'price-desc',
] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];
