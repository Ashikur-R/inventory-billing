// Decorator (structural): discounts and tax wrap a base price and can be stacked.
const round = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

class BasePrice {
  constructor(subtotal) { this.subtotal = round(subtotal); }
  breakdown() { return { subtotal: this.subtotal, discount: 0, tax: 0, total: this.subtotal }; }
}

class PriceDecorator {
  constructor(inner, percent) {
    this.inner = inner;
    this.percent = percent;
  }
}

class DiscountDecorator extends PriceDecorator {
  breakdown() {
    const b = this.inner.breakdown();
    const cut = round((b.total * this.percent) / 100);
    return { ...b, discount: round(b.discount + cut), total: round(b.total - cut) };
  }
}

class TaxDecorator extends PriceDecorator {
  breakdown() {
    const b = this.inner.breakdown();
    const tax = round((b.total * this.percent) / 100);
    return { ...b, tax: round(b.tax + tax), total: round(b.total + tax) };
  }
}

module.exports = { BasePrice, DiscountDecorator, TaxDecorator, round };
