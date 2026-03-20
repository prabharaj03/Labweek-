export const product_query = `
CREATE TABLE IF NOT EXISTS products (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price NUMERIC(10,2) NOT NULL,
    stock INTEGER DEFAULT 0,
    category VARCHAR(100),
    image_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
`
export const roles_query =`
    CREATE TABLE IF NOT EXISTS roles(
        id SERIAL PRIMARY KEY,
        role_name VARCHAR(50) UNIQUE NOT NULL
    )
` 

export const insertRoles =`
    INSERT INTO roles(role_name)
    VALUES ('customer'),('admin')
    ON CONFLICT (role_name) DO NOTHING;
    `


export const user_query =`
CREATE TABLE IF NOT EXISTS users(
    id UUID default gen_random_uuid() primary key,
    name varchar(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role_id INT DEFAULT 1 REFERENCES roles(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)
`