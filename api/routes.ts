// Semua endpoint ada di sini. Bagian berawalan ":" adalah placeholder yang diganti saat dipanggil,
// contoh: ROUTES.BOOKING_BY_ID.replace(':booking_id', '10')  ->  /booking/10
export const ROUTES = {
  // JSONPlaceholder
  POSTS: '/posts',
  POST_BY_ID: '/posts/:post_id',

  // Restful-Booker
  AUTH: '/auth',
  BOOKING: '/booking',
  BOOKING_BY_ID: '/booking/:booking_id',

  // PokeAPI. Tanpa "/" di depan karena base URL-nya memiliki path (/api/v2/).
  POKEMON_BY_NAME: 'pokemon/:name',

  // Swagger Petstore. Tanpa "/" di depan karena base URL-nya memiliki path (/v2/).
  // Di Swagger ditulis /pet/{petId}; di sini placeholder memakai format :pet_id.
  PET: 'pet',
  PET_BY_ID: 'pet/:pet_id',
  PET_FIND_BY_STATUS: 'pet/findByStatus',
  STORE_ORDER: 'store/order',
  STORE_ORDER_BY_ID: 'store/order/:order_id',
};
