import express from "express";
import dotenv from "dotenv";

import { addproduct } from "./add_product.js";
import { get_products } from "./get_all_products.js";
import { getSingleProduct } from "./get_single_product.js";
import { updateProduct } from "./update_product.js";
import { deleteProduct } from "./delete_product.js";
import { getUserProducts } from "./get_user_products.js";

dotenv.config();

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Server is running successfully");
});

app.post("/products", addproduct);
app.get("/products", get_products);
app.get("/products/:id", getSingleProduct);
app.patch("/products/:id", updateProduct);
app.delete("/products/:id", deleteProduct);
app.get("/users/:id/products", getUserProducts);

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
