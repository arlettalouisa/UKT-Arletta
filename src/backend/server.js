const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const pool = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

// --- 1. API LOGIN (Kembalikan kode ini yang tadi hilang) ---
app.post("/auth/login", async (req, res) => {
    const { username, password } = req.body;
    try {
        const result = await pool.query(
            "SELECT * FROM users WHERE username = $1 AND password = $2",
            [username, password]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({ message: "Username atau Password Salah" });
        }

        const token = jwt.sign(
            { id: result.rows[0].id },
            "SECRET_KEY",
            { expiresIn: '1h' }
        );

        res.json({
            message: "Login Berhasil",
            token: token,
        });
    } catch (err) {
        console.error("Error Login:", err.message);
        res.status(500).json({ error: "Terjadi kesalahan pada server" });
    }
});

// --- 2. API AMBIL DATA BARANG (Untuk Dashboard) ---
app.get("/api/barang", async (req, res) => {
    try {
        const query = `
            SELECT 
                id, 
                nama, 
                kategori, 
                stok, 
                harga_satuan, 
                min_stok,
                url_gambar -- TAMBAHKAN KOLOM INI
            FROM produk 
            ORDER BY id ASC
        `;
        
        const result = await pool.query(query);
        
        // Cek di terminal nodejs kamu
        console.log("Data dikirim ke frontend:", result.rows[0]); 
        
        res.json(result.rows); 
    } catch (err) {
        console.error("Error Get Barang:", err.message);
        res.status(500).send("Server Error: " + err.message);
    }
});

// --- 3. API REGISTER (Daftar Akun Baru) ---
app.post("/auth/register", async (req, res) => {
    const { username, password } = req.body;

    try {
        // 1. Cek apakah username sudah ada di database
        const checkUser = await pool.query(
            "SELECT * FROM users WHERE username = $1",
            [username]
        );

        if (checkUser.rows.length > 0) {
            return res.status(400).json({ message: "Username sudah terdaftar, silakan cari nama lain!" });
        }

        // 2. Jika username aman, masukkan ke tabel users
        // Catatan: Di project asli, password harus di-hash pake 'bcrypt' biar aman!
        const newUser = await pool.query(
            "INSERT INTO users (username, password) VALUES ($1, $2) RETURNING *",
            [username, password]
        );

        console.log("User baru berhasil dibuat:", newUser.rows[0].username);

        res.status(201).json({
            message: "Registrasi Berhasil!",
            user: newUser.rows[0].username
        });

    } catch (err) {
        console.error("Error Register:", err.message);
        res.status(500).json({ error: "Gagal mendaftarkan user" });
    }
});

app.listen(5000, () => {
    console.log("Server jalan di http://localhost:5000");
});