@outline
Feature: Booking dengan data-driven (Scenario Outline + Examples)
  Satu skenario dijalankan berulang kali, sekali untuk tiap baris pada tabel Examples.
  Nilai di dalam <kurung siku> diganti dengan isi kolom yang sesuai.

  Scenario Outline: Membuat booking dengan berbagai data yang valid
    Given saya menggunakan layanan Restful-Booker
    When saya membuat booking dengan nama depan "<depan>", nama belakang "<belakang>", total harga "<harga>", deposit <deposit>, check-in "<checkin>", check-out "<checkout>"
    Then status code harus 200
    And booking id harus terbentuk
    And data booking pada response harus sesuai dengan yang dikirim
    And struktur data booking harus valid

    Examples: Data normal
      | depan  | belakang  | harga | deposit | checkin    | checkout   |
      | Budi   | Santoso   | 500   | true    | 2026-01-10 | 2026-01-15 |
      | Siti   | Aminah    | 1200  | false   | 2026-02-01 | 2026-02-03 |
      | Andi   | Wijaya    | 0     | true    | 2026-03-05 | 2026-03-06 |

    Examples: Nama dengan karakter khusus
      | depan  | belakang  | harga | deposit | checkin    | checkout   |
      | Ni Luh | O'Connor  | 300   | false   | 2026-04-01 | 2026-04-02 |
      | Zoë    | Müller    | 99999 | true    | 2026-05-10 | 2026-05-20 |

  Scenario Outline: Membuat booking tanpa field wajib ditolak server
    # Catatan: API ini membalas 500 (error server), bukan 400 (permintaan salah).
    Given saya menggunakan layanan Restful-Booker
    When saya membuat booking tanpa field "<field>"
    Then status code harus "<status>"

    Examples:
      | field        | status |
      | firstname    | 500    |
      | lastname     | 500    |
      | totalprice   | 500    |
      | depositpaid  | 500    |
      | bookingdates | 500    |

  Scenario Outline: Login dengan berbagai kombinasi kredensial
    Given saya menggunakan layanan Restful-Booker
    When saya login dengan username "<username>" dan password "<password>"
    Then login harus <hasil>

    Examples:
      | username | password    | hasil   |
      | admin    | password123 | berhasil |
      | admin    | salah       | ditolak  |
      | salah    | password123 | ditolak  |
      | admin    |             | ditolak  |
      |          |             | ditolak  |

  Scenario Outline: Mencari booking dengan berbagai filter
    Given saya menggunakan layanan Restful-Booker
    And saya sudah memiliki sebuah booking
    When saya mencari booking dengan filter "<filter>" sesuai booking tersebut
    Then status code harus 200
    And hasil pencarian harus memuat booking tersebut

    Examples:
      | filter              |
      | lastname            |
      | firstname,lastname  |

  Scenario Outline: Mengubah satu field booking dengan PATCH
    Given saya menggunakan layanan Restful-Booker
    And saya sudah login sebagai admin
    And saya sudah memiliki sebuah booking
    When saya mengubah field "<field>" booking menjadi "<nilai>"
    Then status code harus 200
    And field "<field>" pada response harus "<nilai>"

    Examples:
      | field           | nilai   |
      | firstname       | Budi    |
      | lastname        | Santoso |
      | additionalneeds | Lunch   |
      | totalprice      | 750     |
