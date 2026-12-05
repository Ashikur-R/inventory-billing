const { createInvoicePricing } = require('../src/patterns/invoiceFactory');
const { StockSubject, LowStockObserver } = require('../src/patterns/stockSubject');
const { getDatabase, closeDatabase } = require('../src/patterns/database');

describe('Factory and Decorator', () => {
  test.each([
    ['retail', 0, 1150],
    ['wholesale', 0, 1035],
    ['taxExempt', 0, 1000],
    ['retail', 10, 1035],
    ['wholesale', 10, 931.5],
    ['member', 0, 1092.5],
  ])('%s with %i%% extra discount totals %p', (type, extra, total) => {
    expect(createInvoicePricing(type, 1000, extra).breakdown().total).toBe(total);
  });
});

describe('Observer', () => {
  const alerts = () => ({ save: jest.fn(), clear: jest.fn() });

  test('raises an alert at the reorder level and clears it above', () => {
    const repo = alerts();
    const observer = new LowStockObserver(repo);
    observer.update({ id: 1, name: 'Pen', stock: 5, reorder_level: 5 });
    observer.update({ id: 1, name: 'Pen', stock: 6, reorder_level: 5 });
    expect(repo.save).toHaveBeenCalledWith(1, 'Low stock: Pen (5 left)');
    expect(repo.clear).toHaveBeenCalledWith(1);
  });

  test('stops notifying after unsubscribe', () => {
    const subject = new StockSubject();
    const observer = { update: jest.fn() };
    subject.subscribe(observer);
    subject.notify({});
    subject.unsubscribe(observer);
    subject.notify({});
    expect(observer.update).toHaveBeenCalledTimes(1);
  });
});

describe('Singleton', () => {
  afterEach(closeDatabase);
  test('always returns the same connection', () => {
    expect(getDatabase(':memory:')).toBe(getDatabase(':memory:'));
  });
});
