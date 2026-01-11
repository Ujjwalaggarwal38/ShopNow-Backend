const express = require("express");
const fs = require("fs");
const auth = require("../middleware.js/AuthMiddleware");

const router = express.Router();

router.post("/verify", auth, (req, res) => {
  try {
    const { items } = req.body;
    if (!items) return res.status(400).json({ message: "Items are required" });
    const products = JSON.parse(fs.readFileSync("./data/products.json"));

    const verifiedProducts = items.map(item => {
      const product = products.find(p => p.id === item.id);

      if (!product) {
        return {
          id: item.id,
          available: false,
          message: 'Product not found'
        };
      }

      if (product.stock < item.quantity) {
        return {
          id: item.id,
          available: false,
          message: `Only ${product.stock} items available`,
          availableStock: product.stock
        };
      }

      return {
        id: item.id,
        available: true,
        message: 'In stock'
      };
    });

    const allAvailable = verifiedProducts.every(v => v.available);

    res.json({
      allAvailable,
      items: verifiedProducts
    });
  } catch (error) {

    res.status(500).json({
      message: 'Server error', error: error.message

    });
  }
});
module.exports = router;
