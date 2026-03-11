const express = require("express");
const router = express.Router();
const pool = require("../db/pool");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET;
const REFRESH_SECRET = process.env.REFRESH_SECRET;


// =======================
//          LOGIN
// =======================
router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    const q = await pool.query("SELECT * FROM users WHERE username = $1", [username]);
    if (q.rows.length === 0)
      return res.status(401).json({ error: "Username atau password salah" });

    const user = q.rows[0];

    // CEK USER AKTIF / NONAKTIF
    if (!user.is_active) {
      return res.status(403).json({
        error: "Akun ini telah dinonaktifkan. Hubungi admin untuk mengaktifkan kembali."
      });
    }

    const match = (password === user.password);

    if (!match)
      return res.status(401).json({ error: "Username/password salah" });

    const payload = {
      id_user: user.id_user,
      username: user.username,
      role: user.role,
      full_name: user.full_name
    };

    const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: "6h" });
    const refreshToken = jwt.sign(payload, REFRESH_SECRET, { expiresIn: "7d" });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return res.json({
      accessToken,
      user: payload
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});



// =======================
//    REFRESH TOKEN
// =======================
router.post("/refreshToken", (req, res) => {
  const refreshToken = req.cookies.refreshToken;

  if (!refreshToken)
    return res.status(401).json({ error: "Refresh token tidak tersedia" });

  try {
    const decoded = jwt.verify(refreshToken, REFRESH_SECRET);

    const newAccessToken = jwt.sign(
      {
        id_user: decoded.id_user,
        username: decoded.username,
        role: decoded.role,
        full_name: decoded.full_name
      },
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    return res.json({ accessToken: newAccessToken });

  } catch (err) {
    return res.status(401).json({ error: "Refresh token tidak valid" });
  }
});

// =======================
//        LOGOUT
// =======================
router.post("/logout", (req, res) => {
  res.clearCookie("refreshToken");
  res.json({ message: "Logout berhasil" });
});

module.exports = router;
