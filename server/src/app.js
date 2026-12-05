const express = require('express');
const path = require('path');
const fs = require('fs');
const swaggerUi = require('swagger-ui-express');
const openapi = require('./openapi');
const { createRepositories } = require('./repositories');
const { createRouter } = require('./routes');
const { StockSubject, LowStockObserver } = require('./patterns/stockSubject');
const { AuthService } = require('./services/authService');
const { ProductService } = require('./services/productService');
const { CustomerService } = require('./services/customerService');
const { StockService } = require('./services/stockService');
const { BillingService } = require('./services/billingService');
const { ReportService } = require('./services/reportService');
const { ConsoleNotifier } = require('./services/notifier');

function createApp(db, { notifier = new ConsoleNotifier() } = {}) {
  const repo = createRepositories(db);
  const subject = new StockSubject();
  subject.subscribe(new LowStockObserver(repo.alerts));

  const stock = new StockService(repo.products, repo.stock, repo.alerts, subject);
  const services = {
    auth: new AuthService(repo.users),
    products: new ProductService(repo.products, subject),
    customers: new CustomerService(repo.customers),
    stock,
    billing: new BillingService({
      invoices: repo.invoices, products: repo.products, customers: repo.customers,
      stockService: stock, notifier, transaction: (work) => db.transaction(work)(),
    }),
    reports: new ReportService(repo.reports),
  };

  const app = express();
  app.use(express.json());
  app.get('/api/openapi.json', (req, res) => res.json(openapi));
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapi));
  app.use('/api', createRouter(services));

  const web = path.join(__dirname, '../../client/dist');
  if (fs.existsSync(web)) app.use(express.static(web));

  app.use((err, req, res, next) => {
    const status = err.status || 500;
    if (status === 500) console.error(err);
    res.status(status).json({ error: status === 500 ? 'Server error' : err.message });
  });
  return app;
}

module.exports = { createApp };
