import pg from 'pg'
import * as dotenv from 'dotenv';
import { cart_items, carts, insertRoles, order_items, orders, product_query,roles_query,user_query} from '../queries.js';
const {Pool} =pg;

dotenv.config()
const pool =new Pool({
    user:process.env.user,
    host:process.env.host,
    database:process.env.database,
    password:process.env.password,
    port:process.env.db_port
})
try {
    const client = await pool.connect();
    console.log('DB connected successfully')
    client.release()
    await pool.query(product_query);
    await pool.query(roles_query);
    await pool.query(insertRoles)
    await pool.query(user_query)
    await pool.query(carts)
    await pool.query(cart_items)
    await pool.query(orders)
    await pool.query(order_items)
}catch(error){
    console.log('DB is not able to connect',error.stack)
}

export default pool;

