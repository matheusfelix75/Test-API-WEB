import Ajv from 'ajv';

const ajv = new Ajv({ allErrors: true });

/** Bentuk data booking yang valid. Jika API menambah/mengubah field, test ini akan gagal. */
export const bookingSchema = {
  type: 'object',
  required: ['firstname', 'lastname', 'totalprice', 'depositpaid', 'bookingdates'],
  properties: {
    firstname: { type: 'string' },
    lastname: { type: 'string' },
    totalprice: { type: 'number' },
    depositpaid: { type: 'boolean' },
    bookingdates: {
      type: 'object',
      required: ['checkin', 'checkout'],
      properties: {
        checkin: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
        checkout: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
      },
    },
    additionalneeds: { type: 'string' },
  },
};

export const createdBookingSchema = {
  type: 'object',
  required: ['bookingid', 'booking'],
  properties: {
    bookingid: { type: 'number' },
    booking: bookingSchema,
  },
};

/** Mengembalikan daftar error (kosong = valid). */
export function validateSchema(schema: object, data: unknown): string[] {
  const validate = ajv.compile(schema);
  validate(data);
  return (validate.errors ?? []).map((e) => `${e.instancePath || '/'} ${e.message}`);
}
