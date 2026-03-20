import pool from "../../config/db.js";


export async function addproduct(req,res) {
    try {
            const {name,description,price,stock,category,image_url} = req.body;

            const result = await pool.query(
               `INSERT INTO products
                (name,description,price,stock, category,image_url)
                VALUES($1,$2,$3,$4,$5,$6)
                RETURNING *`,
                [name,description,price,stock,category,image_url] 
            )

            res.status(201).json(result.rows[0]);
    }
    catch(error){
        console.log(error)
    }
}