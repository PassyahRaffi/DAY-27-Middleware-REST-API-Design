const express = require("express");

const app = express();
const PORT = 5000;
const nameAPI = `http://localhost:${PORT}/`;

// -------------------------------
// 1️⃣ Application-level Middleware
// -------------------------------
app.use((req, res, next) => {
  //   console.log(`req method = ${req.method} - req url = ${req.url}`);
  next(); // lanjut ke route berikutnya
});

// -------------------------------
// 2️⃣ Router-level Middleware
// -------------------------------
app.get("/", (req, res) => {
  res.send("Welcome to my node.js !");
});

// Contoh route yang sengaja menimbulkan error
app.get("/error", (req, res, next) => {
  try {
    throw new Error("Simulasi error internal server");
  } catch (err) {
    next(err); // lempar ke error-handling middleware
  }
});

// -------------------------------
// 3️⃣ Built-in Middleware
// -------------------------------
// Untuk parsing request body JSON
app.use(express.json());

// Untuk melayani file statis dari folder 'public'
// misalnya akses: http://localhost:5000/favicon.png
app.use(express.static("public"));

// -------------------------------
// 4️⃣ Error-handling Middleware (Global Error Guard)
// -------------------------------
// Analogi:
// Seperti petugas darurat atau tim keamanan khusus yang menangani insiden.
// Kalau ada yang jatuh, rusak, atau error di dalam gedung — mereka yang turun tangan.
// Kalian nggak perlu bikin sendiri tiap route, cukup satu global guard di sini.
app.use((err, req, res, next) => {
  console.error("Error terdeteksi:", err.message);
  res.status(500).json({
    status: "error",
    message: "Terjadi kesalahan internal pada server.",
    detail: err.message,
  });
});

let products = [
  {
    id: 1,
    name: "Wireless Headphones",
    category: "Electronics",
    price: 899000,
    stock: 25,
    description:
      "Noise-cancelling over-ear headphones with 40-hour battery life.",
    image: "https://via.placeholder.com/200x200?text=Headphones",
  },
  {
    id: 2,
    name: "Smart Watch",
    category: "Gadgets",
    price: 1499000,
    stock: 40,
    description:
      "Water-resistant smartwatch with fitness tracking and heart rate monitor.",
    image: "https://via.placeholder.com/200x200?text=Smart+Watch",
  },
  {
    id: 3,
    name: "Mechanical Keyboard",
    category: "Computers",
    price: 650000,
    stock: 15,
    description:
      "RGB mechanical keyboard with blue switches and detachable wrist rest.",
    image: "https://via.placeholder.com/200x200?text=Keyboard",
  },
  {
    id: 4,
    name: "Gaming Mouse",
    category: "Computers",
    price: 350000,
    stock: 30,
    description:
      "Ergonomic gaming mouse with 7 programmable buttons and RGB lighting.",
    image: "https://via.placeholder.com/200x200?text=Mouse",
  },
  {
    id: 5,
    name: "Portable SSD 1TB",
    category: "Storage",
    price: 1799000,
    stock: 12,
    description: "High-speed USB-C portable SSD with 1050 MB/s read speed.",
    image: "https://via.placeholder.com/200x200?text=SSD",
  },
  {
    id: 6,
    name: "Bluetooth Speaker",
    category: "Audio",
    price: 499000,
    stock: 50,
    description:
      "Compact Bluetooth speaker with 10-hour playtime and waterproof design.",
    image: "https://via.placeholder.com/200x200?text=Speaker",
  },
  {
    id: 7,
    name: "Laptop Stand",
    category: "Accessories",
    price: 229000,
    stock: 70,
    description:
      "Aluminum adjustable laptop stand with cooling vents and anti-slip pad.",
    image: "https://via.placeholder.com/200x200?text=Laptop+Stand",
  },
  {
    id: 8,
    name: "USB-C Hub 7-in-1",
    category: "Accessories",
    price: 399000,
    stock: 35,
    description:
      "Multiport USB-C hub with HDMI, SD card reader, and 3 USB-A ports.",
    image: "https://via.placeholder.com/200x200?text=USB-C+Hub",
  },
];

// Ambil semua produk
app.get("/products", (req, res) => {
  res.json(products);
});

// Ambil 1 produk berdasarkan id
app.get("/products/:id", (req, res) => {
  const id = Number(req.params.id);
  const product = products.find((p) => p.id === id);

  if (!product) {
    return res.status(404).json({
      message: "product not found!",
    });
  }

  res.json(product);
});

// tambahkan 1 produk
app.post("/products", (req, res) => {
  const newProduct = req.body;

  if (!newProduct.name || !newProduct.price) {
    return res.status(400).json({
      message: "Field 'name' dan 'price' required!",
    });
  }

  // ✅ Buat ID baru berdasarkan id tertinggi
  const lastId =
    products.length > 0 ? Math.max(...products.map((p) => p.id)) : 0;
  newProduct.id = lastId + 1;

  products.push(newProduct);
  console.log("Incoming body:", req.body);

  // Sort biar urut berdasarkan ID
  products.sort((a, b) => a.id - b.id);

  res.status(201).json({
    message: "Produk berhasil ditambahkan!",
    data: newProduct,
  });
});

//PUT /products/:id → update produk
app.put("/products/:id", (req, res) => {
  const id = Number(req.params.id); // ambil id dari URL
  const updatedData = req.body; // ambil data dari body JSON

  // cari index produk dengan id yang cocok
  const index = products.findIndex((p) => p.id === id);

  // jika produk tidak ditemukan
  if (index === -1) {
    return res.status(404).json({
      message: `Produk dengan id ${id} tidak ditemukan!`,
    });
  }

  // gabungkan data lama + data baru
  products[index] = {
    ...products[index],
    ...updatedData,
  };

  // kirim response
  res.json({
    message: "Produk berhasil diupdate!",
    data: products[index],
  });
});

// DELETE /products/:id → hapus produk
app.delete("/products/:id", (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    return res.status(400).json({ message: "ID tidak valid" });
  }

  const index = products.findIndex((p) => p.id === id);
  if (index === -1) {
    return res
      .status(404)
      .json({ message: `Produk dengan id ${id} tidak ditemukan!` });
  }

  // benar-benar hapus dari array
  const [deleted] = products.splice(index, 1);

  // 200 + payload (lebih informatif daripada 204)
  return res.status(200).json({
    message: `Produk ${id} berhasil dihapus!`,
    data: deleted,
  });
});

// -------------------------------
// 🖥️ Jalankan Server
// -------------------------------
app.listen(PORT, () => {
  console.log(`Server Running at ${nameAPI}`);
});
