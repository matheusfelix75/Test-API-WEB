module.exports = {
  default: {
    paths: ['api/features/**/*.feature'],
    requireModule: ['tsx/cjs'],
    require: ['api/features/**/*.ts'],
    format: ['progress-bar', 'html:results/cucumber-report.html', 'json:results/cucumber.json'],
  },
};

