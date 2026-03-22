import express from "express";
import dotenv from "dotenv";
import crypto from "crypto";

import { addproduct } from "./src/repositories/add_product.repository.js";
import { get_products } from "./src/repositories/get_all_products.repository.js";
import { getSingleProduct } from "./src/repositories/get_single_product.repository.js";
import { updateProduct } from "./update_product.js";
import { deleteProduct } from "./src/repositories/delete_product.repository.js";
import { getUserProducts } from "./src/repositories/get_user_products.repository.js";
import authRoutes from "./src/routes/auth.routes.js"
import { authenticate, requireAdmin } from "./src/middleware/auth.middleware.js";
import cors from "cors";


import cartRoutes from "./src/routes/cart.routes.js";
import orderRoutes from "./src/routes/order.routes.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth",authRoutes)
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);


// ---- OAuth-like flow for MCP ----
const pendingAuths = new Map();

// MCP server calls this to start the flow
app.get("/api/auth/initiate", (req, res) => {
  const state = crypto.randomUUID();
  pendingAuths.set(state, { token: null, user: null, completed: false, expiresAt: Date.now() + 5 * 60 * 1000 });
  res.json({ state, loginUrl: `http://localhost:5173/login?state=${state}` });
});

// Frontend calls this after successful login - sends the token back
app.post("/api/auth/callback", (req, res) => {
  const { state, token, user } = req.body;
  const entry = pendingAuths.get(state);
  if (!entry) return res.status(400).json({ error: "Invalid state" });
  if (Date.now() > entry.expiresAt) {
    pendingAuths.delete(state);
    return res.status(400).json({ error: "Expired" });
  }
  entry.token = token;
  entry.user = user;
  entry.completed = true;
  res.json({ success: true });
});

// MCP server polls this to check if user finished login
app.get("/api/auth/poll/:state", (req, res) => {
  const entry = pendingAuths.get(req.params.state);
  if (!entry) return res.json({ completed: false });
  if (entry.completed) {
    const { token, user } = entry;
    pendingAuths.delete(req.params.state);
    return res.json({ completed: true, token, user });
  }
  res.json({ completed: false });
});




app.get("/", (req, res) => {
  res.send("Server is running successfully");
});



// Customer can access
app.get("/products/all",authenticate, get_products);
app.get("/products/get/:id",authenticate, getSingleProduct);


// Admin only access (require admin access)
app.post("/product/add",authenticate,requireAdmin,addproduct);
app.patch("/products/upadate/:id",authenticate,requireAdmin, updateProduct);
app.delete("/products/delete/:id", authenticate,requireAdmin, deleteProduct);


const PORT = 3000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
