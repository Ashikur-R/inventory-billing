// Observer (behavioral): interested objects are told whenever stock changes.
class StockSubject {
  constructor() { this.observers = []; }
  subscribe(observer) { this.observers.push(observer); }
  unsubscribe(observer) { this.observers = this.observers.filter((o) => o !== observer); }
  notify(product) { this.observers.forEach((o) => o.update(product)); }
}

class LowStockObserver {
  constructor(alertRepository) { this.alerts = alertRepository; }
  update(product) {
    if (product.stock <= product.reorder_level) {
      this.alerts.save(product.id, `Low stock: ${product.name} (${product.stock} left)`);
    } else {
      this.alerts.clear(product.id);
    }
  }
}

module.exports = { StockSubject, LowStockObserver };
