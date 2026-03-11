// src/middleware/verifyToken.js
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "secret_dev_change_this";

function verifyToken(req, res, next) {
  // token diharapkan dikirim di header Authorization: Bearer <token>
  const authHeader = req.headers["authorization"];
  if (!authHeader) return res.status(401).json({ error: "Token tidak ditemukan" });

  const parts = authHeader.split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer") {
    return res.status(401).json({ error: "Format token salah" });
  }

  const token = parts[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    // simpan info user di req agar route bisa memanfaatkan (mis: req.user.id_user, req.user.role)
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Token tidak valid atau kadaluwarsa" });
  }
}

module.exports = verifyToken;
