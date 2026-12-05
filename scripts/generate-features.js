// Membuat file .feature dari template + data CSV.
// Template : api/features/templates/*.feature.tpl
// Hasil    : api/features/generated/*.feature   (JANGAN diedit manual, akan ditimpa)
//
// Di template, tulis satu baris penanda di tempat tabel Examples:
//     # examples-csv: api/data/csv/nama-file.csv
// Baris itu diganti dengan "Examples:" + tabel dari isi CSV.
//
// Dijalankan otomatis sebelum `npm run test:bdd` dan `npm run test:known-issue`.
// Manual: npm run generate:features
const fs = require('fs');
const path = require('path');

const TEMPLATE_DIR = 'api/features/templates';
const OUTPUT_DIR = 'api/features/generated';
const MARKER = /^(\s*)#\s*examples-csv:\s*(.+?)\s*$/;

/** Membaca CSV. Mendukung tanda kutip, koma di dalam kutip, BOM, dan pemisah "," atau ";" (Excel Indonesia). */
function parseCsv(text, file) {
  text = text.replace(/^\uFEFF/, '');
  const firstLine = text.split(/\r?\n/, 1)[0];
  const delimiter = (firstLine.match(/;/g) || []).length > (firstLine.match(/,/g) || []).length ? ';' : ',';

  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delimiter) { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += ch;
  }
  if (quoted) throw new Error(`${file}: ada tanda kutip (") yang tidak ditutup`);
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }

  const data = rows.map((r) => r.map((c) => c.trim())).filter((r) => r.some((c) => c !== ''));
  if (data.length < 2) throw new Error(`${file}: minimal harus ada 1 baris judul kolom dan 1 baris data`);
  const width = data[0].length;
  data.forEach((r, i) => {
    if (r.length !== width) {
      throw new Error(`${file}: baris ${i + 1} punya ${r.length} kolom, seharusnya ${width} (sesuai baris judul)`);
    }
  });
  if (data[0].some((h) => h === '')) throw new Error(`${file}: ada judul kolom yang kosong`);
  return data;
}

/** Mengubah data menjadi tabel Gherkin yang rapi. Karakter "|" dan "\" di-escape. */
function toGherkinTable(data, indent) {
  const esc = (s) => s.replace(/\\/g, '\\\\').replace(/\|/g, '\\|');
  const cells = data.map((r) => r.map(esc));
  const widths = cells[0].map((_, c) => Math.max(...cells.map((r) => r[c].length)));
  return cells.map((r) => `${indent}  | ${r.map((v, c) => v.padEnd(widths[c])).join(' | ')} |`).join('\n');
}

function generate() {
  if (!fs.existsSync(TEMPLATE_DIR)) return;
  fs.rmSync(OUTPUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  for (const name of fs.readdirSync(TEMPLATE_DIR).filter((f) => f.endsWith('.feature.tpl'))) {
    const tplFile = path.join(TEMPLATE_DIR, name);
    const lines = fs.readFileSync(tplFile, 'utf8').split(/\r?\n/);
    let tables = 0;
    const out = lines.map((line) => {
      const m = line.match(MARKER);
      if (!m) return line;
      const [, indent, csvFile] = m;
      if (!fs.existsSync(csvFile)) throw new Error(`${tplFile}: file CSV tidak ditemukan: ${csvFile}`);
      const data = parseCsv(fs.readFileSync(csvFile, 'utf8'), csvFile);
      tables++;
      return `${indent}# Data dari ${csvFile} (${data.length - 1} baris)\n${indent}Examples:\n${toGherkinTable(data, indent)}`;
    });
    const header = `# FILE INI DIBUAT OTOMATIS dari ${tplFile.replace(/\\/g, '/')}. JANGAN DIEDIT.\n# Ubah template atau file CSV-nya, lalu jalankan: npm run generate:features\n`;
    const target = path.join(OUTPUT_DIR, name.replace(/\.tpl$/, ''));
    fs.writeFileSync(target, header + out.join('\n'));
    console.log(`Dibuat: ${target.replace(/\\/g, '/')} (${tables} tabel dari CSV)`);
  }
}

try {
  generate();
} catch (e) {
  console.error(`\nGagal membuat feature dari CSV:\n  ${e.message}\n`);
  process.exit(1);
}
