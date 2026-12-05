// OpenAPI 3 description of the REST API, shown by Swagger UI at /api-docs.
const str = { type: 'string' };
const int = { type: 'integer' };
const num = { type: 'number' };
const obj = (properties, required = Object.keys(properties)) => ({ type: 'object', required, properties });
const body = (schema, example) => ({ required: true, content: { 'application/json': { schema, example } } });
const idParam = [{ name: 'id', in: 'path', required: true, schema: int }];

function op(tag, summary, ok, extra = {}) {
  return {
    tags: [tag], summary,
    responses: { [ok]: { description: 'Success' }, 401: { description: 'Not logged in' }, ...extra.responses },
    ...(extra.requestBody && { requestBody: extra.requestBody }),
    ...(extra.parameters && { parameters: extra.parameters }),
    ...(extra.public && { security: [] }),
  };
}
const bad = { 400: { description: 'Invalid input' } };
const admin = { 403: { description: 'Admin only' } };
const missing = { 404: { description: 'Not found' } };
const product = obj({ name: str, sku: str, price: num, stock: int, reorder_level: int }, ['name', 'sku', 'price']);
const productExample = { name: 'Notebook', sku: 'NB-01', price: 60, stock: 20, reorder_level: 5 };

module.exports = {
  openapi: '3.0.3',
  info: { title: 'Inventory and Billing API', version: '1.0.0', description: 'Log in first, copy the token, then press Authorize.' },
  servers: [{ url: '/api' }],
  components: { securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer' } } },
  security: [{ bearerAuth: [] }],
  paths: {
    '/auth/login': { post: op('Authentication', 'Log in', 200, { public: true, requestBody: body(obj({ username: str, password: str }), { username: 'admin', password: 'admin123' }) }) },
    '/auth/logout': { post: op('Authentication', 'Log out', 204) },
    '/products': {
      get: op('Products', 'List or search products', 200, { parameters: [{ name: 'search', in: 'query', schema: str }] }),
      post: op('Products', 'Add a product', 201, { requestBody: body(product, productExample), responses: { ...bad, ...admin, 409: { description: 'SKU exists' } } }),
    },
    '/products/{id}': {
      put: op('Products', 'Edit a product (stock is changed in the Stock module)', 200, { parameters: idParam, requestBody: body(obj(product.properties, []), { price: 65 }), responses: { ...bad, ...admin, ...missing, 409: { description: 'SKU exists' } } }),
      delete: op('Products', 'Delete a product', 204, { parameters: idParam, responses: { ...admin, ...missing } }),
    },
    '/customers': {
      get: op('Customers', 'List customers', 200),
      post: op('Customers', 'Add a customer', 201, { requestBody: body(obj({ name: str, phone: str }), { name: 'Rahim', phone: '01712345678' }), responses: bad }),
    },
    '/stock/movements': { get: op('Stock', 'Recent stock movements', 200) },
    '/stock/alerts': { get: op('Stock', 'Low stock alerts', 200) },
    '/stock/adjust': { post: op('Stock', 'Add or remove stock', 200, { requestBody: body(obj({ productId: int, change: int, reason: str }), { productId: 1, change: 10, reason: 'Purchase' }), responses: { ...bad, ...admin, ...missing, 409: { description: 'Not enough stock' } } }) },
    '/invoices': {
      get: op('Billing', 'List invoices', 200),
      post: op('Billing', 'Create an invoice', 201, {
        requestBody: body(obj({ customerId: int, type: { type: 'string', enum: ['retail', 'wholesale', 'taxExempt', 'member'] }, discount: num, items: { type: 'array', items: obj({ productId: int, quantity: int }) } }, ['customerId', 'items']),
          { customerId: 1, type: 'retail', discount: 0, items: [{ productId: 1, quantity: 2 }] }),
        responses: { ...bad, ...missing, 409: { description: 'Not enough stock' } },
      }),
    },
    '/invoices/{id}': { get: op('Billing', 'One invoice with its items', 200, { parameters: idParam, responses: missing }) },
    '/reports/summary': { get: op('Reports', 'Sales and stock summary', 200, { responses: admin }) },
  },
};
