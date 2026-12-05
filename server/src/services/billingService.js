const { createInvoicePricing } = require('../patterns/invoiceFactory');
const { round } = require('../patterns/priceDecorators');
const { AppError } = require('../errors');

class BillingService {
  constructor({ invoices, products, customers, stockService, notifier, transaction }) {
    Object.assign(this, { invoices, products, customers, stockService, notifier });
    this.transaction = transaction || ((work) => work());
  }

  createInvoice({ customerId, type = 'retail', items, discount = 0 } = {}) {
    if (!this.customers.findById(customerId)) throw new AppError('Customer not found', 404);
    if (!Array.isArray(items) || items.length === 0) throw new AppError('Invoice needs at least one item');

    // Merge repeated products so the stock check sees the full quantity.
    const wanted = new Map();
    for (const { productId, quantity } of items.map((i) => i || {})) {
      if (!Number.isInteger(quantity) || quantity <= 0) throw new AppError('Quantity must be a positive whole number');
      wanted.set(productId, (wanted.get(productId) || 0) + quantity);
    }
    const lines = [...wanted].map(([productId, quantity]) => {
      const p = this.products.findById(productId);
      if (!p) throw new AppError('Product not found', 404);
      if (p.stock < quantity) throw new AppError(`Not enough stock for ${p.name}`, 409);
      return { product_id: p.id, name: p.name, quantity, unit_price: p.price };
    });

    const subtotal = round(lines.reduce((sum, l) => sum + l.unit_price * l.quantity, 0));
    const amounts = createInvoicePricing(type, subtotal, discount).breakdown();

    const invoice = this.transaction(() => {
      const saved = this.invoices.insert({ customer_id: customerId, type, ...amounts }, lines);
      lines.forEach((l) => this.stockService.adjust(l.product_id, -l.quantity, `Invoice #${saved.id}`));
      return saved;
    });

    // The notifier is an external service: its failure must not cancel a saved sale.
    let notified = true;
    try { this.notifier.sendReceipt(invoice); } catch { notified = false; }
    return { ...invoice, notified };
  }

  list() { return this.invoices.list(); }
  get(id) {
    const invoice = this.invoices.findById(id);
    if (!invoice) throw new AppError('Invoice not found', 404);
    return invoice;
  }
}

module.exports = { BillingService };
