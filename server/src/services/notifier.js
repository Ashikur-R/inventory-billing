// Stand-in for an external SMS or email gateway. Tests replace it with a mock.
class ConsoleNotifier {
  sendReceipt(invoice) {
    console.log(`Receipt for invoice #${invoice.id}: ${invoice.total}`);
  }
}

module.exports = { ConsoleNotifier };
