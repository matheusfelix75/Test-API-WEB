@web
Feature: Login dan keranjang di Saucedemo (WEB murni)
  Situs latihan publik https://www.saucedemo.com

  Scenario: Login berhasil dengan user standar
    Given saya membuka situs Saucedemo
    When saya login ke Saucedemo dengan user "standard_user" dan password "secret_sauce"
    Then halaman daftar produk tampil

  Scenario: Login ditolak untuk user yang terkunci
    Given saya membuka situs Saucedemo
    When saya login ke Saucedemo dengan user "locked_out_user" dan password "secret_sauce"
    Then pesan error Saucedemo berisi "locked out"

  Scenario: Menambah produk ke keranjang
    Given saya membuka situs Saucedemo
    When saya login ke Saucedemo dengan user "standard_user" dan password "secret_sauce"
    And saya menambahkan produk pertama ke keranjang
    Then jumlah isi keranjang adalah "1"
