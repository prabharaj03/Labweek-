import pool from "../../config/db.js"
import { cart_items } from "../../queries.js";



export const getOrCreateCart = async(userId)=>{

    let result =await pool.query(
        `SELECT * FROM carts WHERE user_id=$1`,[userId]
    )

    if(result.rows.length===0){
        result= await pool.query(
            `INSERT INTO carts(user_id) VALUES ($1) RETURNING *`,
            [userId]
        )
    }
    return result.rows[0];
}

export const getCartWithItems =async(userId)=>{
    const result = await pool.query(
        `SELECT 
        c.created_at as cart_created_at,
        ci.id as item_id,
        ci.quantity,
        p.id as product_id,
        p.name,
        p.description,
        p.price,
        p.image_url,
        (ci.quantity * p.price) as subtotal
    FROM carts c
    LEFT JOIN cart_items ci ON c.id = ci.cart_id
    LEFT JOIN products p ON ci.product_id = p.id
    WHERE c.user_id = $1`,
    [userId]
    )

    return result.rows;
}

export const addItemsToCart = async(cartId,productId,quantity)=>{
    const result = await pool.query(
        `INSERT INTO cart_items(cart_id,product_id,quantity)
        VALUES ($1,$2,$3)
        ON CONFLICT (cart_id,product_id)
        DO UPDATE SET quantity = cart_items.quantity +$3
        RETURNING *`,
        [cartId,productId,quantity]
    )
    return result.rows[0];
}

export const updateCartItemQuantity =async (cartId,productId,quantity)=>{
    const result = await pool.query(
        `UPDATE cart_items
        SET quantity =$3
        WHERE cart_id =$1 AND product_id =$2
        RETURNING *`,
        [cartId,productId,quantity]
    )
    return result.rows[0]
}

export const removeCartItem = async(cartId,productId)=>{
    await pool.query(
        `DELETE FROM cart_items
        WHERE cart_id =$1 AND product_id = $2`,
        [cartId,productId]
    )
}

export const clearCart =async (cartId)=>{
    await pool.query(
        `DELETE FROM cart_items WHERE cart_id=$1`,
        [cartId]
    )
}