import * as orderService from "../services/order.service.js";

export const placeOrder = async (req, res) => {
    try {
        const userId = req.user.id;
        const order = await orderService.placeOrder(userId);

        res.status(201).json({
            message: "Order placed successfully",
            order
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};

export const getOrders = async (req, res) => {
    try {
        const userId = req.user.id;
        const orders = await orderService.getUserOrders(userId);

        res.json({
            message: "Orders retrieved successfully",
            orders
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};

export const getOrderDetails = async (req, res) => {
    try {
        const userId = req.user.id;
        const { orderId } = req.params;

        const order = await orderService.getOrderDetails(orderId, userId);

        res.json({
            message: "Order details retrieved successfully",
            order
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};

export const getAllOrders = async (req, res) => {
    try {
        const orders = await orderService.getAllOrders();

        res.json({
            message: "All orders retrieved successfully",
            total_orders: orders.length,
            orders
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};

export const getOrderDetailsForAdmin = async (req, res) => {
    try {
        const { orderId } = req.params;
        const order = await orderService.getOrderDetailsForAdmin(orderId);

        res.json({
            message: "Order details retrieved successfully",
            order
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};

export const updateOrderStatus = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { status } = req.body;

        if (!status) {
            return res.status(400).json({
                message: "Status is required"
            });
        }

        const updatedOrder = await orderService.updateOrderStatus(orderId, status);

        res.json({
            message: "Order status updated successfully",
            order: updatedOrder
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};