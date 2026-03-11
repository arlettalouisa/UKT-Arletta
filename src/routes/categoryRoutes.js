const express = require("express");
const router = express.Router();
const pool = require("../db/pool");
const verifyToken = require("../middleware/verifytoken");


// ==========================
//  GET: Semua kategori
//  (ADMIN ONLY)
// ==========================
router.get("/", verifyToken, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Kasir tidak diizinkan mengakses semua kategori" });
  }

  try {
    const result = await pool.query("SELECT * FROM categories ORDER BY id_category ASC");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Gagal mengambil data kategori" });
  }
});


// ==========================
//  GET: Berdasarkan ID
//  (Public - bebas akses)
// ==========================
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("SELECT * FROM categories WHERE id_category = $1", [id]);

    if (result.rows.length === 0)
      return res.status(404).json({ error: "Kategori tidak ditemukan" });

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Gagal mengambil kategori" });
  }
});


// ==========================
//  POST: Tambah kategori
//  (ADMIN ONLY)
// ==========================
router.post("/", verifyToken, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Kasir tidak boleh menambah kategori" });
  }

  try {
    const { category_name, description } = req.body;

    if (!category_name) {
      return res.status(400).json({ error: "Nama kategori wajib diisi" });
    }

    const result = await pool.query(
      `INSERT INTO categories (category_name, description, created_at, updated_at)
       VALUES ($1, $2, NOW(), NOW())
       RETURNING *`,
      [category_name, description || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Gagal menambah kategori" });
  }
});


// ==========================
//  PUT: Update kategori
//  (ADMIN ONLY)
// ==========================
router.put("/:id", verifyToken, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Kasir tidak boleh mengubah kategori" });
  }

  try {
    const { id } = req.params;
    const { category_name, description } = req.body;

    const result = await pool.query(
      `UPDATE categories
       SET category_name = COALESCE($1, category_name),
           description = COALESCE($2, description),
           updated_at = NOW()
       WHERE id_category = $3
       RETURNING *`,
      [category_name, description, id]
    );

    if (result.rows.length === 0)
      return res.status(404).json({ error: "Kategori tidak ditemukan" });

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Gagal memperbarui kategori" });
  }
});

// ==========================
//  DELETE: Hapus kategori
//  (ADMIN ONLY + tidak boleh delete kategori yang dipakai produk)
// ==========================
router.delete("/:id", verifyToken, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Kasir tidak boleh menghapus kategori" });
  }

  try {
    const { id } = req.params;

    console.log("DELETE REQUEST untuk kategori ID:", id);

    // 1. Ambil nama kategori
    const getCategory = await pool.query(
      "SELECT category_name FROM categories WHERE id_category = $1",
      [id]
    );

    if (getCategory.rows.length === 0) {
      return res.status(404).json({ error: "Kategori tidak ditemukan" });
    }

    const categoryName = getCategory.rows[0].category_name;

    console.log("Nama kategori =", categoryName);

    // 2. Cek apakah ada produk yang memakai kategori ini (kolom 'kategori')
    const checkProduct = await pool.query(
      "SELECT * FROM products WHERE kategori = $1 LIMIT 1",
      [categoryName]
    );

    console.log("Produk yang memakai kategori:", checkProduct.rows);

    if (checkProduct.rows.length > 0) {
      return res.status(400).json({
        error: "Kategori tidak dapat dihapus karena sedang dipakai oleh produk"
      });
    }

    // 3. Hapus kategori karena aman
    const result = await pool.query(
      "DELETE FROM categories WHERE id_category = $1 RETURNING *",
      [id]
    );

    console.log("Hasil DELETE:", result.rows);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Kategori tidak ditemukan" });
    }

    res.json({
      message: `Kategori '${result.rows[0].category_name}' berhasil dihapus`
    });

  } catch (err) {
    console.error("DELETE ERROR:", err);
    res.status(500).json({
      error: "Gagal menghapus kategori",
      detail: err.message
    });
  }
});
module.exports = router;