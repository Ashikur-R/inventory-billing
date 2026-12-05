class ReportService {
  constructor(reportRepository) { this.reports = reportRepository; }
  summary() {
    return {
      totals: this.reports.totals(),
      topProducts: this.reports.topProducts(),
      daily: this.reports.dailySales(),
    };
  }
}

module.exports = { ReportService };
