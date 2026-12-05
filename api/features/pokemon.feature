@api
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
