import pool from "./config/db.js";

export async function updateProduct(req, res) {
    try {
        const { id } = req.params;
        const { name, description, price, stock, category, image_url } = req.body;

        // Build dynamic SET clause with only provided fields
        const fields = [];
        const values = [];
        let index = 1;

        if (name !== undefined)        { fields.push(`name=$${index++}`);        values.push(name); }
        if (description !== undefined) { fields.push(`description=$${index++}`); values.push(description); }
        if (price !== undefined)       { fields.push(`price=$${index++}`);       values.push(price); }
        if (stock !== undefined)       { fields.push(`stock=$${index++}`);       values.push(stock); }
        if (category !== undefined)    { fields.push(`category=$${index++}`);    values.push(category); }
        if (image_url !== undefined)   { fields.push(`image_url=$${index++}`);   values.push(image_url); }

        if (fields.length === 0) {
            return res.status(400).json({ message: "No fields provided to update" });
        }

        values.push(id); // for WHERE id=$n

        const result = await pool.query(
            `UPDATE products SET ${fields.join(", ")} WHERE id=$${index} RETURNING *`,
            values
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server error" });
    }
}