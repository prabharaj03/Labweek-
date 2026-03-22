import * as orderRepo from "../repositories/order.repository.js";
import * as cartRepo from "../repositories/cart.repository.js";

export const placeOrder = async (userId) => {
    // Get cart items
    const cartItems = await cartRepo.getCartWithItems(userId);

    if (cartItems.length === 0 || !cartItems[0].item_id) {
        throw new Error("Cart is empty");
    }

    // Calculate total
    const total = cartItems.reduce((sum, item) => sum + parseFloat(item.subtotal), 0);

    // Create order
    const order = await orderRepo.createOrder(userId, total);

    // Add order items
    const orderItems = cartItems.map(item => ({
        product_id: item.product_id,
        quantity: item.quantity,
        price: item.price
    }));

    await orderRepo.addOrderItems(order.id, orderItems);

    // Clear cart
    await cartRepo.clearCart(cartItems[0].cart_id);

    return {
        order_id: order.id,
        status: order.status,
        total_amount: parseFloat(order.total_amount),
        created_at: order.created_at,
        items: orderItems
    };
};

export const getUserOrders = async (userId) => {
    const orders = await orderRepo.getUserOrders(userId);

    return orders.map(order => ({
        order_id: order.id,
        status: order.status,
        total_amount: parseFloat(order.total_amount),
        created_at: order.created_at
    }));
};

export const getOrderDetails = async (orderId, userId) => {
    const orderItems = await orderRepo.getOrderWithItems(orderId, userId);

    if (orderItems.length === 0) {
        throw new Error("Order not found");
    }

    return {
        order_id: orderItems[0].order_id,
        status: orderItems[0].status,
        total_amount: parseFloat(orderItems[0].total_amount),
        created_at: orderItems[0].created_at,
        items: orderItems.map(item => ({
            item_id: item.item_id,
            product_id: item.product_id,
            quantity: item.quantity,
            price: parseFloat(item.price),
            subtotal: parseFloat(item.subtotal)
        }))
    };
};



// ADMIN: Get all orders from all users
export const getAllOrders = async () => {
    const orders = await orderRepo.getAllOrdersWithUsers();

    return orders.map(order => ({
        order_id: order.order_id,
        user_id: order.user_id,
        user_name: order.user_name,
        user_email: order.user_email,
        status: order.status,
        total_amount: parseFloat(order.total_amount),
        created_at: order.created_at
    }));
};

// ADMIN: Get order details for any order
export const getOrderDetailsForAdmin = async (orderId) => {
    const orderItems = await orderRepo.getOrderWithUserDetails(orderId);

    if (orderItems.length === 0) {
        throw new Error("Order not found");
    }

    return {
        order_id: orderItems[0].order_id,
        user: {
            user_id: orderItems[0].user_id,
            name: orderItems[0].user_name,
            email: orderItems[0].user_email
        },
        status: orderItems[0].status,
        total_amount: parseFloat(orderItems[0].total_amount),
        created_at: orderItems[0].created_at,
        items: orderItems
            .filter(item => item.item_id) // Filter out null items
            .map(item => ({
                item_id: item.item_id,
                product_id: item.product_id,
                quantity: item.quantity,
                price: parseFloat(item.price),
                subtotal: parseFloat(item.subtotal)
            }))
    };
};

// ADMIN: Update order status
export const updateOrderStatus = async (orderId, status) => {
    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    
    if (!validStatuses.includes(status)) {
        throw new Error(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
    }

    const updatedOrder = await orderRepo.updateOrderStatus(orderId, status);

    if (!updatedOrder) {
        throw new Error("Order not found");
    }

    return {
        order_id: updatedOrder.id,
        status: updatedOrder.status,
        total_amount: parseFloat(updatedOrder.total_amount),
        updated_at: new Date()
    };
};