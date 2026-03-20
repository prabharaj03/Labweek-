import pool from "../../config/db.js";

export async function getUserProducts(req, res) {
  try {

    const { id } = req.params;

    const result = await pool.query(
      "SELECT * FROM products WHERE user_id = $1",
      [id]
    );

    res.status(200).json({
      user_id: id,
      products: result.rows
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Internal server error"
    });

  }
}
