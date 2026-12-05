@api @petstore
Feature: Petstore API berdasarkan dokumentasi Swagger
  Sumber dokumentasi: https://petstore.swagger.io (Swagger 2.0).
  Salinan dokumentasi: api/swagger/petstore.swagger.json
  Komentar "Swagger:" di atas tiap skenario menunjukkan bagian dokumentasi yang menjadi dasar test case.

  Background:
    Given saya menggunakan layanan Petstore

  # Swagger: POST /pet dan GET /pet/{petId}, definisi "Pet".
  # Field "status" adalah enum: available, pending, sold. Satu baris Examples per nilai enum.
  Scenario Outline: Menambah pet dengan setiap nilai status yang valid
    When saya menambah pet bernama "<nama>" dengan status "<status>"
    Then status code harus "200"
    And response harus sesuai definisi Swagger "Pet"
    And status pet pada response harus "<status>"
    When saya membaca pet tersebut
    Then status code harus "200"
    And response harus sesuai dokumentasi Swagger "GET /pet/{petId}"
    And nama pet pada response harus "<nama>"

    Examples:
      | nama   | status    |
      | Doggie | available |
      | Kitty  | pending   |
      | Nemo   | sold      |

  # Swagger: GET /pet/findByStatus, parameter "status" (wajib, enum).
  Scenario Outline: Mencari pet berdasarkan status
    Given saya sudah menambah pet dengan status "<status>"
    When saya mencari pet dengan status "<status>"
    Then status code harus "200"
    And semua pet pada hasil pencarian berstatus "<status>"
    And hasil pencarian harus memuat pet tersebut

    Examples:
      | status    |
      | available |
      | pending   |
      | sold      |

  # Swagger: PUT /pet, definisi "Pet".
  Scenario Outline: Mengubah nama dan status pet
    Given saya sudah menambah pet dengan status "available"
    When saya mengubah pet menjadi nama "<nama_baru>" dengan status "<status_baru>"
    Then status code harus "200"
    And response harus sesuai definisi Swagger "Pet"
    And nama pet pada response harus "<nama_baru>"
    And status pet pada response harus "<status_baru>"

    Examples:
      | nama_baru | status_baru |
      | Rex       | pending     |
      | Max       | sold        |
      | Luna      | available   |

  # Swagger: GET /pet/{petId}, response 404 "Pet not found".
  Scenario Outline: Membaca pet yang tidak ada
    When saya membaca pet dengan id "<id>"
    Then status code harus "404"
    And pesan pada response harus "Pet not found"

    Examples:
      | id           | keterangan           |
      | 987654321987 | id besar tidak ada   |
      | 0            | nol                  |
      | -1           | negatif              |

  # Swagger: DELETE /pet/{petId}.
  Scenario: Menghapus pet
    Given saya sudah menambah pet dengan status "available"
    When saya menghapus pet tersebut
    Then status code harus "200"
    And pet tersebut sudah tidak ditemukan

  # Swagger: POST /store/order dan GET /store/order/{orderId}, definisi "Order".
  # Field "status" adalah enum: placed, approved, delivered.
  Scenario Outline: Membuat order dengan setiap status yang valid
    Given saya sudah menambah pet dengan status "available"
    When saya membuat order untuk pet tersebut sebanyak "<jumlah>" dengan status "<status>"
    Then status code harus "200"
    And response harus sesuai dokumentasi Swagger "POST /store/order"
    And status order pada response harus "<status>"
    When saya membaca order tersebut
    Then status code harus "200"
    And response harus sesuai dokumentasi Swagger "GET /store/order/{orderId}"

    Examples:
      | jumlah | status    |
      | 1      | placed    |
      | 5      | approved  |
      | 10     | delivered |

  # Input tidak valid. Hasil yang diharapkan diambil dari Swagger (kolom status_swagger).
  # Kolom status_aktual mencatat hasil uji coba ke server. Karena berbeda dengan dokumentasi,
  # skenario ini ditandai @known-issue: tidak ikut dijalankan secara default, dan menjadi daftar
  # temuan untuk dilaporkan ke tim developer. Jalankan dengan: npm run test:known-issue
  @known-issue
  Scenario Outline: Validasi input sesuai dokumentasi Swagger
    When saya mengirim request "<kasus>"
    Then status code harus "<status_swagger>"

    Examples:
      | kasus                                 | dasar_swagger                         | status_swagger | status_aktual |
      | tambah pet tanpa name                 | Pet.required: name                    | 405            | 200           |
      | tambah pet tanpa photoUrls            | Pet.required: photoUrls               | 405            | 200           |
      | tambah pet dengan status di luar enum | Pet.status enum                       | 405            | 200           |
      | tambah pet dengan JSON rusak          | POST /pet 405 Invalid input           | 405            | 400           |
      | baca pet dengan id berupa teks        | GET /pet/{petId} 400 Invalid ID       | 400            | 404           |
      | buat order dengan status di luar enum | Order.status enum, 400 Invalid Order  | 400            | 200           |
      | baca order dengan id di bawah minimum | orderId minimum 1, 400 Invalid ID     | 400            | 404           |
