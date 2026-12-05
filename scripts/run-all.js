// Menjalankan semua test, membuat laporan, lalu membuka laporan di browser.
// Cara pakai: npm run test:all
const { spawnSync, spawn } = require('child_process');
const path = require('path');

const run = (cmd) => spawnSync(cmd, { stdio: 'inherit', shell: true }).status;

console.log('\n=== 1/3 Menjalankan test Playwright ===');
const pw = run('npx playwright test');
console.log('\n=== 2/3 Menjalankan test Cucumber ===');
const cu = run('npx cucumber-js');

console.log('\n=== 3/3 Membuat laporan ===');
run('node scripts/build-report.js');

// Buka laporan (dilewati di CI atau jika diberi --no-open)
const file = path.resolve('report', 'index.html');
if (!process.env.CI && !process.argv.includes('--no-open')) {
  const opener =
    process.platform === 'win32' ? ['cmd', ['/c', 'start', '""', file]]
    : process.platform === 'darwin' ? ['open', [file]]
    : ['xdg-open', [file]];
  spawn(opener[0], opener[1], { stdio: 'ignore', detached: true }).unref();
  console.log(`\nLaporan dibuka di browser: ${file}`);
}

// Kode keluar 1 jika ada test gagal (berguna untuk CI)
process.exit(pw || cu ? 1 : 0);

