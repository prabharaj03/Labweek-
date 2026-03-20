import pool from "../../config/db.js";

export async function deleteProduct(req, res) {
  try {
    console.log('Received request to delete product with ID:', req);
    const { id } = req.params;

    // Validate ID is provided
    if (!id || id === 'undefined') {
      return res.status(400).json({
        message: "Product ID is required"
      });
    }

    const result = await pool.query(
      `DELETE FROM products WHERE id = $1 RETURNING *`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    res.status(200).json({
      message: "Product deleted successfully",
      deletedProduct: result.rows[0]
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Internal server error",
      error: error.message
    });
  }
}