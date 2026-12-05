// Membuat folder `report/` berisi halaman ringkasan yang mudah dibaca non-teknis.
// Cara pakai: npm run report   (jalankan setelah test selesai)
const fs = require('fs');
const path = require('path');

const OUT = 'report';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const readJson = (p) => (fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null);
const detik = (ms) => (ms / 1000).toFixed(1) + ' dtk';

// ---------- Baca hasil Playwright ----------
function readPlaywright() {
  const data = readJson('results/playwright.json');
  if (!data) return [];
  const rows = [];
  const walk = (suite, group) => {
    const name = suite.title && !suite.title.endsWith('.ts') ? suite.title : group;
    for (const spec of suite.specs || []) {
      const t = spec.tests?.[0];
      const r = t?.results?.[t.results.length - 1];
      const status = t?.status === 'skipped' ? 'skip' : spec.ok ? 'pass' : 'fail';
      rows.push({ group: name || 'Lainnya', title: spec.title, status, ms: r?.duration ?? 0 });
    }
    for (const s of suite.suites || []) walk(s, name);
  };
  for (const s of data.suites || []) walk(s, '');
  return rows;
}

// ---------- Baca hasil Cucumber ----------
function readCucumber() {
  const data = readJson('results/cucumber.json');
  if (!data) return [];
  const rows = [];
  for (const f of data) {
    for (const e of f.elements || []) {
      if (e.type !== 'scenario') continue;
      const steps = e.steps || [];
      const failed = steps.some((s) => s.result?.status === 'failed');
      const undef = steps.some((s) => ['undefined', 'pending', 'ambiguous'].includes(s.result?.status));
      const ns = steps.reduce((a, s) => a + (s.result?.duration || 0), 0);
      rows.push({ group: f.name, title: e.name, status: failed ? 'fail' : undef ? 'skip' : 'pass', ms: ns / 1e6 });
    }
  }
  return rows;
}

const label = { pass: 'Lulus', fail: 'Gagal', skip: 'Dilewati' };

function section(titleText, rows) {
  if (!rows.length) return `<h2>${esc(titleText)}</h2><p class="muted">Belum ada hasil.</p>`;
  const groups = {};
  rows.forEach((r) => (groups[r.group] ||= []).push(r));
  let html = `<h2>${esc(titleText)}</h2>`;
  for (const [g, items] of Object.entries(groups)) {
    html += `<h3>${esc(g)}</h3><table><thead><tr><th>Skenario yang diperiksa</th><th>Hasil</th><th>Waktu</th></tr></thead><tbody>`;
    for (const r of items) {
      html += `<tr><td>${esc(r.title)}</td><td><span class="badge ${r.status}">${label[r.status]}</span></td><td>${detik(r.ms)}</td></tr>`;
    }
    html += '</tbody></table>';
  }
  return html;
}

const pw = readPlaywright();
const cu = readCucumber();
const all = [...pw, ...cu];
const count = (s) => all.filter((r) => r.status === s).length;
const total = all.length;
const pass = count('pass');
const fail = count('fail');
const skip = count('skip');
const ok = total > 0 && fail === 0;
const persen = total ? Math.round((pass / total) * 100) : 0;
const waktu = new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'full', timeStyle: 'short' }) + ' WIB';
const commit = (process.env.GITHUB_SHA || '').slice(0, 7);

// ---------- Salin laporan detail ----------
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const links = [];
if (fs.existsSync('playwright-report')) {
  fs.cpSync('playwright-report', path.join(OUT, 'playwright'), { recursive: true });
  links.push(['playwright/index.html', 'Detail teknis: Playwright']);
}
if (fs.existsSync('results/cucumber-report.html')) {
  fs.copyFileSync('results/cucumber-report.html', path.join(OUT, 'cucumber.html'));
  links.push(['cucumber.html', 'Detail teknis: Cucumber']);
}

const banner = total === 0
  ? ['warn', 'Belum ada hasil test', 'Test belum dijalankan atau hasilnya tidak ditemukan.']
  : ok
    ? ['ok', 'SEMUA TEST LULUS', 'Semua pemeriksaan API berjalan sesuai harapan.']
    : ['bad', 'ADA TEST YANG GAGAL', `${fail} pemeriksaan tidak sesuai harapan. Mohon hubungi tim QA untuk tindak lanjut.`];

const html = `<!doctype html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Laporan Hasil Pengujian API</title>
<style>
 body{font-family:Segoe UI,Arial,sans-serif;margin:0;background:#f4f5f7;color:#172b4d}
 .wrap{max-width:960px;margin:0 auto;padding:24px}
 h1{margin:0 0 4px} h2{margin-top:36px;border-bottom:2px solid #dfe1e6;padding-bottom:6px} h3{margin:20px 0 8px;color:#42526e}
 .muted{color:#6b778c}
 .banner{padding:20px;border-radius:8px;margin:20px 0;color:#fff}
 .banner.ok{background:#1f845a}.banner.bad{background:#c9372c}.banner.warn{background:#946f00}
 .banner b{font-size:1.4em;display:block}
 .cards{display:flex;gap:12px;flex-wrap:wrap}
 .card{flex:1;min-width:140px;background:#fff;border-radius:8px;padding:16px;text-align:center;box-shadow:0 1px 2px #0002}
 .card .n{font-size:2em;font-weight:700}
 .pass .n{color:#1f845a}.fail .n{color:#c9372c}.skip .n{color:#946f00}
 .bar{height:12px;background:#dfe1e6;border-radius:6px;overflow:hidden;margin:16px 0}
 .bar div{height:100%;background:#1f845a;width:${persen}%}
 table{width:100%;border-collapse:collapse;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 1px 2px #0002}
 th,td{padding:10px 12px;text-align:left;border-bottom:1px solid #ebecf0;font-size:.95em}
 th{background:#f4f5f7;color:#42526e}
 .badge{padding:2px 10px;border-radius:12px;font-size:.85em;font-weight:600;color:#fff}
 .badge.pass{background:#1f845a}.badge.fail{background:#c9372c}.badge.skip{background:#946f00}
 .links a{display:inline-block;margin:6px 12px 0 0;color:#0c66e4}
 details{background:#fff;border-radius:8px;padding:12px 16px;margin-top:24px;box-shadow:0 1px 2px #0002}
 footer{margin-top:40px;color:#6b778c;font-size:.85em}
</style></head><body><div class="wrap">
<h1>Laporan Hasil Pengujian API</h1>
<div class="muted">Dijalankan: ${esc(waktu)}${commit ? ' &middot; versi ' + esc(commit) : ''}</div>

<div class="banner ${banner[0]}"><b>${esc(banner[1])}</b>${esc(banner[2])}</div>

<div class="cards">
 <div class="card"><div class="n">${total}</div>Total pemeriksaan</div>
 <div class="card pass"><div class="n">${pass}</div>Lulus</div>
 <div class="card fail"><div class="n">${fail}</div>Gagal</div>
 <div class="card skip"><div class="n">${skip}</div>Dilewati</div>
</div>
<div class="bar"><div></div></div>
<div class="muted">Tingkat keberhasilan: <b>${persen}%</b></div>

${section('Pengujian Playwright', pw)}
${section('Pengujian Cucumber (skenario bahasa sehari-hari)', cu)}

<details><summary><b>Cara membaca laporan ini</b></summary>
<ul>
 <li><b>Lulus</b>: hasil dari sistem sesuai dengan yang diharapkan.</li>
 <li><b>Gagal</b>: ada perbedaan antara hasil sistem dan yang diharapkan. Perlu dicek oleh tim.</li>
 <li><b>Dilewati</b>: pemeriksaan tidak dijalankan.</li>
 <li>Setiap baris adalah satu pemeriksaan otomatis terhadap API (layanan di balik aplikasi).</li>
</ul></details>

${links.length ? `<h2>Laporan detail (untuk tim teknis)</h2><div class="links">${links.map(([h, t]) => `<a href="${h}">${esc(t)}</a>`).join('')}</div>` : ''}
<footer>Dibuat otomatis. Tidak perlu login untuk membaca laporan ini.</footer>
</div></body></html>`;

fs.writeFileSync(path.join(OUT, 'index.html'), html);
console.log(`Laporan dibuat: ${path.resolve(OUT, 'index.html')}  (${pass}/${total} lulus, ${fail} gagal)`);
