const { AppError } = require('../errors');

const isAmount = (n) => Number.isFinite(n) && n >= 0;
const isCount = (n) => Number.isInteger(n) && n >= 0;
const text = (v) => (typeof v === 'string' ? v.trim() : '');

class ProductService {
  constructor(productRepository, stockSubject) {
    this.products = productRepository;
    this.subject = stockSubject;
  }
  validate(data) {
    const p = {
      name: text(data.name), sku: text(data.sku), price: data.price,
      stock: data.stock ?? 0, reorder_level: data.reorder_level ?? 5,
    };
    if (!p.name || !p.sku) throw new AppError('Name and SKU are required');
    if (!isAmount(p.price) || p.price === 0) throw new AppError('Price must be greater than zero');
    if (!isCount(p.stock) || !isCount(p.reorder_level)) throw new AppError('Stock and reorder level must be whole numbers, 0 or more');
    return p;
  }
  list(search = '') { return this.products.list(search); }
  get(id) {
    const p = this.products.findById(id);
    if (!p) throw new AppError('Product not found', 404);
    return p;
  }
  create(data) {
    const p = this.validate(data);
    if (this.products.findBySku(p.sku)) throw new AppError('SKU already exists', 409);
    const saved = this.products.insert(p);
    this.subject.notify(saved);
    return saved;
  }
  update(id, data) {
    const current = this.get(id);
    // Stock is changed only through the stock module, so every change is recorded.
    const p = this.validate({ ...current, ...data, stock: current.stock });
    const other = this.products.findBySku(p.sku);
    if (other && other.id !== current.id) throw new AppError('SKU already exists', 409);
    const saved = this.products.update(current.id, p);
    this.subject.notify(saved);
    return saved;
  }
  remove(id) {
    this.get(id);
    this.products.remove(id);
  }
}

module.exports = { ProductService };
