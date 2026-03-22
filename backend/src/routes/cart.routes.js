import { addToCart, getCart, removeFromCart, updateCart } from "../controllers/cart.controller.js";
import { authenticate, requireCustomer } from "../middleware/auth.middleware.js";
import express from "express"


const cartRoutes = express.Router();

cartRoutes.get("/",authenticate,requireCustomer,getCart)
cartRoutes.post("/add",authenticate,requireCustomer,addToCart)
cartRoutes.put("/update",authenticate,requireCustomer,updateCart)
cartRoutes.delete("/remove/:product_id",authenticate,requireCustomer,removeFromCart)


export default cartRoutes