<<<<<<< HEAD
Arletta TOKO ELEKTRONIK
#  Dokumentasi API — ArlettaUKT_TokoElektronik

**Nama** : Arletta Louisa Camelia  
**Kelas** : XI RPL A  
**Base URL** : http://localhost:3000  
**Database** : PostgreSQL — `toko_elektronik_arletta`

---

## Judul Project
**Toko Elektronik**

---

## Deskripsi Singkat Project
Project ini adalah REST API untuk mengelola data toko elektronik seperti produk, kategori, transaksi, dan user.
Terdapat dua role user yaitu Admin dan Kasir yang memiliki hak akses berbeda.
Keamanan sistem menggunakan JWT Authentication sehingga hanya user yang memiliki token yang dapat mengakses API.
API ini dibuat untuk mempermudah pengelolaan data toko secara cepat dan terstruktur.

---

##  Tujuan Project
- Menerapkan CRUD pada database PostgreSQL
- Membangun API dengan keamanan JWT Token
- Menerapkan role-based authorization (Admin & Kasir)
- Menjadi latihan praktik backend developer Node.js

---

##  Perangkat Lunak Yang Digunakan
| Perangkat | Deskripsi |
|---------|-----------|
| Node.js | Backend Runtime |
| Express.js | Web Framework |
| PostgreSQL | Basis Data |
| Insomnia / Postman | Testing API |
| JWT | Token Authorization |
| Bcrypt | Hashing Password |

---

## Cara Instalasi & Menjalankan Proyek

1. Clone atau Download Project  
2. Install dependency:
```bash
npm install
3. Buat file .env di root project:

env

PORT=3000
JWT_SECRET=your_jwt_secret
REFRESH_SECRET=your_refresh_secret
4. Import database PostgreSQL sesuai struktur tabel
5.  Jalankan server:

bash

node server.js
Server siap digunakan di:
-> http://localhost:3000

 Hak Akses (Authorization)
Role	Akses
Admin	Semua fitur CRUD
Kasir	CRUD Produk & Transaksi
Public	Hanya login

Header Authorization:
http
Copy code
Authorization: Bearer <token>
Cara mendapatkan token:
Login → /auth/login → ambil token → masukkan ke Bearer Token (Insomnia)

 Daftar Endpoint API
 
# Authorization

Method: POST
Endpoint: /auth/login
Akses: Public (Tidak butuh token)
Keterangan:
User melakukan login menggunakan username & password.
Jika kombinasi benar → server mengembalikan Access Token dan menyimpan Refresh Token di Cookie.

Catatan :
Jika username salah → ditolak
Jika password salah → ditolak
Jika akun is_active = false → login ditolak dengan pesan "Akun ini telah dinonaktifkan"
Access Token expired: 6 jam
Refresh Token expired: 7 hari (tersimpan di cookie)

Method: POST
Endpoint: /auth/refreshToken
Akses: User yang sudah login (wajib memiliki Refresh Token di cookie)
Keterangan:
Digunakan untuk mendapatkan Access Token baru tanpa login ulang ketika token lama sudah expired.

Catatan :
Refresh Token diambil dari cookie
Jika tidak ada cookie → ditolak
Jika refresh token tidak valid → ditolak

Method: POST
Endpoint: /auth/logout
Akses: User yang sudah login
Keterangan:
Menghapus Refresh Token dari cookie sehingga user harus login kembali untuk bisa mengakses API


# Users

Method: GET
Endpoint: /users/profile
Akses: Admin & Kasir
Keterangan: Mengambil profil user berdasarkan token login (tanpa perlu ID).

Method: GET
Endpoint: /users
Akses: Hanya Admin
Keterangan: Melihat seluruh daftar user yang terdaftar di sistem.

Method: GET
Endpoint: /users/:id
Akses:
*Admin → bisa melihat semua user
*Kasir → hanya bisa melihat dirinya sendiri
Keterangan: Mengambil detail user berdasarkan ID tertentu.

Method: POST
Endpoint: /users
Akses: Hanya Admin
Keterangan: Menambahkan user baru (admin atau kasir).
Catatan: Password otomatis di-hash sebelum disimpan. role harus admin atau kasir.


Method: PUT
Endpoint: /users/:id
Akses:

*Admin → bisa update user siapa pun
*Kasir → hanya bisa update dirinya sendiri
Keterangan: Mengubah data user seperti username, password, full_name, role, dan status aktif.
Catatan khusus:
Password otomatis di-hash jika diubah
Password kosong tidak diperbolehkan

*Kasir tidak dapat mengubah status is_active

Method: PUT
Endpoint: /users/deactivate/:id
Akses: Hanya Admin
Keterangan: Menonaktifkan (deactivate) user tanpa menghapus dari database.
Catatan: Admin tidak bisa menonaktifkan dirinya sendiri.

Method: PUT
Endpoint: /users/activate/:id
Akses: Hanya Admin
Keterangan: Mengaktifkan kembali user yang sebelumnya dinonaktifkan.

Method: DELETE
Endpoint: /users/:id
Akses: Hanya Admin
Keterangan: Menghapus user secara permanen dari database.
Catatan: Admin tidak bisa menghapus dirinya sendiri.

# Products

Method: GET
Endpoint: /products
Akses: Admin saja
Keterangan: Mengambil seluruh daftar produk dari database.
Catatan sesuai kode:
Kasir tidak diperbolehkan mengakses endpoint ini → akan ditolak dengan status 403.


Method: GET
Endpoint: /products/:id
Akses: Admin & Kasir
Keterangan: Mengambil detail produk tertentu berdasarkan ID.
Catatan:
Jika ID tidak ditemukan → response "Produk tidak ditemukan".


Method: POST
Endpoint: /products
Akses: Admin & Kasir
Keterangan: Menambahkan produk baru dengan data lengkap.
Field wajib: nama, harga, stok, kategori, deskripsi
Catatan:
Semua field wajib diisi, jika ada yang kosong request ditolak.
Field tanggal_ditambahkan & tanggal_diperbarui otomatis memakai waktu saat ini.


Method: PUT
Endpoint: /products/:id
Akses: Admin & Kasir
Keterangan: Mengubah detail produk.
Catatan sesuai kode:
Semua field opsional (update hanya yang dikirim di body).
Sistem menggunakan COALESCE, jadi kalau field tidak dikirim → data lama tetap dipakai.
Jika ID tidak ditemukan → response "Produk tidak ditemukan".

Method: DELETE
Endpoint: /products/:id
Akses: Admin saja
Keterangan: Menghapus produk dari database.
Catatan sesuai kode:
Kasir tidak boleh menghapus produk → akan ditolak.
Tidak bisa menghapus produk jika sedang digunakan dalam tabel transactions.
Jika aman & ditemukan → produk dihapus.

# Categories 

Method: GET
Endpoint: /categories
Akses: Admin Only
Deskripsi: Mengambil seluruh data kategori produk.
Catatan: Kasir tidak diizinkan mengakses endpoint ini.
Token: Wajib (role admin)

Method: GET
Endpoint: /categories/:id
Akses: Public (tanpa login / tanpa token)
Deskripsi: Mengambil data kategori tertentu berdasarkan ID.

Method: POST
Endpoint: /categories
Akses: Admin Only
Deskripsi: Menambahkan kategori baru.
Token: Wajib (role admin)
Contoh Request Body JSON:

Method: PUT
Endpoint: /categories/:id
Akses: Admin Only
Deskripsi: Mengubah nama kategori atau deskripsi kategori.
Token: Wajib (role admin)
Contoh Request Body JSON (opsional semua):

Method: DELETE
Endpoint: /categories/:id
Akses: Admin Only
Deskripsi: Menghapus kategori dari database.
Token: Wajib (role admin)
Catatan penting: Kategori tidak dapat dihapus bila sedang digunakan oleh produk.

# Transactions 

Method: GET
Endpoint: /transactions
Akses: Admin & Kasir
Deskripsi: Melihat seluruh transaksi yang terjadi di toko.
Token: Wajib (Admin atau Kasir)

Method: GET
Endpoint: /transactions/:id
Akses:  Admin dilarang
Akses yang diperbolehkan: Kasir saja
Deskripsi: Melihat detail transaksi berdasarkan ID.
Token: Wajib (role kasir)
Catatan: Jika role admin mengakses endpoint ini → 403 Forbidden.

Method: POST
Endpoint: /transactions
Akses:  Admin dilarang, Akses yang diperbolehkan: Kasir saja
Deskripsi: Membuat transaksi baru. Saat transaksi dibuat:
Stok produk otomatis berkurang sesuai jumlah pembelian
Total harga dihitung otomatis
Token: Wajib (role kasir)
Contoh Request Body JSON:


Method: PUT
Endpoint: /transactions/:id
Akses:  Admin dilarang
Akses yang diperbolehkan: Kasir saja
Deskripsi: Mengubah data transaksi yang sudah dibuat (quantity & customer_name).
Token: Wajib (role kasir)

## Cara Tes API Di Insomnia 
Login → /auth/login

Copy token dari response

Pilih request → Tab Auth → Bearer Token → Paste Token

Kirim request

Jika 401 Unauthorized:

Token kosong / expired → Login ulang

 Developed by: Arletta Louisa Camelia — XI RPL A
=======
# Login-UKT
>>>>>>> c5fd2d2d2b8041255a2b270e258fbcd82c6d19e7
