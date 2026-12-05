// Repositories keep all SQL in one place, so services can be tested with mocks.
const now = () => new Date().toISOString();

function createRepositories(db) {
  const get = (sql, ...a) => db.prepare(sql).get(...a);
  const all = (sql, ...a) => db.prepare(sql).all(...a);
  const run = (sql, ...a) => db.prepare(sql).run(...a);

  const users = { findByUsername: (u) => get('SELECT * FROM users WHERE username = ?', u) };

  const products = {
    list: (q = '') => all('SELECT * FROM products WHERE name LIKE ? OR sku LIKE ? ORDER BY name', `%${q}%`, `%${q}%`),
    findById: (id) => get('SELECT * FROM products WHERE id = ?', Number(id)),
    findBySku: (sku) => get('SELECT * FROM products WHERE sku = ?', sku),
    insert: (p) => {
      const r = run('INSERT INTO products (name, sku, price, stock, reorder_level) VALUES (?, ?, ?, ?, ?)', p.name, p.sku, p.price, p.stock, p.reorder_level);
      return products.findById(r.lastInsertRowid);
    },
    update: (id, p) => {
      run('UPDATE products SET name = ?, sku = ?, price = ?, reorder_level = ? WHERE id = ?', p.name, p.sku, p.price, p.reorder_level, id);
      return products.findById(id);
    },
    setStock: (id, stock) => run('UPDATE products SET stock = ? WHERE id = ?', stock, id),
    remove: (id) => {
      run('DELETE FROM alerts WHERE product_id = ?', Number(id));
      run('DELETE FROM products WHERE id = ?', Number(id));
    },
  };

  const customers = {
    list: () => all('SELECT * FROM customers ORDER BY name'),
    findById: (id) => get('SELECT * FROM customers WHERE id = ?', Number(id)),
    insert: (c) => customers.findById(run('INSERT INTO customers (name, phone) VALUES (?, ?)', c.name, c.phone).lastInsertRowid),
  };

  const stock = {
    insert: (productId, change, reason) => run('INSERT INTO stock_movements (product_id, change, reason, created_at) VALUES (?, ?, ?, ?)', productId, change, reason, now()),
    list: () => all("SELECT m.*, COALESCE(p.name, 'Deleted product') AS product FROM stock_movements m LEFT JOIN products p ON p.id = m.product_id ORDER BY m.id DESC LIMIT 50"),
  };

  const alerts = {
    save: (productId, message) => {
      alerts.clear(productId);
      run('INSERT INTO alerts (product_id, message, created_at) VALUES (?, ?, ?)', productId, message, now());
    },
    clear: (productId) => run('DELETE FROM alerts WHERE product_id = ?', productId),
    list: () => all('SELECT * FROM alerts ORDER BY id DESC'),
  };

  const SELECT_INVOICE = 'SELECT i.*, c.name AS customer FROM invoices i JOIN customers c ON c.id = i.customer_id';
  const invoices = {
    insert: (v, lines) => {
      const id = run('INSERT INTO invoices (customer_id, type, subtotal, discount, tax, total, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        Number(v.customer_id), v.type, v.subtotal, v.discount, v.tax, v.total, now()).lastInsertRowid;
      lines.forEach((l) => run('INSERT INTO invoice_items (invoice_id, product_id, name, quantity, unit_price) VALUES (?, ?, ?, ?, ?)', id, l.product_id, l.name, l.quantity, l.unit_price));
      return invoices.findById(id);
    },
    findById: (id) => {
      const v = get(`${SELECT_INVOICE} WHERE i.id = ?`, Number(id));
      return v && { ...v, items: all('SELECT * FROM invoice_items WHERE invoice_id = ?', v.id) };
    },
    list: () => all(`${SELECT_INVOICE} ORDER BY i.id DESC`),
  };

  const reports = {
    totals: () => get(`SELECT (SELECT COUNT(*) FROM invoices) AS invoices,
      (SELECT ROUND(COALESCE(SUM(total), 0), 2) FROM invoices) AS sales,
      (SELECT COUNT(*) FROM products) AS products,
      (SELECT ROUND(COALESCE(SUM(price * stock), 0), 2) FROM products) AS stockValue`),
    topProducts: () => all('SELECT name, SUM(quantity) AS sold FROM invoice_items GROUP BY product_id, name ORDER BY sold DESC LIMIT 5'),
    dailySales: () => all('SELECT substr(created_at, 1, 10) AS day, COUNT(*) AS invoices, ROUND(SUM(total), 2) AS sales FROM invoices GROUP BY day ORDER BY day DESC LIMIT 7'),
  };

  return { users, products, customers, stock, alerts, invoices, reports };
}

module.exports = { createRepositories };
