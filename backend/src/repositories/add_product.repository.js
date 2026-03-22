import pool from "../../config/db.js";
import { generateUniqueId } from "../utils/idGenerator.js";


export async function addproduct(req,res) {
    try {
            const {name,description,price,stock,category,image_url} = req.body;

            // Generate unique 5-digit ID
            const productId = await generateUniqueId('products');

            const result = await pool.query(
               `INSERT INTO products
                (id, name,description,price,stock, category,image_url)
                VALUES($1,$2,$3,$4,$5,$6,$7)
                RETURNING *`,
                [productId, name,description,price,stock,category,image_url] 
            )

            res.status(201).json(result.rows[0]);
    }
    catch(error){
        console.log(error)
    }
}