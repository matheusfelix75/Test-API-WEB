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
| Satu file saja | `npx playwright test tests/contoh/pokemon.spec.ts` |
| Buka report visual | `npm run test:report` |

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
npm i -D @cucumber/cucumber tsx
```
> Catatan: kita memakai `tsx`, bukan `ts-node`, karena `ts-node` tidak cocok dengan versi TypeScript terbaru dan menimbulkan error `Cannot read properties of undefined (reading 'fileExists')`.

**Langkah 5. Buat struktur folder**

Windows:
```
mkdir api\clients, api\fixtures, api\data, tests\posts, tests\contoh, features\steps, features\support
```
Mac:
```
mkdir -p api/clients api/fixtures api/data tests/posts tests/contoh features/steps features/support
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
| `api/clients/posts.client.ts` | Kumpulan perintah ke endpoint `/posts` |
| `api/fixtures/index.ts` | Menyediakan client agar mudah dipakai di test |
| `api/data/posts.data.ts` | Data contoh untuk test |
| `tests/posts/posts.spec.ts` | Test Playwright untuk posts |
| `tests/contoh/pokemon.spec.ts` | Contoh untuk pemula |
| `features/pokemon.feature` | Scenario Cucumber |
| `features/steps/pokemon.steps.ts` | Kode di balik tiap kalimat skenario (Given, When, Then) |
| `features/support/world.ts` | Setup koneksi API untuk Cucumber |
| `cucumber.js` | Pengaturan Cucumber |

Isi `cucumber.js`:
```js
module.exports = {
  default: {
    paths: ['features/**/*.feature'],
    requireModule: ['tsx/cjs'],
    require: ['features/**/*.ts'],
    format: ['progress-bar', 'html:results/cucumber-report.html'],
  },
};
```

---

## 5. Memahami contoh test

### 5.1 Contoh Playwright: `tests/contoh/pokemon.spec.ts`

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

### 5.2 Contoh Cucumber: `features/pokemon.feature`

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

Setiap kalimat dihubungkan ke kode di `features/steps/pokemon.steps.ts`. Bagian `{string}` dan `{int}` mengambil nilai dari kalimat, misalnya `"pikachu"` atau `200`.

Berkas pendukung:
- `features/support/world.ts` membuat koneksi API sebelum tiap skenario dan menutupnya setelah selesai. Hasil response disimpan di sana supaya bisa dibaca step berikutnya.

### 5.3 Contoh Playwright lengkap CRUD: `tests/posts/posts.spec.ts`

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

## 6. Menambah test baru

### Cara A: Cucumber (paling mudah untuk non-teknis)

1. Buka `features/pokemon.feature`, tambahkan skenario baru:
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

1. Buat `api/clients/users.client.ts` (salin dari `posts.client.ts`, ganti `/posts` menjadi `/users`).
2. Daftarkan di `api/fixtures/index.ts`, misalnya `users: UsersClient`.
3. Buat `tests/users/users.spec.ts` berdasarkan `posts.spec.ts`.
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
| Editor: "was unable to find steps" | Ekstensi Cucumber mencari di folder yang salah | Pastikan `.vscode/settings.json` menunjuk ke `features/steps/**/*.ts` dan `features/**/*.feature`, lalu reload editor |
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

## Struktur project

```
.
├── api/
│   ├── clients/posts.client.ts
│   ├── data/posts.data.ts
│   └── fixtures/index.ts
├── features/
│   ├── pokemon.feature
│   ├── steps/pokemon.steps.ts
│   └── support/world.ts
├── tests/
│   ├── contoh/pokemon.spec.ts
│   └── posts/posts.spec.ts
├── cucumber.js
├── playwright.config.ts
├── tsconfig.json
├── .env.example
└── package.json
```


