const { AppError } = require('../errors');

class StockService {
  constructor(productRepository, stockRepository, alertRepository, stockSubject) {
    this.products = productRepository;
    this.movements = stockRepository;
    this.alerts = alertRepository;
    this.subject = stockSubject;
  }
  adjust(productId, change, reason) {
    if (!Number.isInteger(change) || change === 0) throw new AppError('Change must be a non-zero whole number');
    if (typeof reason !== 'string' || !reason.trim()) throw new AppError('Reason is required');
    const product = this.products.findById(productId);
    if (!product) throw new AppError('Product not found', 404);
    const stock = product.stock + change;
    if (stock < 0) throw new AppError(`Not enough stock for ${product.name}`, 409);
    this.products.setStock(product.id, stock);
    this.movements.insert(product.id, change, reason.trim());
    const updated = { ...product, stock };
    this.subject.notify(updated);
    return updated;
  }
  history() { return this.movements.list(); }
  lowStockAlerts() { return this.alerts.list(); }
}

module.exports = { StockService };
