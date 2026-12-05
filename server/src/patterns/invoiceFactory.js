// Factory Method (creational): builds the correct pricing rules for each invoice type.
const { BasePrice, DiscountDecorator, TaxDecorator } = require('./priceDecorators');
const { AppError } = require('../errors');

const TYPES = {
  retail: { discount: 0, tax: 15 },
  wholesale: { discount: 10, tax: 15 },
  taxExempt: { discount: 0, tax: 0 },
  member: { discount: 5, tax: 15 },
};

function createInvoicePricing(type, subtotal, extraDiscount = 0) {
  const rule = Object.hasOwn(TYPES, type) ? TYPES[type] : null;
  if (!rule) throw new AppError(`Unknown invoice type: ${type}`);
  if (!Number.isFinite(extraDiscount) || extraDiscount < 0 || extraDiscount > 50) {
    throw new AppError('Extra discount must be between 0 and 50 percent');
  }
  let price = new BasePrice(subtotal);
  if (rule.discount) price = new DiscountDecorator(price, rule.discount);
  if (extraDiscount) price = new DiscountDecorator(price, extraDiscount);
  if (rule.tax) price = new TaxDecorator(price, rule.tax);
  return price;
}

module.exports = { createInvoicePricing, INVOICE_TYPES: Object.keys(TYPES) };
