# Panduan API Testing: Playwright + Cucumber

Panduan ini untuk orang non-teknis. Ikuti urutan dari atas ke bawah. Tersedia untuk **Windows** dan **macOS (MacBook)**.

---

## Daftar Isi
1. [Apa yang akan Anda dapat](#1-apa-yang-akan-anda-dapat)
2. [Persiapan (sekali saja)](#2-persiapan-sekali-saja)
3. [Menjalankan project ini yang sudah jadi](#3-menjalankan-project-ini-yang-sudah-jadi)
4. [Membuat project dari nol (opsional)](#4-membuat-project-dari-nol-opsional)
5. [Memahami contoh test](#5-memahami-contoh-test)
6. [Menambah test baru](#6-menambah-test-baru)
7. [Mengatur environment dan token](#7-mengatur-environment-dan-token)
8. [Melihat report](#8-melihat-report)
9. [Masalah umum dan solusinya](#9-masalah-umum-dan-solusinya)
10. [Kamus istilah](#10-kamus-istilah)
11. [Git: menyimpan dan membagikan pekerjaan](#11-git-menyimpan-dan-membagikan-pekerjaan)
12. [Laporan online untuk non-teknis](#12-laporan-online-yang-bisa-dibaca-non-teknis-github-pages)
13. [Daftar dependency](#13-daftar-dependency-alat-yang-dipakai)

---

## 1. Apa yang akan Anda dapat

| Hal | Keterangan |
|---|---|
| Playwright | Alat untuk mengirim permintaan ke API dan memeriksa jawabannya |
| Cucumber | Menulis skenario test dengan kalimat biasa (bahasa Indonesia) |
| Contoh siap pakai | Memakai API publik gratis (jsonplaceholder dan PokeAPI), tanpa login |

**API testing** itu seperti memesan makanan lewat pelayan. Kode kita mengirim pesanan (*request*), server membalas (*response*), lalu kita cek apakah balasannya benar. Tidak ada tampilan aplikasi yang dibuka.

---

## 2. Persiapan (sekali saja)

Anda butuh 3 hal: **Node.js**, **Git** (opsional), dan **VS Code** atau Kiro (editor).

### 2.1 Install Node.js (wajib)

**Windows**
1. Buka https://nodejs.org lalu unduh versi **LTS** (versi 20 atau lebih baru).
2. Jalankan installer, klik **Next** terus sampai selesai. Biarkan semua pilihan default.
3. **Tutup lalu buka ulang** PowerShell.

**macOS**
1. Buka https://nodejs.org lalu unduh installer **LTS** untuk macOS (`.pkg`).
2. Buka file `.pkg`, ikuti langkahnya sampai selesai.
3. Tutup lalu buka ulang aplikasi **Terminal** (tekan `Cmd + Spasi`, ketik `Terminal`, Enter).

### 2.2 Cek instalasi

Buka terminal (Windows: **PowerShell**, Mac: **Terminal**), lalu ketik:

```
node -v
npm -v
```

Hasil yang benar: muncul nomor versi, misalnya `v22.x.x` dan `10.x.x`. Jika muncul "command not found" atau "not recognized", tutup terminal, buka lagi, dan coba ulang. Jika masih gagal, install ulang Node.js.

### 2.3 Install editor (disarankan)

Unduh **Visual Studio Code** dari https://code.visualstudio.com (Windows dan Mac sama). Pasang ekstensi **Cucumber (Gherkin) Full Support** agar file `.feature` berwarna dan mudah dibaca.

### 2.4 Windows saja: izinkan menjalankan perintah npm

Jika muncul error "running scripts is disabled", buka PowerShell dan jalankan:

```
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```
Ketik `Y` lalu Enter.

---

## 3. Menjalankan project ini yang sudah jadi

### 3.1 Buka folder project di terminal

**Windows (PowerShell)**
```
cd "C:\Users\NAMA_ANDA\Documents\Test 1"
```

**macOS (Terminal)**
```
cd ~/Documents/"Test 1"
```
Ganti lokasi sesuai tempat Anda menyimpan folder. Tips: ketik `cd ` (dengan spasi) lalu seret folder ke jendela terminal.

### 3.2 Install semua kebutuhan (sekali saja)

```
npm install
```
Tunggu sampai selesai. Folder `node_modules` akan muncul. **Tidak perlu** menjalankan `npx playwright install`, karena API testing tidak memakai browser.

### 3.3 Buat file pengaturan

Salin `.env.example` menjadi `.env.dev`.

**Windows**
```
Copy-Item .env.example .env.dev
```

**macOS**
```
cp .env.example .env.dev
```

Isi file `.env.dev`:
```
BASE_URL=https://jsonplaceholder.typicode.com
API_TOKEN=
```

### 3.4 Jalankan test

| Tujuan | Perintah |
|---|---|
| Test Playwright (semua) | `npm test` |
| Test Cucumber (skenario bahasa Indonesia) | `npm run test:bdd` |
| Temuan yang sudah diketahui (`@known-issue`, diharapkan gagal) | `npm run test:known-issue` |
| Buat ulang feature dari CSV | `npm run generate:features` |
| Satu file saja | `npx playwright test api/tests/contoh/pokemon.spec.ts` |
| Buka report visual | `npm run test:report` |
| **Semua test + laporan terbuka otomatis** | `npm run test:all` |
| Laporan ringkas non-teknis (dari hasil terakhir) | `npm run report` lalu buka `report/index.html` |

Hasil yang benar: tertulis `passed` dan **tidak ada** tulisan `failed`.

Contoh hasil sukses:
```
6 passed (1.9s)
2 scenarios (2 passed)
```

---

## 4. Membuat project dari nol (opsional)

Lewati bagian ini jika folder project sudah ada. Perintah sama untuk Windows dan Mac, kecuali dicatat.

**Langkah 1. Buat folder dan masuk ke dalamnya**

Windows:
```
mkdir "Test 1"
cd "Test 1"
```
Mac:
```
mkdir "Test 1"
cd "Test 1"
```

**Langkah 2. Inisialisasi project**
```
npm init -y
```

**Langkah 3. Install Playwright dan pendukungnya**
```
npm i -D @playwright/test dotenv typescript @types/node
```

**Langkah 4. Install Cucumber**
```
npm i -D @cucumber/cucumber tsx ajv
```
> `ajv` dipakai untuk validasi struktur response (JSON Schema).
> Catatan: kita memakai `tsx`, bukan `ts-node`, karena `ts-node` tidak cocok dengan versi TypeScript terbaru dan menimbulkan error `Cannot read properties of undefined (reading 'fileExists')`.

**Langkah 5. Buat struktur folder**

Windows:
```
mkdir api\requests, api\data, api\schemas, api\tests\booking, api\tests\posts, api\tests\contoh, api\features\steps, api\features\support
```
Mac:
```
mkdir -p api/requests api/data api/schemas api/tests/booking api/tests/posts api/tests/contoh api/features/steps api/features/support
```

**Langkah 6. Tambah perintah singkat di `package.json`**

Bagian `"scripts"` diisi:
```json
"scripts": {
  "test": "playwright test",
  "test:report": "playwright show-report",
  "test:bdd": "cucumber-js"
}
```

**Langkah 7. Buat file-file berikut** (isi lengkap ada di bagian 5 dan di folder project ini):

| File | Fungsi |
|---|---|
| `playwright.config.ts` | Pengaturan utama Playwright |
| `.env.dev` dan `.env.example` | Alamat API dan token |
| `.gitignore` | Daftar file yang tidak ikut disimpan di Git |
| `tsconfig.json` | Pengaturan TypeScript |
| `api/routes.ts` | Daftar semua endpoint di satu tempat |
| `api/constants.ts` | Nilai tetap: base URL, akun contoh, batas waktu respons |
| `api/requests/posts.requests.ts` | Satu fungsi per endpoint `/posts` |
| `api/requests/pokemon.requests.ts` | Fungsi untuk PokeAPI |
| `api/requests/petstore.requests.ts` | Fungsi untuk Swagger Petstore (pet dan order) |
| `api/swagger/petstore.swagger.json` | Salinan dokumentasi Swagger Petstore |
| `api/schemas/swagger.validator.ts` | Validasi response langsung dari Swagger |
| `api/features/petstore.feature` | Skenario yang diturunkan dari Swagger |
| `api/features/steps/petstore.steps.ts` | Kode di balik skenario Petstore |
| `api/data/csv/petstore-pets.csv` | Data Examples dalam format CSV |
| `api/features/templates/petstore-csv.feature.tpl` | Template skenario yang tabel Examples-nya diambil dari CSV |
| `scripts/generate-features.js` | Menggabungkan template dan CSV menjadi file `.feature` |
| `api/data/posts.data.ts` | Data contoh untuk test |
| `api/tests/posts/posts.spec.ts` | Test Playwright untuk posts |
| `api/tests/booking/booking.spec.ts` | Test lanjutan Playwright (Restful-Booker) |
| `api/requests/booking.requests.ts` | Satu fungsi per endpoint booking: login, token, CRUD |
| `api/schemas/booking.schema.ts` | Validasi struktur response (JSON Schema) |
| `api/data/booking.data.ts` | Pembuat data booking unik |
| `api/features/booking.feature` | Skenario Cucumber untuk booking |
| `api/features/steps/booking.steps.ts` | Kode di balik skenario booking |
| `api/features/booking-outline.feature` | Skenario data-driven (Scenario Outline + Examples) |
| `api/features/steps/booking-outline.steps.ts` | Kode di balik skenario data-driven |
| `api/tests/contoh/pokemon.spec.ts` | Contoh untuk pemula |
| `api/features/pokemon.feature` | Scenario Cucumber |
| `api/features/steps/pokemon.steps.ts` | Kode di balik tiap kalimat skenario (Given, When, Then) |
| `api/features/support/world.ts` | Data bersama antar step, koneksi API, dan pembersihan data |
| `cucumber.js` | Pengaturan Cucumber |

Isi `cucumber.js`:
```js
module.exports = {
  default: {
    paths: ['api/features/**/*.feature'],
    requireModule: ['tsx/cjs'],
    require: ['api/features/**/*.ts'],
    format: ['progress-bar', 'html:results/cucumber-report.html'],
  },
};
```

---

## 5. Memahami contoh test

### 5.1 Contoh Playwright: `api/tests/contoh/pokemon.spec.ts`

API yang dipakai: PokeAPI (`https://pokeapi.co`), gratis tanpa login.

Alurnya 4 langkah:

| Langkah | Kode | Arti |
|---|---|---|
| 1. Kirim permintaan | `request.get('https://pokeapi.co/api/v2/pokemon/pikachu')` | "Tolong berikan data Pikachu". GET dipakai untuk mengambil data. |
| 2. Cek status code | `expect(response.status()).toBe(200)` | 200 = berhasil, 404 = tidak ditemukan, 500 = server error |
| 3. Baca isi jawaban | `await response.json()` | Jawaban API berbentuk JSON: `{ kunci: nilai }` |
| 4. Cek isi data | `expect(data.name).toBe('pikachu')` | Bandingkan nilai asli dengan yang diharapkan. Beda = test gagal. |

Test kedua adalah **tes negatif**: meminta Pokemon yang tidak ada dan mengharapkan status **404**. QA perlu menguji kasus sukses dan kasus gagal.

**Latihan:** ubah `toBe(25)` menjadi `toBe(26)`, jalankan lagi. Test akan gagal dan menunjukkan nilai yang diharapkan dibanding nilai asli. Kembalikan ke 25 setelahnya.

### 5.2 Contoh Cucumber: `api/features/pokemon.feature`

```gherkin
Feature: Data Pokemon

  Scenario: Minta data Pikachu
    Given saya menggunakan layanan PokeAPI
    When saya meminta data pokemon "pikachu"
    Then status code harus 200
    And nama pokemon harus "pikachu"
    And tipe pokemon harus "electric"

  Scenario: Minta pokemon yang tidak ada
    Given saya menggunakan layanan PokeAPI
    When saya meminta data pokemon "bukan-pokemon"
    Then status code harus 404
```

Cara membacanya:

| Kata | Arti |
|---|---|
| `Feature` | Judul besar yang diuji |
| `Scenario` | Satu kasus uji |
| `Given` | Kondisi awal atau persiapan |
| `When` | Aksi yang dilakukan |
| `Then` | Hasil yang diharapkan |
| `And` | Tambahan dari baris sebelumnya |

Setiap kalimat dihubungkan ke kode di `api/features/steps/pokemon.steps.ts`. Bagian `{string}` dan `{int}` mengambil nilai dari kalimat, misalnya `"pikachu"` atau `200`.

Berkas pendukung:
- `api/features/support/world.ts` menyimpan data bersama antar step (response, ID booking). Koneksi API dibuat oleh step `Given`, dan ditutup otomatis setelah skenario selesai. Data booking yang dibuat juga dihapus otomatis.

### 5.3 Contoh Playwright lengkap CRUD: `api/tests/posts/posts.spec.ts`

Memakai API `https://jsonplaceholder.typicode.com` dan menguji 6 hal:

| Test | Metode | Harapan |
|---|---|---|
| Ambil daftar posts | GET `/posts` | 200, hasil berupa daftar |
| Ambil 1 post | GET `/posts/1` | 200, ada `id`, `userId`, `title`, `body` |
| Post tidak ada | GET `/posts/99999` | 404 |
| Buat post | POST `/posts` | 201, data sesuai kiriman |
| Ubah post | PUT `/posts/1` | 200, judul berubah |
| Hapus post | DELETE `/posts/1` | 200 |

Metode HTTP singkatnya: **GET** ambil data, **POST** buat data, **PUT** ubah data, **DELETE** hapus data.

---

### 5.4 Contoh lanjutan: Restful-Booker (login, token, alur lengkap)

API: `https://restful-booker.herokuapp.com` (publik, gratis). Cocok untuk latihan karena mirip kasus nyata: ada login, token, dan data yang saling berkaitan.

Perintah:

| Tujuan | Perintah |
|---|---|
| Playwright (16 test) | `npx playwright test api/tests/booking` |
| Cucumber (skenario di `api/features/booking.feature`) | `npm run test:bdd` |

Yang diuji dan mengapa penting:

| Topik | Penjelasan |
|---|---|
| Autentikasi | Login dulu, ambil token, lalu kirim token di request yang butuh izin |
| Validasi schema | Seluruh struktur response dicek (nama field, tipe data, format tanggal), bukan hanya beberapa nilai |
| Setup dan teardown | Tiap test membuat datanya sendiri dan menghapusnya setelah selesai, sehingga test tidak saling mengganggu |
| Tes negatif dan keamanan | Hapus atau ubah data tanpa token harus ditolak (403). ID tidak ada harus 404 |
| PUT vs PATCH | PUT mengganti seluruh data. PATCH hanya mengubah field yang dikirim |
| Pencarian | Filter berdasarkan nama belakang harus menemukan data yang baru dibuat |
| Response time | Respons harus di bawah 3 detik |
| Data-driven | Satu test dijalankan dengan banyak nilai (di Cucumber: `Scenario Outline` + tabel `Examples`) |

Perilaku khusus API ini (sudah disesuaikan di test): login dengan password salah membalas **200** dengan pesan `Bad credentials` (bukan 401), dan hapus berhasil membalas **201**. Pada API sungguhan, status code mengikuti kontrak dari tim developer.
---

### 5.5 Data-driven dengan Scenario Outline: `api/features/booking-outline.feature`

Satu skenario ditulis sekali, lalu dijalankan otomatis untuk setiap baris di tabel `Examples`. Nilai `<depan>` dalam skenario diganti dengan isi kolom `depan` pada tiap baris.

```gherkin
Scenario Outline: Login dengan berbagai kombinasi kredensial
  Given saya menggunakan layanan Restful-Booker
  When saya login dengan username "<username>" dan password "<password>"
  Then login harus <hasil>

  Examples:
    | username | password    | hasil    |
    | admin    | password123 | berhasil |
    | admin    | salah       | ditolak  |
    | salah    | password123 | ditolak  |
```
Contoh di atas dijalankan 3 kali. Menambah kasus uji cukup dengan menambah satu baris di tabel, tanpa menulis kode.

| Outline | Yang diuji | Jumlah baris |
|---|---|---|
| Membuat booking data valid | Berbagai nama, harga, deposit, tanggal, dan karakter khusus. Response dicek terhadap data kiriman dan schema | 5 |
| Booking tanpa field wajib | Setiap field wajib dihilangkan satu per satu, harapannya ditolak (500) | 5 |
| Login berbagai kredensial | Kombinasi username dan password benar, salah, atau kosong | 5 |
| Pencarian dengan filter | Filter `lastname`, dan gabungan `firstname,lastname` | 2 |
| Ubah satu field (PATCH) | `firstname`, `lastname`, `additionalneeds`, `totalprice` | 4 |

Temuan dari uji coba API ini yang perlu diketahui tim:
- Field wajib yang hilang membalas **500** (error server), padahal seharusnya **400** (permintaan salah).
- API menerima harga negatif, harga berupa teks, dan tanggal yang tidak valid dengan status **200**. Belum ada validasi data, jadi tidak ada skenario penolakan untuk kasus ini.

Jalankan dengan `npm run test:bdd`. Hanya skenario data-driven ini: `npx cucumber-js --tags @outline`.

---
### 5.6 Pola penulisan request: satu fungsi per endpoint

Semua pemanggilan API ditulis sebagai fungsi kecil di `api/requests/`, dengan pola yang sama:

```ts
export const postCreateBooking = (api: APIRequestContext, parameter: BookingParameter) =>
  api.post(ROUTES.BOOKING, { data: toBookingBody(parameter) });

export const patchBooking = (api: APIRequestContext, parameter: BookingParameter) =>
  api.patch(bookingPath(parameter), { headers: authHeaders(parameter), data: toBookingBody(parameter) });
```

| Bagian | Penjelasan |
|---|---|
| `api` | Koneksi Playwright (`request`) yang dikirim dari test atau step |
| `parameter` | Satu objek berisi semua nilai: `booking_id`, `token`, `firstname`, dan seterusnya. Isi hanya yang perlu |
| `ROUTES.BOOKING_BY_ID` | Alamat endpoint diambil dari `api/routes.ts`. Placeholder `:booking_id` diganti saat dipanggil |
| `MOCK_DATA`, `BASE_URL` | Nilai tetap diambil dari `api/constants.ts` |
| Field kosong | Field yang tidak diisi tidak ikut terkirim. Karena itu tes "tanpa field wajib" cukup menghapus field dari `parameter` |
| Tanpa `token` | Header otorisasi tidak dikirim. Dipakai untuk tes "tanpa login" |

Contoh pemakaian di test:
```ts
const res = await patchBooking(request, { booking_id: 10, token, firstname: 'Budi' });
```

Token dan ID booking **tidak disimpan di variabel global**. Di Playwright token dibuat per test lewat fixture, dan di Cucumber disimpan di `World` per skenario. Dengan begitu test yang berjalan paralel tidak saling menimpa.

Catatan: `api/tests/contoh/pokemon.spec.ts` sengaja tetap memanggil API langsung, karena fungsinya sebagai contoh belajar paling sederhana.

---
### 5.7 Test berdasarkan dokumentasi Swagger: Petstore

API: **Swagger Petstore** (`https://petstore.swagger.io`), contoh resmi dari tim Swagger. Dokumentasinya (Swagger 2.0) disalin ke `api/swagger/petstore.swagger.json`, sehingga test tidak bergantung pada perubahan dokumen online.

**Cara menyusun skenario dari Swagger**

| Informasi di Swagger | Menjadi skenario |
|---|---|
| Method dan path, misalnya `POST /pet` | Skenario positif |
| `enum` (status pet: available, pending, sold) | Satu baris `Examples` per nilai enum |
| `responses` (404 Pet not found) | Skenario negatif dengan status dan pesan yang didokumentasikan |
| `required`, `minimum`, tipe data | Skenario validasi input (lihat temuan di bawah) |
| Definisi `Pet`, `Order` | Response divalidasi otomatis terhadap definisi tersebut |

Setiap skenario di `api/features/petstore.feature` diberi komentar `# Swagger: ...` yang menunjukkan bagian dokumentasi yang menjadi dasarnya.

**Validasi otomatis dari Swagger** (`api/schemas/swagger.validator.ts`)

| Kalimat di feature | Yang dicek |
|---|---|
| `response harus sesuai definisi Swagger "Pet"` | Response cocok dengan definisi `Pet` |
| `response harus sesuai dokumentasi Swagger "GET /pet/{petId}"` | Status code terdokumentasi untuk endpoint itu, dan body cocok dengan schema response-nya |

Schema tidak ditulis ulang secara manual. Jika API atau Swagger berubah tanpa yang lain ikut diperbarui, test langsung gagal.

**Skenario yang dibuat**

| Scenario Outline | Baris Examples |
|---|---|
| Menambah pet dengan setiap status valid, lalu membacanya kembali | 3 |
| Mencari pet berdasarkan status | 3 |
| Mengubah nama dan status pet (PUT) | 3 |
| Membaca pet yang tidak ada (404) | 3 |
| Menghapus pet (Scenario biasa) | 1 |
| Membuat order dengan setiap status valid, lalu membacanya kembali | 3 |

Semua skenario di atas memakai `Background`, yaitu langkah `Given` yang otomatis dijalankan di awal setiap skenario dalam file itu.

**Temuan: server tidak sesuai Swagger (`@known-issue`)**

Hasil yang diharapkan diambil dari Swagger, lalu dibandingkan dengan perilaku asli server:

| Kasus | Menurut Swagger | Aktual |
|---|---|---|
| Tambah pet tanpa `name` (wajib) | 405 | 200 |
| Tambah pet tanpa `photoUrls` (wajib) | 405 | 200 |
| Tambah pet dengan status di luar enum | 405 | 200 |
| Tambah pet dengan JSON rusak | 405 | 400 |
| Baca pet dengan id berupa teks | 400 | 404 |
| Buat order dengan status di luar enum | 400 | 200 |
| Baca order dengan id di bawah minimum (0) | 400 | 404 |

Skenario ini ditandai `@known-issue`. Praktik umum QA untuk bug yang sudah diketahui: skenarionya tidak dihapus dan hasil yang salah tidak "dikunci" sebagai benar. Skenario dipisahkan agar run harian tetap hijau, dan tetap bisa dijalankan untuk mengecek apakah bug sudah diperbaiki:

```
npm run test:known-issue
```
Saat ini ketujuhnya **gagal** (memang diharapkan). Jika suatu saat lulus, artinya bug sudah diperbaiki dan tag `@known-issue` bisa dihapus.

**Perintah**

| Tujuan | Perintah |
|---|---|
| Hanya skenario Petstore | `npx cucumber-js --tags @petstore` |
| Hanya temuan (diharapkan gagal) | `npm run test:known-issue` |

**Catatan teknis**
- Petstore adalah server publik bersama. ID pet dan order dibuat unik, dan semua data dihapus otomatis setelah skenario (hook `After` di `world.ts`).
- Server kadang butuh waktu sebelum data baru terlihat. Step "membaca" dan "mencari" mengulang request hingga 10 detik.
- Base URL `https://petstore.swagger.io/v2/` diakhiri `/` dan route ditulis tanpa `/` di depan (`pet/:pet_id`), agar bagian `/v2` tidak hilang.
- Untuk mengirim JSON rusak, body dikirim sebagai `Buffer`. Teks biasa akan dibungkus Playwright menjadi string JSON yang valid.

---
### 5.8 Data Examples dari file CSV (bisa diedit di Excel)

Tabel `Examples` bisa diambil dari file CSV. Tim cukup mengedit data di Excel, tanpa menyentuh file `.feature`.

**File yang terlibat**

| File | Fungsi | Boleh diedit? |
|---|---|---|
| `api/data/csv/petstore-pets.csv` | Data uji | **Ya**, ini yang diubah sehari-hari |
| `api/features/templates/petstore-csv.feature.tpl` | Skenario tanpa tabel Examples, berisi penanda `# examples-csv: ...` | Ya, jika langkah skenario berubah |
| `api/features/generated/petstore-csv.feature` | Hasil gabungan template dan CSV | **Tidak**, dibuat ulang otomatis setiap run |
| `scripts/generate-features.js` | Pembuat file hasil | Tidak perlu |

**Cara kerja**
1. `npm run test:bdd` (atau `npm run test:all`) otomatis menjalankan `npm run generate:features` lebih dulu.
2. Skrip membaca setiap template, lalu mengganti baris `# examples-csv: <file>` dengan `Examples:` dan tabel dari CSV.
3. Cucumber menjalankan file hasil. Setiap baris CSV tampil sebagai satu skenario di laporan.

Folder `generated/` tidak disimpan di Git (`.gitignore`). Sumber datanya adalah file CSV.

**Mengedit data di Excel**
1. Buka `api/data/csv/petstore-pets.csv` dengan Excel.
2. Baris pertama adalah judul kolom. Namanya harus sama dengan `<placeholder>` di template, misalnya `nama` dan `status`. Kolom tambahan seperti `keterangan` boleh ada dan hanya menjadi catatan.
3. Tambah, ubah, atau hapus baris data.
4. Simpan dengan **File > Save As > CSV UTF-8 (Comma delimited) (*.csv)**. Pilih "Keep Current Format" jika ditanya.
5. Jalankan `npm run test:bdd`.

Format yang didukung: pemisah koma (`,`) atau titik koma (`;`, bawaan Excel berbahasa Indonesia), dengan atau tanpa BOM, serta isi sel yang mengandung koma jika ditulis dalam tanda kutip (`"Kucing, Persia"`).

Jika CSV salah, test berhenti dengan pesan yang jelas, contohnya:
```
api/data/csv/petstore-pets.csv: baris 4 punya 3 kolom, seharusnya 2 (sesuai baris judul)
```

**Membuat skenario CSV baru**
1. Buat file data di `api/data/csv/`, misalnya `booking-harga.csv`.
2. Buat template di `api/features/templates/`, misalnya `booking-harga.feature.tpl`. Tulis `Scenario Outline` seperti biasa, dan ganti tabel Examples dengan:
   ```
       # examples-csv: api/data/csv/booking-harga.csv
   ```
3. Jalankan `npm run test:bdd`.

**Perintah**

| Tujuan | Perintah |
|---|---|
| Buat ulang file hasil saja (cek isi tabel) | `npm run generate:features` |
| Hanya skenario dari CSV | `npx cucumber-js --tags @csv` (jalankan `npm run generate:features` dulu) |

Catatan:
- Isi sel tidak boleh mengandung tanda kutip ganda (`"`), karena nilainya dipakai di dalam `"<nama>"` pada langkah skenario.
- File Excel (`.xlsx`) tidak dipakai langsung. CSV dipilih karena perubahannya terlihat per baris saat review di Git, tidak butuh library tambahan, dan mudah diselesaikan jika dua orang mengedit bersamaan.

---
### 5.9 Tes WEB, API, dan gabungan (pakai Tag)

Setiap skenario Cucumber diberi tag di baris paling atas:

| Tag | Artinya | Lokasi |
|---|---|---|
| `@api` | Tes API saja | `api/features/` |
| `@web` | Tes tampilan web (browser Chromium) | `web/features/` |
| `@api @web` | Gabungan: data disiapkan lewat API, hasilnya dicek di web | `web/features/notes-integration.feature` |

Perintah:

| Perintah | Yang dijalankan |
|---|---|
| `npm run test:api` | Semua yang ber-tag `@api` (termasuk gabungan) |
| `npm run test:web` | Semua yang ber-tag `@web` (termasuk gabungan) |
| `npm run test:integration` | Hanya skenario gabungan (punya `@api` dan `@web`) |
| `npm run test:bdd -- --tags "@api or @web"` | Menjalankan keduanya sekaligus |

Browser tampil saat tes jalan: `$env:HEADED=1` (PowerShell), lalu jalankan perintah di atas. Pertama kali, jalankan `npx playwright install chromium`.

Situs publik yang dipakai (tanpa login/kunci khusus):
- https://www.saucedemo.com : web murni (`@web`). User `standard_user` / `secret_sauce`.
- https://practice.expandtesting.com/notes/app (web) dan https://practice.expandtesting.com/notes/api (API): dipakai untuk skenario gabungan. Akun dibuat otomatis lewat API dan dihapus setelah tes.
## 6. Menambah test baru

### Cara A: Cucumber (paling mudah untuk non-teknis)

1. Buka `api/features/pokemon.feature`, tambahkan skenario baru:
   ```gherkin
   Scenario: Minta data Charmander
     Given saya menggunakan layanan PokeAPI
     When saya meminta data pokemon "charmander"
     Then status code harus 200
     And tipe pokemon harus "fire"
   ```
2. Jalankan `npm run test:bdd`.

Selama kalimatnya memakai pola yang sudah ada, **tidak perlu menulis kode**.

### Cara B: Playwright untuk endpoint baru

1. Tambah endpoint di `api/routes.ts`, misalnya `USERS: '/users'` dan `USER_BY_ID: '/users/:user_id'`.
2. Buat `api/requests/users.requests.ts` dengan satu fungsi per endpoint (salin pola dari `posts.requests.ts`).
3. Buat `api/tests/users/users.spec.ts` berdasarkan `posts.spec.ts`.
4. Jalankan `npm test`.

---

## 7. Mengatur environment dan token

- Alamat API dan token disimpan di file `.env.<nama>`, misalnya `.env.dev` dan `.env.staging`.
- Pilih environment dengan variabel `ENV`.

**Windows (PowerShell)**
```
$env:ENV="staging"; npm test
```

**macOS (Terminal)**
```
ENV=staging npm test
```

- Jika API butuh token, isi `API_TOKEN=isi_token_anda` di file `.env`. Token otomatis dikirim sebagai header `Authorization: Bearer ...`.
- **Jangan** membagikan file `.env.dev` atau `.env.staging`. File itu sudah diabaikan oleh Git lewat `.gitignore`. Bagikan hanya `.env.example` tanpa isi rahasia.

---

## 8. Melihat report

| Report | Lokasi / Perintah |
|---|---|
| Playwright (HTML) | `npm run test:report` |
| Playwright (JUnit untuk CI) | `results/junit.xml` |
| Cucumber (HTML) | Buka `results/cucumber-report.html` dengan browser |

---

## 9. Masalah umum dan solusinya

| Gejala | Penyebab | Solusi |
|---|---|---|
| `node` / `npm` tidak dikenali | Node.js belum terpasang atau terminal belum dibuka ulang | Install Node.js, tutup lalu buka terminal |
| Windows: "running scripts is disabled" | Kebijakan PowerShell | Jalankan perintah di bagian 2.4 |
| `Cannot find module` | Belum `npm install` | Jalankan `npm install` |
| Cucumber: `Cannot read properties of undefined (reading 'fileExists')` | Memakai `ts-node` | Pakai `tsx` (lihat bagian 4, langkah 4) |
| Hasil `404` padahal alamat benar (Cucumber) | Path diawali `/` menimpa bagian `/api/v2` pada baseURL | Tulis baseURL berakhiran `/` (`.../api/v2/`) dan path tanpa `/` di depan (`pokemon/pikachu`) |
| Editor: "was unable to find steps" | Ekstensi Cucumber mencari di folder yang salah | Pastikan `.vscode/settings.json` menunjuk ke `api/features/steps/**/*.ts` dan `api/features/**/*.feature`, lalu reload editor |
| Editor: "was unable to find steps" hanya pada baris dengan `<placeholder>` di Scenario Outline | Editor tidak mengganti `<kolom>` dengan isi tabel, sehingga `{int}` tidak cocok dengan teks `<harga>` | Tulis angka pada placeholder dengan tanda kutip (`"<harga>"`) dan pakai `{string}` di step definition, lalu ubah ke angka dengan `Number(...)`. Test tetap berjalan normal walaupun warning muncul |
| Error `ECONNRESET` | Server publik memutus koneksi sesaat | Cucumber otomatis mengulang 1 kali (`retry: 1` di `cucumber.js`). Jika tetap gagal, jalankan ulang beberapa saat lagi |
| Test gagal dengan error jaringan | Tidak ada internet atau API publik sedang down | Cek koneksi, coba lagi beberapa menit kemudian |
| Mac: "permission denied" | Izin folder | Pastikan folder berada di Documents milik Anda, jangan di folder sistem |

---

## 10. Kamus istilah

| Istilah | Arti sederhana |
|---|---|
| API | Pintu komunikasi antar aplikasi, seperti pelayan restoran |
| Request | Permintaan yang kita kirim ke server |
| Response | Jawaban dari server |
| Status code | Angka hasil: 200 sukses, 404 tidak ditemukan, 500 server error |
| JSON | Format data berbentuk `{ kunci: nilai }` |
| Endpoint | Alamat khusus di API, misalnya `/posts` |
| Assertion (`expect`) | Pengecekan: "hasilnya harus sama dengan ini" |
| Fixture | Perlengkapan yang disiapkan otomatis sebelum test |
| Gherkin | Bahasa penulisan skenario (`Given`, `When`, `Then`) |
| Step definition | Kode yang dijalankan untuk satu kalimat skenario |
| Environment | Lingkungan: dev (pengembangan), staging, production |
| Tes negatif | Test yang sengaja memakai input salah untuk memastikan error ditangani benar |

---

## 11. Git: menyimpan dan membagikan pekerjaan

Git menyimpan riwayat perubahan, dan GitHub menjadi tempat berbagi dengan tim.

### 11.1 Install Git (sekali saja)

**Windows:** unduh dari https://git-scm.com/download/win, lalu klik **Next** sampai selesai.
**macOS:** buka Terminal, ketik `git --version`. Jika belum ada, macOS menawarkan install otomatis, pilih **Install**.

Cek: `git --version` harus menampilkan nomor versi.

### 11.2 Atur identitas (sekali saja)
```
git config --global user.name "Nama Anda"
git config --global user.email "email@perusahaan.com"
```

### 11.3 Ambil project dari GitHub (untuk orang baru di tim)
```
git clone https://github.com/matheusfelix75/Test-1.git
cd Test-1
npm install
```
Lalu salin `.env.example` menjadi `.env.dev` (lihat bagian 3.3).

### 11.4 Alur kerja harian
```
git pull                         # ambil perubahan terbaru
git checkout -b nama-fitur       # buat branch kerja sendiri
# ... ubah atau tambah test ...
git status                       # lihat file yang berubah
git add .                        # siapkan perubahan
git commit -m "pesan singkat"    # simpan perubahan
git push -u origin nama-fitur    # kirim ke GitHub
```
Setelah itu buka GitHub dan buat **Pull Request** agar rekan tim bisa me-review sebelum digabung ke `main`.

### 11.5 Login GitHub saat push pertama
Windows atau macOS akan membuka jendela login di browser. Jika diminta password, pakai **Personal Access Token** (bukan password akun): GitHub → Settings → Developer settings → Personal access tokens.

### 11.6 Yang tidak boleh masuk Git
`.gitignore` sudah mengabaikan `.env.*` (berisi token), `node_modules`, `results`, dan `playwright-report`. Jangan menghapus aturan itu. Jika token pernah ter-commit, segera ganti token tersebut.

### 11.7 Peringatan "LF will be replaced by CRLF"
Di Windows, peringatan ini normal dan tidak berbahaya. Abaikan saja.

---
## 12. Laporan online yang bisa dibaca non-teknis (GitHub Pages)

Setiap kali kode di-push ke `main` (dan otomatis Senin sampai Jumat pukul 08:00 WIB), GitHub menjalankan semua test lalu menerbitkan halaman laporan dengan alamat tetap:

**https://matheusfelix75.github.io/Test-1/**

Isi halaman: status besar (hijau = semua lulus, merah = ada yang gagal), jumlah lulus dan gagal, persentase keberhasilan, dan tabel setiap skenario dengan hasil dan waktunya. Tautan ke laporan teknis (Playwright dan Cucumber) ada di bagian bawah. Pembaca tidak perlu login atau install apa pun.

### 12.1 Aktifkan sekali saja (oleh pemilik repositori)
1. Buka repositori di GitHub, lalu **Settings**.
2. Pilih **Pages** di menu kiri.
3. Pada **Source**, pilih **GitHub Actions**.
4. Buka tab **Actions**, pilih **API Test Report**, klik **Run workflow**.
5. Tunggu sekitar 1 sampai 2 menit sampai hijau. Alamat laporan muncul di akhir proses.

Catatan: pada repositori **private**, GitHub Pages hanya tersedia di paket berbayar (Pro, Team, atau Enterprise), dan halamannya hanya dapat dibuka oleh anggota yang punya akses ke repositori. Pada repositori **public**, halaman dapat dibuka siapa saja yang punya link.

### 12.2 Membuat laporan di komputer sendiri
Cara termudah, satu perintah:
```
npm run test:all
```
Perintah ini menjalankan semua test (Playwright dan Cucumber), membuat laporan, lalu **otomatis membuka laporan di browser** (Windows dan macOS). Tambahkan `-- --no-open` jika tidak ingin browser terbuka: `npm run test:all -- --no-open`.

Cara manual: `npm test`, `npm run test:bdd`, `npm run report`, lalu buka `report/index.html`.

### 12.3 Jika laporan menunjukkan merah
Jangan panik. Artinya ada pemeriksaan yang hasilnya berbeda dari harapan. Klik tautan laporan detail untuk melihat penyebabnya, lalu hubungi tim QA. Penyebab umum: API sedang bermasalah atau ada perubahan perilaku API.

---
## 13. Daftar dependency (alat yang dipakai)

Semua dependency di bawah ini hanya dipakai untuk pengujian (devDependencies). Versi persisnya terkunci di `package-lock.json`, dan semuanya terpasang otomatis lewat `npm install`.

### 13.1 Package npm

| Package | Versi | Fungsi | Dipakai di |
|---|---|---|---|
| `@playwright/test` | ^1.65.2 | Mengirim request ke API, menjalankan test, dan membuat laporan. Juga menyediakan `expect` untuk pengecekan | Playwright dan Cucumber |
| `@cucumber/cucumber` | ^13.3.0 | Menjalankan skenario berformat Given, When, Then dari file `.feature` | Folder `api/features/` |
| `ajv` | ^8.20.0 | Memvalidasi struktur response dengan JSON Schema | `api/schemas/` |
| `dotenv` | ^18.0.10 | Membaca alamat API dan token dari file `.env.*` | `playwright.config.ts` |
| `typescript` | ^7.0.2 | Bahasa pemrograman yang dipakai (`.ts`), memberi pengecekan tipe data | Seluruh kode |
| `tsx` | ^4.23.15 | Menjalankan file TypeScript langsung oleh Cucumber, tanpa kompilasi manual | `cucumber.js` |
| `@types/node` | ^26.6.11 | Definisi tipe untuk fitur Node.js (`process`, `fs`, dan lainnya) agar editor tidak menandai error | Seluruh kode |

Lihat daftar terpasang kapan saja dengan `npm ls --depth=0`.

### 13.2 Software yang harus ada di komputer

| Software | Versi | Fungsi |
|---|---|---|
| Node.js | 20 atau lebih baru (dipakai: 22) | Menjalankan semuanya. Sudah termasuk `npm` |
| Git | Versi terbaru | Menyimpan dan membagikan kode |
| Editor (VS Code atau Kiro) | Bebas | Membaca dan mengedit file |
| Browser (Chrome, Edge, Safari) | Bebas | Membuka laporan HTML |

Browser untuk Playwright **tidak perlu** diunduh, karena yang diuji adalah API.

### 13.3 Layanan eksternal

| Layanan | Alamat | Dipakai untuk |
|---|---|---|
| JSONPlaceholder | https://jsonplaceholder.typicode.com | Contoh CRUD posts |
| PokeAPI | https://pokeapi.co | Contoh pemula |
| Restful-Booker | https://restful-booker.herokuapp.com | Contoh lanjutan: login, token, booking |
| Swagger Petstore | https://petstore.swagger.io | Contoh test berdasarkan dokumentasi Swagger |
| GitHub dan GitHub Pages | https://github.com | Menyimpan kode dan menerbitkan laporan online |

Layanan di atas milik pihak ketiga yang gratis dan publik. Jika salah satunya sedang down, test yang memakainya bisa gagal tanpa ada kesalahan di kode kita.

### 13.4 Dependency di GitHub Actions

File `.github/workflows/test-report.yml` memakai:

| Action | Fungsi |
|---|---|
| `actions/checkout@v4` | Mengambil kode |
| `actions/setup-node@v4` | Memasang Node.js 22 dan cache npm |
| `actions/configure-pages@v5` | Menyiapkan GitHub Pages |
| `actions/upload-pages-artifact@v3` | Mengunggah folder `report/` |
| `actions/deploy-pages@v4` | Menerbitkan laporan ke web |

### 13.5 Menambah atau memperbarui dependency

| Tujuan | Perintah |
|---|---|
| Tambah package untuk pengujian | `npm i -D nama-package` |
| Cek package yang punya versi baru | `npm outdated` |
| Perbarui satu package | `npm update nama-package` |
| Cek kerentanan keamanan | `npm audit` |

Setelah mengubah dependency, jalankan `npm run test:all`, lalu commit **`package.json` dan `package-lock.json` bersama-sama**.

---
## Struktur project

```
.
├── api/                          # semua yang berkaitan dengan API ada di sini
│   ├── routes.ts                 # daftar endpoint
│   ├── constants.ts              # base URL, akun contoh, batas waktu
│   ├── requests/                 # satu fungsi per endpoint
│   │   ├── booking.requests.ts
│   │   ├── posts.requests.ts
│   │   ├── pokemon.requests.ts
│   │   └── petstore.requests.ts
│   ├── data/                     # data test
│   │   ├── booking.data.ts
│   │   ├── posts.data.ts
│   │   └── csv/petstore-pets.csv  # data Examples, bisa diedit di Excel
│   ├── schemas/                  # validasi struktur response
│   │   ├── booking.schema.ts
│   │   └── swagger.validator.ts
│   ├── swagger/                  # salinan dokumentasi Swagger
│   │   └── petstore.swagger.json
│   ├── features/                 # Cucumber (Given, When, Then)
│   │   ├── pokemon.feature
│   │   ├── booking.feature
│   │   ├── booking-outline.feature
│   │   ├── petstore.feature
│   │   ├── templates/            # template skenario + penanda CSV
│   │   │   └── petstore-csv.feature.tpl
│   │   ├── generated/            # hasil dari template + CSV (otomatis, tidak di Git)
│   │   ├── steps/
│   │   │   ├── pokemon.steps.ts
│   │   │   ├── booking.steps.ts
│   │   │   ├── booking-outline.steps.ts
│   │   │   └── petstore.steps.ts
│   │   └── support/
│   │       └── world.ts
│   └── tests/                    # Playwright
│       ├── contoh/pokemon.spec.ts
│       ├── booking/booking.spec.ts
│       └── posts/posts.spec.ts
├── scripts/                      # pembuat laporan dan perintah test:all
├── .github/workflows/            # GitHub Actions (laporan online)
├── cucumber.js                   # konfigurasi Cucumber (harus di root)
├── playwright.config.ts          # konfigurasi Playwright (harus di root)
├── tsconfig.json
├── .env.example
└── package.json
```


