import pool from "../../config/db.js";

/**
 * Generates a unique 5-digit random ID for a given table
 * @param {string} tableName - Name of the table (e.g., 'products', 'orders')
 * @returns {Promise<number>} - A unique 5-digit ID
 */
export const generateUniqueId = async (tableName) => {
    let attempts = 0;
    const maxAttempts = 10;

    while (attempts < maxAttempts) {
        const id = Math.floor(10000 + Math.random() * 90000);
        const result = await pool.query(
            `SELECT id FROM ${tableName} WHERE id = $1`,
            [id]
        );
        if (result.rows.length === 0) {
            return id;
        }

        attempts++;
    }

    throw new Error(`Failed to generate unique ID for ${tableName} after ${maxAttempts} attempts`);
};

/**
 * Generate a 5-digit random number
 * @returns {number} - A 5-digit number (10000-99999)
 */
export const generateFiveDigitId = () => {
    return Math.floor(10000 + Math.random() * 90000);
};