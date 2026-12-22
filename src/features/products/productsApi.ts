import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { Product, ProductDetails, ProductDraft } from './types';

const FIELDS = 'title,description,category,price,discountPercentage,rating,stock,thumbnail';

const DETAIL_FIELDS =
  'images,thumbnail,brand,shippingInformation,warrantyInformation,returnPolicy,reviews';

/** Yavaş telefon bağlantısına yeter; cevap vermeyen sunucuda ekran sonsuza dek beklemez. */
const TIMEOUT_MS = 20_000;

/**
 * DummyJSON yazma isteklerini kabul eder ama saklamaz. Bu yüzden başarılı her
 * mutasyondan sonra listeyi yeniden çekmek yerine önbelleği kendimiz güncelliyoruz;
 * yeniden çekseydik değişiklik ekrandan kaybolurdu.
 */
export const productsApi = createApi({
  reducerPath: 'productsApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'https://dummyjson.com/', timeout: TIMEOUT_MS }),
  endpoints: (builder) => ({
    getProducts: builder.query<Product[], void>({
      // limit=0 tüm ürünleri getirir.
      query: () => `products?limit=0&select=${FIELDS}`,
      transformResponse: (response: { products: Product[] }) => response.products,
      // Başka sayfadayken önbellek silinirse oturumdaki CRUD değişiklikleri de silinir.
      keepUnusedDataFor: Infinity,
    }),

    /** Yalnızca detay sayfası ister; 194 ürünün görselleri ve yorumları listeyle inmesin. */
    getProductDetails: builder.query<ProductDetails, number>({
      query: (id) => `products/${id}?select=${DETAIL_FIELDS}`,
      transformResponse: ({
        images = [],
        thumbnail = '',
        reviews = [],
        ...rest
      }: Partial<ProductDetails>) => ({
        ...rest,
        images,
        thumbnail,
        // Yanıtta yorumcuların e-postası da var; uygulamaya alınmaz.
        reviews: reviews.map(({ rating, comment, date, reviewerName }) => ({
          rating,
          comment,
          date,
          reviewerName,
        })),
      }),
    }),

    addProduct: builder.mutation<Product, ProductDraft>({
      query: (body) => ({ url: 'products/add', method: 'POST', body }),
      // API her yeni ürüne aynı id'yi verir; çakışmayı önlemek için id'yi burada üretiyoruz.
      transformResponse: (_response, _meta, draft) => ({
        ...draft,
        id: Date.now(),
        rating: 0,
        isLocal: true,
      }),
      async onQueryStarted(_draft, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(
            productsApi.util.updateQueryData('getProducts', undefined, (products) => {
              products.unshift(data);
            }),
          );
        } catch {
          // Hata, mutasyonu çağıran bileşende gösterilir.
        }
      },
    }),

    updateProduct: builder.mutation<Product, Product>({
      async queryFn(product, _api, _options, baseQuery) {
        if (product.isLocal) return { data: product };
        const { id, ...body } = product;
        const result = await baseQuery({ url: `products/${id}`, method: 'PUT', body });
        return result.error ? { error: result.error } : { data: product };
      },
      async onQueryStarted(_product, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(
            productsApi.util.updateQueryData('getProducts', undefined, (products) => {
              const index = products.findIndex((product) => product.id === data.id);
              if (index !== -1) products[index] = data;
            }),
          );
        } catch {
          // Hata, mutasyonu çağıran bileşende gösterilir.
        }
      },
    }),

    deleteProduct: builder.mutation<number, Product>({
      async queryFn(product, _api, _options, baseQuery) {
        if (product.isLocal) return { data: product.id };
        const result = await baseQuery({ url: `products/${product.id}`, method: 'DELETE' });
        return result.error ? { error: result.error } : { data: product.id };
      },
      async onQueryStarted(_product, { dispatch, queryFulfilled }) {
        try {
          const { data: id } = await queryFulfilled;
          dispatch(
            productsApi.util.updateQueryData('getProducts', undefined, (products) =>
              products.filter((product) => product.id !== id),
            ),
          );
        } catch {
          // Hata, mutasyonu çağıran bileşende gösterilir.
        }
      },
    }),
  }),
});

export const {
  useGetProductsQuery,
  useGetProductDetailsQuery,
  useAddProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
} = productsApi;
