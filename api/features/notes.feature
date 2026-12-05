@api
Feature: Notes API (API murni)
  API publik https://practice.expandtesting.com/notes/api

  Scenario: Membuat catatan baru
    Given saya menggunakan layanan Notes API
    And akun baru sudah terdaftar lewat API
    When saya membuat catatan "Belanja bulanan" lewat API
    Then catatan tersimpan dengan judul "Belanja bulanan"
    And daftar catatan lewat API berisi "Belanja bulanan"
