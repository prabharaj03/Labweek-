import pool from "../../config/db.js";

export async function get_products(req,res) {

    try {
        const result= await pool.query("SELECT * FROM products ORDER BY created_at DESC")
        res.status(200).json(result.rows)
    } catch (error) {
        res.status(500).json("Error is fetching products")
    }
    
}