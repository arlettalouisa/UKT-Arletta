const express = require("express");
const router = express.Router();
const pool = require("../db/pool");
const verifyToken = require("../middleware/verifytoken");

// GET semua produk (Admin ONLY)
router.get("/", verifyToken, async (req, res) => {
  if (req.user.role === "kasir") {
    return res.status(403).json({ error: "Kasir tidak diperbolehkan melihat semua produk" });
  }

  try {
    const result = await pool.query("SELECT * FROM products ORDER BY id ASC");
    res.json(result.rows);
  } catch (err) {
    console.error("Error GET /products:", err.message);
    res.status(500).json({ error: "Gagal mengambil produk" });
  }
});

// GET produk berdasarkan ID (Admin dan Kasir boleh)
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM products WHERE id = $1",
      [req.params.id]
    );

    if (result.rows.length === 0)
      return res.status(404).json({ error: "Produk tidak ditemukan" });

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error GET /products/:id:", err.message);
    res.status(500).json({ error: "Gagal mengambil produk" });
  }
});

// POST tambah produk baru (Admin dan Kasir boleh)
router.post("/", verifyToken, async (req, res) => {
  try {
    const { nama, harga, stok, kategori, deskripsi } = req.body;

    if (!nama || !harga || !stok || !kategori || !deskripsi) {
      return res.status(400).json({
        error:
          "Semua field wajib diisi (nama, harga, stok, kategori, deskripsi)",
      });
    }

    const result = await pool.query(
      `INSERT INTO products (nama, harga, stok, kategori, deskripsi, tanggal_ditambahkan, tanggal_diperbarui)
       VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
       RETURNING *`,
      [nama, harga, stok, kategori, deskripsi]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("Error POST /products:", err.message);
    res.status(500).json({ error: "Gagal menambah produk" });
  }
});

// PUT update produk (Admin dan Kasir boleh)
router.put("/:id", verifyToken, async (req, res) => {
  try {
    const { nama, harga, stok, kategori, deskripsi } = req.body;

    const result = await pool.query(
      `UPDATE products
       SET nama = COALESCE($1, nama),
           harga = COALESCE($2, harga),
           stok = COALESCE($3, stok),
           kategori = COALESCE($4, kategori),
           deskripsi = COALESCE($5, deskripsi),
           tanggal_diperbarui = NOW()
       WHERE id = $6
       RETURNING *`,
      [nama, harga, stok, kategori, deskripsi, req.params.id]
    );

    if (result.rows.length === 0)
      return res.status(404).json({ error: "Produk tidak ditemukan" });

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error PUT /products/:id:", err.message);
    res.status(500).json({ error: "Gagal memperbarui produk" });
  }
});

// DELETE hapus produk (Admin ONLY)
router.delete("/:id", verifyToken, async (req, res) => {
  // Kasir dilarang hapus
  if (req.user.role === "kasir") {
    return res.status(403).json({ error: "Kasir tidak diperbolehkan menghapus produk" });
  }

  const productId = req.params.id;

  try {
    // Cek apakah produk dipakai di tabel transactions (berdasarkan id_product)
    const checkTrans = await pool.query(
      "SELECT 1 FROM transactions WHERE id_product = $1 LIMIT 1",
      [productId]
    );

    if (checkTrans.rows.length > 0) {
      return res.status(400).json({
        error: "Produk tidak dapat dihapus karena sudah digunakan dalam transaksi"
      });
    }

    // Jika aman, hapus produk
    const result = await pool.query(
      "DELETE FROM products WHERE id = $1 RETURNING *",
      [productId]
    );

    if (result.rows.length === 0)
      return res.status(404).json({ error: "Produk tidak ditemukan" });

    res.json({ message: "Produk berhasil dihapus" });
  } catch (err) {
    console.error("Error DELETE /products/:id:", err.message);
    res.status(500).json({ error: "Gagal menghapus produk" });
  }
});

module.exports = router;