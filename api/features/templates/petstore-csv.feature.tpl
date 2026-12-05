@api @petstore @csv
Feature: Petstore dengan data dari file CSV
  Tabel Examples diambil dari file CSV, sehingga data uji bisa diedit di Excel tanpa menyentuh file feature.
  Template ini diubah menjadi api/features/generated/petstore-csv.feature sebelum test dijalankan.

  Background:
    Given saya menggunakan layanan Petstore

  # Swagger: POST /pet dan GET /pet/{petId}, definisi "Pet".
  Scenario Outline: Menambah pet dari data CSV lalu membacanya kembali
    When saya menambah pet bernama "<nama>" dengan status "<status>"
    Then status code harus "200"
    And response harus sesuai definisi Swagger "Pet"
    And status pet pada response harus "<status>"
    When saya membaca pet tersebut
    Then status code harus "200"
    And nama pet pada response harus "<nama>"

    # examples-csv: api/data/csv/petstore-pets.csv
