module.exports = {
  default: {
    paths: ['features/**/*.feature'],
    requireModule: ['tsx/cjs'],
    require: ['features/**/*.ts'],
    format: ['progress-bar', 'html:results/cucumber-report.html', 'json:results/cucumber.json'],
  },
};

