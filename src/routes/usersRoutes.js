const express = require("express");
const router = express.Router();
const pool = require("../db/pool");
const bcrypt = require("bcrypt");
const verifyToken = require("../middleware/verifytoken");

const SALT_ROUNDS = 10;

function parseBoolean(val, defaultVal = false) {
  if (val === undefined) return defaultVal;
  if (typeof val === "boolean") return val;
  if (typeof val === "string") return val.toLowerCase() === "true";
  return Boolean(val);
}

// ============================================
//  GET profil user yang sedang login
// ============================================
router.get("/profile", verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id_user, username, full_name, role, is_active, created_at, updated_at 
       FROM users 
       WHERE id_user = $1`,
      [req.user.id_user]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User tidak ditemukan" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("GET /users/profile error:", err);
    res.status(500).json({ error: "Gagal mengambil profil user" });
  }
});

// GET semua user
router.get("/", verifyToken, async (req, res) => {
  try {
    // 🔒 Kasir tidak boleh lihat semua user
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Hanya admin yang boleh melihat semua user" });
    }

    const result = await pool.query("SELECT * FROM users ORDER BY id_user ASC");
    res.json(result.rows);
  } catch (err) {
    console.error("GET /users error:", err);
    res.status(500).json({ error: "Terjadi kesalahan server" });
  }
});

// GET user by ID
router.get("/:id", verifyToken, async (req, res) => {
  const { id } = req.params;

  // Kasir hanya boleh lihat profil dirinya sendiri
  if (req.user.role !== "admin" && req.user.id_user != id) {
    return res.status(403).json({ error: "Akses ditolak" });
  }

  try {
    const result = await pool.query(
      "SELECT * FROM users WHERE id_user = $1",
      [id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ message: "User tidak ditemukan" });

    res.json(result.rows[0]);
  } catch (err) {
    console.error(`GET /users/${id} error:`, err);
    res.status(500).json({ error: "Terjadi kesalahan server" });
  }
});

// CREATE user (ADMIN ONLY)
router.post("/", verifyToken, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Hanya admin yang boleh membuat user" });
  }

  try {
    const { username, password, full_name, role } = req.body;
    const is_active = req.body.is_active ?? true;

    if (!username || !password || !full_name || !role) {
      return res.status(400).json({
        error: "username, password, full_name, dan role wajib diisi"
      });
    }

    if (!["admin", "kasir"].includes(role)) {
      return res.status(400).json({ error: "role harus admin atau kasir" });
    }

    const hashed = await bcrypt.hash(password, SALT_ROUNDS);

    const result = await pool.query(
      `INSERT INTO users (username, password, full_name, role, is_active, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
       RETURNING id_user, username, full_name, role, is_active, created_at, updated_at`,
      [username, hashed, full_name, role, is_active]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("POST /users error:", err);
    if (err.code === "23505") {
      return res.status(409).json({ error: "Username sudah terdaftar" });
    }
    res.status(500).json({ error: "Gagal menambahkan user" });
  }
});

// UPDATE user (ADMIN ONLY)
router.put("/:id", verifyToken, async (req, res) => {
  const { id } = req.params;

  // 🔒 Kasir tidak boleh update user lain
  if (req.user.role !== "admin" && req.user.id_user != id) {
    return res.status(403).json({ error: "Akses ditolak" });
  }

  try {
    const existingQ = await pool.query(
      "SELECT * FROM users WHERE id_user = $1",
      [id]
    );
    if (existingQ.rows.length === 0)
      return res.status(404).json({ message: "User tidak ditemukan" });

    const prev = existingQ.rows[0];
    const {
      username = prev.username,
      password = undefined,
      full_name = prev.full_name,
      role = prev.role,
    } = req.body;

    const is_active =
      req.user.role === "admin"
        ? (req.body.is_active === undefined
            ? prev.is_active
            : parseBoolean(req.body.is_active))
        : prev.is_active;

    let passwordToStore = prev.password;
    if (password !== undefined) {
      if (password === "") {
        return res
          .status(400)
          .json({ error: "password tidak boleh kosong jika ingin diubah" });
      }
      passwordToStore = await bcrypt.hash(password, SALT_ROUNDS);
    }

    const result = await pool.query(
      `UPDATE users 
       SET username=$1, password=$2, full_name=$3, role=$4, is_active=$5, updated_at=NOW()
       WHERE id_user=$6 RETURNING id_user, username, full_name, role, is_active, created_at, updated_at`,
      [username, passwordToStore, full_name, role, is_active, id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(`PUT /users/${id} error:`, err);
    res.status(500).json({ error: "Gagal memperbarui user" });
  }
});

// DEACTIVATE user (ADMIN ONLY)
router.put("/deactivate/:id", verifyToken, async (req, res) => {
  const { id } = req.params;

  //  Hanya admin
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Hanya admin yang boleh menonaktifkan user" });
  }

  //  Tidak boleh nonaktifkan diri sendiri
  if (req.user.id_user == id) {
    return res.status(403).json({ error: "Tidak dapat menonaktifkan akun sendiri" });
  }

  try {
    const result = await pool.query(
      `UPDATE users 
       SET is_active = false, updated_at = NOW()
       WHERE id_user = $1
       RETURNING id_user, username, full_name, role, is_active`,
      [id]
    );

    if (result.rows.length === 0)
      return res.status(404).json({ message: "User tidak ditemukan" });

    res.json({ message: "User berhasil dinonaktifkan", user: result.rows[0] });
  } catch (err) {
    console.error("DEACTIVATE /users error:", err);
    res.status(500).json({ error: "Gagal menonaktifkan user" });
  }
});

// ACTIVATE user (ADMIN ONLY)
router.put("/activate/:id", verifyToken, async (req, res) => {
  const { id } = req.params;

  //  Hanya admin
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Hanya admin yang boleh mengaktifkan user" });
  }

  try {
    const result = await pool.query(
      `UPDATE users 
       SET is_active = true, updated_at = NOW()
       WHERE id_user = $1
       RETURNING id_user, username, full_name, role, is_active`,
      [id]
    );

    if (result.rows.length === 0)
      return res.status(404).json({ message: "User tidak ditemukan" });

    res.json({ message: "User berhasil diaktifkan kembali", user: result.rows[0] });
  } catch (err) {
    console.error("ACTIVATE /users error:", err);
    res.status(500).json({ error: "Gagal mengaktifkan user" });
  }
});

// DELETE user (ADMIN ONLY)
router.delete("/:id", verifyToken, async (req, res) => {
  const { id } = req.params;

  // 🔒 Hanya admin
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Hanya admin yang boleh menghapus user" });
  }

  // 🔥 Tidak boleh hapus diri sendiri
  if (req.user.id_user == id) {
    return res.status(403).json({ error: "Tidak dapat menghapus akun sendiri" });
  }

  try {
    const result = await pool.query(
      "DELETE FROM users WHERE id_user = $1 RETURNING *",
      [id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ message: "User tidak ditemukan" });

    res.json({ message: "User berhasil dihapus" });
  } catch (err) {
    console.error("DELETE /users error:", err);
    res.status(500).json({ error: "Gagal menghapus user" });
  }
});

module.exports = router;
