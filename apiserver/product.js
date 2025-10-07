
import express from "express";
import connection from "./connection.js";
import { verifyToken } from "./auth.js";
import multer from "multer";
import path from "path";


const router = express.Router();
export default router;
// Multer storage configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "public/uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname)); // unique filename
  },
});

const upload = multer({ storage: storage });

// ✅ Add new product (with image)
router.post("/add", verifyToken, upload.single("image"), (req, res) => {
  const { name, price, detail } = req.body;
  const owner = req.user.id;
  const imagePath = req.file ? `/uploads/${req.file.filename}` : null;

  const query =
    "INSERT INTO product (name, price, detail, owner, image) VALUES (?, ?, ?, ?, ?)";
  connection.query(query, [name, price, detail, owner, imagePath], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Error adding product" });
    }
    res.status(200).json({ message: "Product added successfully!" });
  });
});

// ✅ View vendor’s products
router.get("/view", verifyToken, (req, res) => {
  const vendorId = req.user.id;
  connection.query(
    "SELECT pid, name, price, detail, image, created_date FROM product WHERE owner = ?",
    [vendorId],
    (err, results) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: "Error fetching products" });
      }
      res.status(200).json({ error: false, data: results });
    }
  );
});

// ✅ Delete a product
router.delete("/delete/:pid", verifyToken, (req, res) => {
  const { pid } = req.params;
  const vendorId = req.user.id;

  connection.query(
    "DELETE FROM product WHERE pid = ? AND owner = ?",
    [pid, vendorId],
    (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: "Error deleting product" });
      }
      if (result.affectedRows === 0)
        return res.status(404).json({ message: "Product not found or unauthorized" });
      res.status(200).json({ message: "Product deleted successfully" });
    }
  );
});

// ✅ Edit product (with optional image)
router.put("/edit/:pid", verifyToken, upload.single("image"), (req, res) => {
  const { pid } = req.params;
  const { name, price, detail } = req.body;
  const ownerId = req.user.id;
  const imagePath = req.file ? `/${req.file.filename}` : null;

  let query, params;

  if (imagePath) {
    query =
      "UPDATE product SET name = ?, price = ?, detail = ?, image = ? WHERE pid = ? AND owner = ?";
    params = [name, price, detail, imagePath, pid, ownerId];
  } else {
    query =
      "UPDATE product SET name = ?, price = ?, detail = ? WHERE pid = ? AND owner = ?";
    params = [name, price, detail, pid, ownerId];
  }

  connection.query(query, params, (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Error updating product" });
    }
    if (result.affectedRows === 0)
      return res.status(404).json({ message: "Product not found or unauthorized" });
    res.status(200).json({ message: "Product updated successfully!" });
  });
});

// Get single product by PID
router.get("/view/:pid", verifyToken, (req, res) => {
    const { pid } = req.params;
    const ownerId = req.user.id;

    const query = "SELECT * FROM product WHERE pid = ? AND owner = ?";
    connection.query(query, [pid, ownerId], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: true, message: "Error fetching product" });
        }

        if (results.length === 0) {
            return res.status(404).json({ error: true, message: "Product not found" });
        }

        // Wrap in array to be consistent with your existing format
        res.json({ error: false, data: results });
    });
});



