import fs from 'fs';
import path from 'path';
import Ajv from 'ajv';

// Validasi response langsung dari dokumentasi Swagger, tanpa menulis ulang schema secara manual.
// Jika developer mengubah API tanpa memperbarui Swagger (atau sebaliknya), test akan gagal.

type SwaggerSpec = {
  definitions: Record<string, object>;
  paths: Record<string, Record<string, { responses: Record<string, { schema?: object }> }>>;
};

const SPEC_FILE = path.resolve(__dirname, '../swagger/petstore.swagger.json');
const spec: SwaggerSpec = JSON.parse(fs.readFileSync(SPEC_FILE, 'utf8'));

// strict:false  -> abaikan kata kunci khusus Swagger seperti "xml" dan "example"
// validateFormats:false -> format "int64", "date-time" tidak divalidasi oleh Ajv
const ajv = new Ajv({ strict: false, validateFormats: false, allErrors: true });
ajv.addSchema({ definitions: spec.definitions }, 'swagger');

// "#/definitions/Pet" di Swagger diarahkan ke schema yang sudah didaftarkan di atas.
const linkRefs = (schema: object) =>
  JSON.parse(JSON.stringify(schema).replace(/"#\/definitions\//g, '"swagger#/definitions/'));

const run = (schema: object, data: unknown): string[] => {
  const validate = ajv.compile(linkRefs(schema));
  validate(data);
  return (validate.errors ?? []).map((e) => `${e.instancePath || '/'} ${e.message}`);
};

/** Cek data terhadap definisi di Swagger, contoh: validateSwaggerDefinition('Pet', body). Kosong = valid. */
export function validateSwaggerDefinition(name: string, data: unknown): string[] {
  if (!spec.definitions[name]) throw new Error(`Definisi "${name}" tidak ada di Swagger`);
  return run({ $ref: `#/definitions/${name}` }, data);
}

/**
 * Cek response terhadap dokumentasi endpoint, contoh: validateSwaggerResponse('GET /pet/{petId}', 200, body).
 * Status yang tidak terdokumentasi juga dilaporkan sebagai error.
 */
export function validateSwaggerResponse(endpoint: string, status: number, data: unknown): string[] {
  const [method, route] = endpoint.split(' ');
  const operation = spec.paths[route]?.[method.toLowerCase()];
  if (!operation) throw new Error(`Endpoint "${endpoint}" tidak ada di Swagger`);
  const response = operation.responses[String(status)];
  if (!response) return [`status ${status} tidak terdokumentasi untuk ${endpoint}`];
  return response.schema ? run(response.schema, data) : [];
}
