import { email } from "zod";
import pool from "../../config/db.js";

export const createUser = async (name,email,password,role_id) =>{

    const result = await pool.query(
        `INSERT INTO users(name,email,password,role_id)
        VALUES($1,$2,$3,$4)
        RETURNING id,name,email,role_id`,
        [name,email,password,role_id]
    )
    return result.rows[0];
}

export const findUserByEmail =async (email)=>{
    const result = await pool.query(
        `SELECT u.*, r.role_name
        FROM users u
        JOIN roles r ON u.role_id = r.id
        WHERE email=$1`,

        [email]
    )
    return result.rows[0]
}