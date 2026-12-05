const express = require('express');
const { AppError } = require('../errors');

function createRouter({ auth, products, customers, stock, billing, reports }) {
  const api = express.Router();

  api.post('/auth/login', (req, res) => res.json(auth.login(req.body?.username, req.body?.password)));

  api.use((req, res, next) => {
    req.token = (req.headers.authorization || '').replace(/^Bearer /, '');
    req.user = auth.userFor(req.token);
    if (!req.user) throw new AppError('Please log in', 401);
    next();
  });
  const adminOnly = (req, res, next) => {
    if (req.user.role !== 'admin') throw new AppError('Admin access required', 403);
    next();
  };

  api.post('/auth/logout', (req, res) => { auth.logout(req.token); res.status(204).end(); });

  api.get('/products', (req, res) => res.json(products.list(String(req.query.search || ''))));
  api.post('/products', adminOnly, (req, res) => res.status(201).json(products.create(req.body || {})));
  api.put('/products/:id', adminOnly, (req, res) => res.json(products.update(req.params.id, req.body || {})));
  api.delete('/products/:id', adminOnly, (req, res) => { products.remove(req.params.id); res.status(204).end(); });

  api.get('/customers', (req, res) => res.json(customers.list()));
  api.post('/customers', (req, res) => res.status(201).json(customers.create(req.body)));

  api.get('/stock/movements', (req, res) => res.json(stock.history()));
  api.get('/stock/alerts', (req, res) => res.json(stock.lowStockAlerts()));
  api.post('/stock/adjust', adminOnly, (req, res) => res.json(stock.adjust(req.body?.productId, req.body?.change, req.body?.reason)));

  api.get('/invoices', (req, res) => res.json(billing.list()));
  api.get('/invoices/:id', (req, res) => res.json(billing.get(req.params.id)));
  api.post('/invoices', (req, res) => res.status(201).json(billing.createInvoice(req.body)));

  api.get('/reports/summary', adminOnly, (req, res) => res.json(reports.summary()));

  api.use(() => { throw new AppError('Not found', 404); });
  return api;
}

module.exports = { createRouter };
