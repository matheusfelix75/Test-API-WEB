const common = {
  paths: ['api/features/**/*.feature', 'web/features/**/*.feature'],
  requireModule: ['tsx/cjs'],
  require: ['api/features/**/*.ts', 'web/features/**/*.ts'],
};

module.exports = {
  // npm run test:bdd  -> semua skenario, kecuali temuan yang sudah diketahui (@known-issue)
  default: {
    ...common,
    tags: 'not @known-issue',
    // Ulangi 1 kali jika gagal, untuk mengatasi gangguan jaringan sesaat (misalnya ECONNRESET) pada API publik.
    retry: 1,
    format: ['progress-bar', 'html:results/cucumber-report.html', 'json:results/cucumber.json'],
  },
  // npm run test:known-issue  -> hanya skenario @known-issue (diharapkan GAGAL sampai bug diperbaiki)
  known_issue: {
    ...common,
    tags: '@known-issue',
    format: ['progress', 'html:results/known-issue-report.html'],
  },
};
