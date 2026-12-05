@api
Feature: Pemesanan (Booking) pada Restful-Booker

  Scenario: Login dengan kredensial benar
    Given saya menggunakan layanan Restful-Booker
    When saya login dengan username "admin" dan password "password123"
    Then status code harus 200
    And response harus berisi token

  Scenario: Login dengan password salah
    Given saya menggunakan layanan Restful-Booker
    When saya login dengan username "admin" dan password "salah"
    Then response tidak boleh berisi token
    And pesan error harus "Bad credentials"

  Scenario: Membuat booking baru
    Given saya menggunakan layanan Restful-Booker
    When saya membuat booking baru atas nama "Budi" "Santoso" dengan total harga "500"
    Then status code harus 200
    And booking id harus terbentuk
    And data booking pada response harus sesuai dengan yang dikirim
    And struktur data booking harus valid

  Scenario: Membaca booking yang sudah dibuat
    Given saya menggunakan layanan Restful-Booker
    And saya sudah memiliki sebuah booking
    When saya membaca booking tersebut
    Then status code harus 200
    And struktur data booking harus valid
    And nama depan pada response harus "QA"

  Scenario: Membaca booking yang tidak ada
    Given saya menggunakan layanan Restful-Booker
    When saya membaca booking dengan id 999999999
    Then status code harus 404

  Scenario: Mencari booking berdasarkan nama belakang
    Given saya menggunakan layanan Restful-Booker
    And saya sudah memiliki sebuah booking
    When saya mencari booking berdasarkan nama belakang booking tersebut
    Then status code harus 200
    And hasil pencarian harus memuat booking tersebut

  Scenario: Mengubah seluruh data booking (PUT)
    Given saya menggunakan layanan Restful-Booker
    And saya sudah login sebagai admin
    And saya sudah memiliki sebuah booking
    When saya mengubah booking menjadi nama depan "Updated" dengan total harga "999"
    Then status code harus 200
    And nama depan pada response harus "Updated"
    And total harga pada response harus "999"

  Scenario: Mengubah sebagian data booking (PATCH)
    Given saya menggunakan layanan Restful-Booker
    And saya sudah login sebagai admin
    And saya sudah memiliki sebuah booking
    When saya mengubah sebagian nama depan booking menjadi "Patched"
    Then status code harus 200
    And nama depan pada response harus "Patched"
    And nama belakang pada response tidak berubah

  Scenario: Menghapus booking
    Given saya menggunakan layanan Restful-Booker
    And saya sudah login sebagai admin
    And saya sudah memiliki sebuah booking
    When saya menghapus booking tersebut
    Then status code harus 201
    When saya membaca booking tersebut
    Then status code harus 404

  Scenario: Menghapus booking tanpa login ditolak
    Given saya menggunakan layanan Restful-Booker
    And saya sudah memiliki sebuah booking
    When saya menghapus booking tersebut tanpa token
    Then status code harus 403

  Scenario Outline: Membuat booking dengan berbagai total harga
    Given saya menggunakan layanan Restful-Booker
    When saya membuat booking baru atas nama "Andi" "Wijaya" dengan total harga "<harga>"
    Then status code harus 200
    And total harga pada response harus "<harga>"

    Examples:
      | harga |
      | 0     |
      | 1     |
      | 100   |
      | 99999 |
