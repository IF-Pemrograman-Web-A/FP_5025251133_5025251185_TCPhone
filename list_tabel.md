Tabel:
- users
  - id : INT
  - nama : VARCHAR
  - username : VARCHAR
  - password : VARCHAR
  - alamat : VARCHAR
  - role : enum(admin, pembeli)
- products
  - id : INT
  - merk : VARCHAR
  - warna : VARCHAR
  - tipe : VARCHAR
  - spesifikasi : JSON
  - stok : INT
 
- Transaksi
