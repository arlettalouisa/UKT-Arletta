require("dotenv").config();

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const app = express();

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

// Import routes
app.use("/products", require("./src/routes/productRoutes"));
app.use("/categories", require("./src/routes/categoryRoutes"));
app.use("/users", require("./src/routes/usersRoutes"));
app.use("/transactions", require("./src/routes/transactionsRoutes"));
app.use("/auth", require("./src/routes/authRoutes"));

app.get("/", (req, res) => res.send("Server toko elektronik aktif."));

app.use((req, res) => res.status(404).json({ error: "Route tidak ditemukan" }));

app.listen(3000, () => console.log(" Server berjalan di port 3000"));
