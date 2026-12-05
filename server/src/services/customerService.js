const { AppError } = require('../errors');

class CustomerService {
  constructor(customerRepository) { this.customers = customerRepository; }
  list() { return this.customers.list(); }
  create({ name, phone } = {}) {
    if (typeof name !== 'string' || !name.trim()) throw new AppError('Customer name is required');
    if (typeof phone !== 'string' || !/^\+?\d{7,15}$/.test(phone.trim())) throw new AppError('Phone must have 7 to 15 digits');
    return this.customers.insert({ name: name.trim(), phone: phone.trim() });
  }
}

module.exports = { CustomerService };
