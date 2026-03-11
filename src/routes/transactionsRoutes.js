const express = require("express");
const router = express.Router();
const pool = require("../db/pool");
const verifyToken = require("../middleware/verifytoken");

// ===========================
// GET semua transaksi (ADMIN & KASIR BOLEH)
// ===========================
router.get("/", verifyToken, async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM transactions ORDER BY id_transaction ASC");
        res.json(result.rows);
    } catch (err) {
        console.error("Error GET /transactions:", err.message);
        res.status(500).json({ error: "Gagal mengambil data transaksi" });
    }
});

// ===========================
// GET transaksi berdasarkan ID (ADMIN DILARANG)
// ===========================
router.get("/:id", verifyToken, async (req, res) => {
    if (req.user.role === "admin") {
        return res.status(403).json({ error: "Admin tidak diperbolehkan melihat transaksi berdasarkan ID" });
    }

    try {
        const result = await pool.query(
            "SELECT * FROM transactions WHERE id_transaction = $1",
            [req.params.id]
        );

        if (result.rows.length === 0)
            return res.status(404).json({ error: "Transaksi tidak ditemukan" });

        res.json(result.rows[0]);
    } catch (err) {
        console.error("Error GET /transactions/:id:", err.message);
        res.status(500).json({ error: "Gagal mengambil transaksi" });
    }
});

// ===========================
// POST Tambah transaksi (ADMIN DILARANG)
// ===========================
router.post("/", verifyToken, async (req, res) => {
    if (req.user.role === "admin") {
        return res.status(403).json({ error: "Admin tidak boleh membuat transaksi baru" });
    }

    try {
        const { id_product, quantity, customer_name } = req.body;

        if (!id_product || !quantity || !customer_name) {
            return res.status(400).json({
                error: "id_product, quantity, dan customer_name wajib diisi"
            });
        }

        // Cek produk ada dan stok cukup
        const productResult = await pool.query(
            "SELECT * FROM products WHERE id = $1",
            [id_product]
        );

        if (productResult.rows.length === 0)
            return res.status(404).json({ error: "Produk tidak ditemukan" });

        const product = productResult.rows[0];

        if (product.stok < quantity) {
            return res.status(400).json({
                error: "Stok produk tidak mencukupi"
            });
        }

        const total_price = product.harga * quantity;

        // Insert transaksi
        const newTransaction = await pool.query(
            `INSERT INTO transactions (id_product, quantity, total_price, customer_name, transaction_date, created_at, updated_at)
             VALUES ($1, $2, $3, $4, NOW(), NOW(), NOW())
             RETURNING *`,
            [id_product, quantity, total_price, customer_name]
        );

        // Update stok produk
        await pool.query(
            "UPDATE products SET stok = stok - $1 WHERE id = $2",
            [quantity, id_product]
        );

        res.status(201).json({
            message: "Transaksi berhasil dibuat",
            transaksi: newTransaction.rows[0]
        });

    } catch (err) {
        console.error("Error POST /transactions:", err.message);
        res.status(500).json({ error: "Gagal membuat transaksi" });
    }
});

// ===========================
// PUT Update transaksi (ADMIN DILARANG)
// ===========================
router.put("/:id", verifyToken, async (req, res) => {
    if (req.user.role === "admin") {
        return res.status(403).json({ error: "Admin tidak boleh mengubah transaksi" });
    }

    try {
        const { quantity, customer_name } = req.body;

        const updateResult = await pool.query(
            `UPDATE transactions SET quantity = $1, customer_name = $2, updated_at = NOW()
             WHERE id_transaction = $3 RETURNING *`,
            [quantity, customer_name, req.params.id]
        );

        if (updateResult.rows.length === 0)
            return res.status(404).json({ error: "Transaksi tidak ditemukan" });

        res.json({
            message: "Transaksi berhasil diperbarui",
            transaksi: updateResult.rows[0]
        });
    } catch (err) {
        console.error("Error PUT /transactions/:id:", err.message);
        res.status(500).json({ error: "Gagal mengupdate transaksi" });
    }
});

module.exports = router;
