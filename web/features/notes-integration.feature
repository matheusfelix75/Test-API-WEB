@api @web
Feature: Integrasi WEB dan API pada aplikasi Notes
  Data disiapkan lewat API (cepat), lalu hasilnya diperiksa di tampilan web.

  Scenario: Catatan yang dibuat lewat API tampil di web
    Given saya menggunakan layanan Notes API
    And akun baru sudah terdaftar lewat API
    And saya membuat catatan "Catatan dari API" lewat API
    When saya membuka halaman login aplikasi Notes
    And saya login di web dengan akun tadi
    Then catatan "Catatan dari API" tampil di halaman web
