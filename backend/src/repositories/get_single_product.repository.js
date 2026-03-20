import pool from "../../config/db.js";
export async function getSingleProduct(req, res) {
    try {
        const { id } = req.params;

        const result = await pool.query(
            "SELECT * FROM products WHERE id = $1",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json(result.rows[0]);

    } catch (error) {
        console.error("Error fetching product:", error);
        res.status(500).json({
            message: "Internal server error"
        });
    }
}