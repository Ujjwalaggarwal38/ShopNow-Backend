const { v4: uuid } = require("uuid");
const express = require("express");
const fs = require('fs')
const auth = require("../middleware.js/AuthMiddleware");

const router = express.Router();

const ORDERS_FILE = "./data/order.json";

const readOrders = () => JSON.parse(fs.readFileSync(ORDERS_FILE));
const writeOrders = (data) => fs.writeFileSync(ORDERS_FILE, JSON.stringify(data));

// router.post("/", auth, (req, res) => {
//   try {
//     const { items, total } = req.body;
//     if (!items || items.length === 0)
//       return res.status(400).json({ message: "Items are required" });

//     const products = JSON.parse(fs.readFileSync("./data/products.json"));
//     const stockCheck = items.every((item) => {
//       const product = products.find((p) => p.id === item.id);
//       return product && product.stock >= item.quantity;
//     });
//     if (!stockCheck) {
//       return res.status(400).json({ message: "Some items are out of stock" });
//     }

//     const orders = readOrders();
//     const order={
//       id: uuid(),
//       userId: req.user.id,
//       items,
//       total,
//       status: "pending",
//       createdAt: new Date().toISOString(),
//     } 
//     orders.push(order)
//     fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders));

//     const fakePaymentLink = `https://pay.shopnow/mock/${Date.now()}`;
//     res.json({
//       success: true,
//       order,
//       paymentLink: fakePaymentLink,
//       message: "Order placed successfully",
//     });
//   } catch (error) {
//     res.status(500).json({ message: "Server error", error: error.message });
//   }
// });

router.post("/initiate", auth, (req, res) => {
  try {
  const { items, total } = req.body;

  if (!items || items.length === 0)
    return res.status(400).json({ message: "Items required" });

  const products = JSON.parse(fs.readFileSync("./data/products.json"));

  const valid = items.every(item => {
    const p = products.find(p => p.id === item.id);
    return p && p.stock >= item.quantity;
  });

  if (!valid) {
    return res.status(400).json({ message: "Out of stock" });
  }

  const checkoutSession = {
    id: uuid(),
    userId: req.user.id,
    items,
    total,
    status: "initiated",
    createdAt: new Date().toISOString()
  };

  const sessions = JSON.parse(fs.readFileSync("./data/checkout.json"));
  sessions.push(checkoutSession);
  fs.writeFileSync("./data/checkout.json", JSON.stringify(sessions));

  res.json({
    checkoutSessionId: checkoutSession.id,
    paymentLink: `https://pay.shopnow/mock/${checkoutSession.id}`
  });
}
catch (error) {
  res.status(500).json({ message: "Server error", error: error.message });
}
});


router.post("/confirm-payment", auth, (req, res) => {
  try {
  const { checkoutSessionId } = req.body;

  const sessions = JSON.parse(fs.readFileSync("./data/checkout.json"));
  const session = sessions.find(s => s.id === checkoutSessionId);

  if (!session) {
    return res.status(404).json({ message: "Invalid session" });
  }

  const orders = readOrders();

  const order = {
    id: uuid(),
    userId: session.userId,
    items: session.items,
    total: session.total,
    status: "paid",
    createdAt: new Date().toISOString()
  };

  orders.push(order);
  writeOrders(orders);

  res.json({
    success: true,
    order,
    whatsappMessage: `Order ${order.id} confirmed for ₹${order.total}`
  });
}
catch (error) {
  res.status(500).json({ message: "Server error", error: error.message });
}
});


module.exports = router;
