const bcrypt = require("bcrypt");

async function hashPassword() {
  const password = process.argv[2]; // ambil password dari terminal

  if (!password) {
    console.log("Masukkan password, contoh: node hashpassword.js 12345678");
    return;
  }

  const hashed = await bcrypt.hash(password, 10);
  console.log("Hashed password:", hashed);
}

hashPassword();
