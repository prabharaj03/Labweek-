import pool from "../../config/db.js";
import { generateUniqueId } from "../utils/idGenerator.js";

// Create order
export const createOrder = async (userId, totalAmount, status = 'pending') => {
    // Generate unique 5-digit ID
    const orderId = await generateUniqueId('orders');

    const result = await pool.query(
        `INSERT INTO orders (id, user_id, total_amount, status)
        VALUES ($1, $2, $3, $4)
        RETURNING *`,
        [orderId, userId, totalAmount, status]
    );

    return result.rows[0];
};

// Add order items
export const addOrderItems = async (orderId, items) => {
    const values = items.map((_, index) => 
        `($1, $${index * 3 + 2}, $${index * 3 + 3}, $${index * 3 + 4})`
    ).join(', ');

    const params = [orderId];
    items.forEach(item => {
        params.push(item.product_id, item.quantity, item.price);
    });

    const result = await pool.query(
        `INSERT INTO order_items (order_id, product_id, quantity, price)
        VALUES ${values}
        RETURNING *`,
        params
    );

    return result.rows;
};

// Get user orders
export const getUserOrders = async (userId) => {
    const result = await pool.query(
        `SELECT * FROM orders 
        WHERE user_id = $1 
        ORDER BY created_at DESC`,
        [userId]
    );

    return result.rows;
};

// Get order with items
export const getOrderWithItems = async (orderId, userId) => {
    const result = await pool.query(
        `SELECT 
            o.id as order_id,
            o.status,
            o.total_amount,
            o.created_at,
            oi.id as item_id,
            oi.product_id,
            oi.quantity,
            oi.price,
            (oi.quantity * oi.price) as subtotal
        FROM orders o
        LEFT JOIN order_items oi ON o.id = oi.order_id
        WHERE o.id = $1 AND o.user_id = $2`,
        [orderId, userId]
    );

    return result.rows;
};

export const getAllOrdersWithUsers = async () => {
    const result = await pool.query(
        `SELECT 
            o.id as order_id,
            o.user_id,
            o.status,
            o.total_amount,
            o.created_at,
            u.name as user_name,
            u.email as user_email
        FROM orders o
        JOIN users u ON o.user_id = u.id
        ORDER BY o.created_at DESC`
    );

    return result.rows;
};

export const getOrderWithUserDetails = async (orderId) => {
    const result = await pool.query(
        `SELECT 
            o.id as order_id,
            o.user_id,
            o.status,
            o.total_amount,
            o.created_at,
            u.name as user_name,
            u.email as user_email,
            oi.id as item_id,
            oi.product_id,
            oi.quantity,
            oi.price,
            (oi.quantity * oi.price) as subtotal
        FROM orders o
        JOIN users u ON o.user_id = u.id
        LEFT JOIN order_items oi ON o.id = oi.order_id
        WHERE o.id = $1`,
        [orderId]
    );

    return result.rows;
};


export const updateOrderStatus = async (orderId, status) => {
    const result = await pool.query(
        `UPDATE orders 
        SET status = $2
        WHERE id = $1
        RETURNING *`,
        [orderId, status]
    );

    return result.rows[0];
};