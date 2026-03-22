import express from "express";
import { 
    placeOrder, 
    getOrders, 
    getOrderDetails,
    getAllOrders,
    getOrderDetailsForAdmin,
    updateOrderStatus
} from "../controllers/order.controller.js";
import { authenticate, requireCustomer, requireAdmin } from "../middleware/auth.middleware.js";

const orderRoutes = express.Router();

// CUSTOMER ROUTES (require customer role)
orderRoutes.post("/place", authenticate, requireCustomer, placeOrder);
orderRoutes.get("/my-orders", authenticate, requireCustomer, getOrders);
orderRoutes.get("/my-orders/:orderId", authenticate, requireCustomer, getOrderDetails);

// ADMIN ROUTES (require admin role)
orderRoutes.get("/admin/all", authenticate, requireAdmin, getAllOrders);
orderRoutes.get("/admin/:orderId", authenticate, requireAdmin, getOrderDetailsForAdmin);
orderRoutes.patch("/admin/:orderId/status", authenticate, requireAdmin, updateOrderStatus);

export default orderRoutes;